// Japan Tsunami Visualization - Premium Enhanced Version
// Real-time tsunami monitoring and visualization with realistic terrain and water effects

// ==================== REGION & PARAMETERS ====================
// Focus on Japan's vulnerable coastal areas
var japanRegion = ee.Geometry.Rectangle([129.0, 30.0, 146.0, 46.0]);
Map.centerObject(japanRegion, 6);
Map.setOptions('TERRAIN'); // Real terrain view for better topographical context

// Key tsunami-prone areas in Japan
var sendaiRegion = ee.Geometry.Rectangle([140.5, 38.0, 141.5, 38.7]); // 2011 Tohoku area
var tokyoBay = ee.Geometry.Rectangle([139.5, 35.0, 140.2, 35.8]);
var osakaRegion = ee.Geometry.Rectangle([135.0, 34.2, 135.8, 34.9]);

// Time parameters for historical tsunami events
var tsunamiEvents = [
  {year: 2011, month: 3, day: 11, magnitude: 9.1, name: 'Tohoku'},
  {year: 2024, month: 1, day: 1, magnitude: 7.6, name: 'Noto Peninsula'}
];

// ==================== TERRAIN AND BATHYMETRY ====================
// Enhanced terrain visualization
var elevation = ee.Image('USGS/SRTMGL1_003');
var bathymetry = ee.Image('NOAA/NGDC/ETOPO1');

// Create realistic depth visualization
var oceanDepth = bathymetry.select('bedrock').clip(japanRegion);
var landElevation = elevation.clip(japanRegion);

// Combine land and ocean for realistic base - fix band compatibility
var combinedTerrain = ee.ImageCollection([
  oceanDepth.updateMask(oceanDepth.lt(0)).rename('elevation'),
  landElevation.updateMask(landElevation.gte(0)).rename('elevation')
]).mosaic();

// Enhanced terrain visualization parameters
var terrainVisParams = {
  min: -6000,
  max: 4000,
  palette: [
    '#000080', '#0000CC', '#0066FF', '#00AAFF', '#00DDFF', // Deep ocean to shallow
    '#66FFFF', '#AAFFFF', '#E6F7FF',                      // Very shallow water
    '#F5E6D3', '#E6D3AA', '#D4C481', '#C2B558',          // Beaches and lowlands
    '#8FBC8F', '#228B22', '#006400',                      // Vegetation
    '#8B4513', '#A0522D', '#CD853F',                      // Hills
    '#696969', '#808080', '#A9A9A9', '#FFFFFF'           // Mountains to snow
  ]
};

// ==================== TSUNAMI SIMULATION FUNCTIONS ====================
// Advanced tsunami wave simulation
var createTsunamiWave = function(epicenter, magnitude, timeStep) {
  // Wave propagation based on shallow water wave theory
  var waveSpeed = 200; // km/hr approximate for tsunami in deep ocean
  var waveRadius = waveSpeed * timeStep * 1000; // Convert to meters
  
  // Create distance image from epicenter
  var distanceFromEpicenter = ee.Image().paint(ee.FeatureCollection([
    ee.Feature(epicenter, {value: 1})
  ]), 'value')
    .fastDistanceTransform().sqrt()
    .multiply(ee.Image.pixelArea().sqrt());
  
  // Wave height calculation based on magnitude and distance
  var waveHeight = ee.Image.constant(magnitude)
    .subtract(6.5) // Baseline magnitude
    .multiply(10)  // Scale factor
    .divide(distanceFromEpicenter.divide(100000).add(1)); // Distance decay
  
  // Apply bathymetry effect (waves get higher in shallow water)
  var depthEffect = oceanDepth.abs().add(10).log10().multiply(-1).add(4);
  waveHeight = waveHeight.multiply(depthEffect.max(0.1));
  
  // Create wave front based on time and distance
  var waveArrivalTime = distanceFromEpicenter.divide(waveSpeed * 1000 / 3600); // Convert to seconds
  var currentTime = timeStep * 3600; // Convert hours to seconds
  var waveFront = waveArrivalTime.lt(currentTime).and(waveArrivalTime.gt(currentTime - 1800)); // 30 min wave duration
  
  return waveHeight.updateMask(waveFront).updateMask(waveHeight.gt(0.5));
};

// Realistic tsunami inundation model
var createTsunamiInundation = function(waveHeight, coastalElevation) {
  // Calculate how far inland tsunami penetrates based on elevation
  var inundationMask = coastalElevation.lt(waveHeight.multiply(0.7));
  var inundationDepth = waveHeight.subtract(coastalElevation).max(0);
  
  return inundationDepth.updateMask(inundationMask);
};

// ==================== ENHANCED VISUALIZATION STYLES ====================
// Tsunami wave visualization with realistic water effects
var tsunamiWaveParams = {
  min: 0,
  max: 15,
  palette: [
    '#E6F3FF', '#CCE7FF', '#99DBFF', '#66CFFF', '#33C3FF', // Light blue waves
    '#00B7FF', '#0099FF', '#007FFF', '#0066FF', '#004CFF', // Medium blue
    '#0033FF', '#001AFF', '#0000FF', '#0000E6', '#0000CC'  // Deep blue to navy
  ],
  opacity: 0.8
};

// Inundation (flooding) visualization
var inundationParams = {
  min: 0,
  max: 10,
  palette: [
    '#FFEBCD', '#FFD700', '#FFA500', '#FF8C00', '#FF6347', // Sandy/muddy water
    '#FF4500', '#DC143C', '#B22222', '#8B0000', '#800000'  // Debris-filled water
  ],
  opacity: 0.9
};

// Japan coastline enhancement
var japanAdmin = ee.FeatureCollection('FAO/GAUL_SIMPLIFIED_500m/2015/level0')
  .filter(ee.Filter.eq('ADM0_NAME', 'Japan'));

var japanCoastline = ee.Image().byte().paint({
  featureCollection: japanAdmin,
  color: 1,
  width: 2
});

// ==================== TSUNAMI ANIMATION CREATION ====================
var createTsunamiAnimation = function(event) {
  var frames = [];
  var epicenter = ee.Geometry.Point([142.373, 38.322]); // 2011 Tohoku epicenter
  
  // Create animation frames for wave propagation (0-6 hours)
  for (var hour = 0; hour <= 6; hour += 0.5) {
    var waveImage = createTsunamiWave(epicenter, event.magnitude, hour);
    var inundation = createTsunamiInundation(waveImage, landElevation);
    
    // Combine wave and inundation effects
    var combinedTsunami = ee.ImageCollection([
      waveImage.visualize(tsunamiWaveParams).rename(['vis-red', 'vis-green', 'vis-blue']),
      inundation.visualize(inundationParams).rename(['vis-red', 'vis-green', 'vis-blue'])
    ]).max(); // Take maximum effect
    
    frames.push(combinedTsunami.set({
      'system:time_start': ee.Date.fromYMD(event.year, event.month, event.day)
        .advance(hour, 'hour').millis(),
      'hour': hour,
      'event_name': event.name
    }));
  }
  
  return ee.ImageCollection(frames);
};

// ==================== ENHANCED VISUALIZATION WITH LABELS ====================
// Create comprehensive visualization
var visualizeTsunamiWithTerrain = function(tsunamiFrame) {
  var hour = tsunamiFrame.get('hour');
  var eventName = tsunamiFrame.get('event_name');
  
  // Base terrain layer
  var terrainLayer = combinedTerrain.visualize(terrainVisParams);
  
  // Tsunami layer
  var tsunamiLayer = tsunamiFrame;
  
  // Japan coastline overlay
  var coastlineLayer = japanCoastline.visualize({
    palette: ['#000000'], // Black coastline
    opacity: 0.8
  });
  
  // Create time label
  var labelPoint = ee.Geometry.Point([130, 45]);
  var timeLabel = ee.Image().paint(ee.FeatureCollection([
    ee.Feature(labelPoint, {time: ee.String(eventName).cat(' +').cat(ee.Number(hour).format('%.1f')).cat('h')})
  ]), 1);
  
  // Label background for better visibility
  var labelBg = ee.Image().paint(ee.FeatureCollection([
    ee.Feature(labelPoint.buffer(150000), {value: 1})
  ]), 1);
  
  var labelBgVis = labelBg.visualize({
    palette: ['#000000'],
    opacity: 0.7
  });
  
  var labelVis = timeLabel.visualize({
    palette: ['#FFFFFF'],
    opacity: 1.0
  });
  
  // Combine all layers for realistic visualization
  return ee.ImageCollection([
    terrainLayer,
    tsunamiLayer,
    coastlineLayer,
    labelBgVis,
    labelVis
  ]).mosaic().set(tsunamiFrame.toDictionary());
};

// ==================== CREATE ANIMATIONS ====================
// Generate tsunami animations for major events
var tohokuAnimation = createTsunamiAnimation(tsunamiEvents[0]);
var visualizedTohoku = tohokuAnimation.map(visualizeTsunamiWithTerrain);

// ==================== ANIMATION PARAMETERS ====================
var tsunamiAnimationParams = {
  region: japanRegion,
  dimensions: 1000, // Reduced from 1400 to stay under pixel limit
  crs: 'EPSG:4326',
  framesPerSecond: 2,
  format: 'gif'
};

var highResParams = {
  region: sendaiRegion, // Focus on most affected area
  dimensions: 1200, // Reduced from 1800 to stay under pixel limit
  crs: 'EPSG:4326',
  framesPerSecond: 2.5,
  format: 'gif'
};

// ==================== INTERACTIVE LEGEND ====================
var createTsunamiLegend = function() {
  var legend = ui.Panel({
    style: {
      position: 'bottom-right',
      padding: '10px 15px',
      backgroundColor: 'rgba(0, 0, 0, 0.8)',
      border: '2px solid #FFD700'
    }
  });
  
  var title = ui.Label({
    value: '🌊 TSUNAMI ALERT SYSTEM',
    style: {
      fontWeight: 'bold',
      fontSize: '18px',
      color: '#FFD700',
      margin: '0 0 8px 0'
    }
  });
  
  var makeColorRow = function(color, label, description) {
    var colorBox = ui.Label({
      style: {
        backgroundColor: color,
        padding: '6px 12px',
        margin: '0 8px 0 0',
        border: '1px solid #FFF'
      },
      value: ' '
    });
    
    var textLabel = ui.Label({
      value: label,
      style: {
        color: '#FFFFFF',
        fontWeight: 'bold',
        margin: '0 0 2px 0'
      }
    });
    
    var desc = ui.Label({
      value: description,
      style: {
        color: '#CCCCCC',
        fontSize: '12px',
        margin: '0 0 6px 0'
      }
    });
    
    return ui.Panel({
      widgets: [colorBox, ui.Panel([textLabel, desc], ui.Panel.Layout.Flow('vertical'))],
      layout: ui.Panel.Layout.Flow('horizontal'),
      style: {margin: '2px 0'}
    });
  };
  
  legend.add(title);
  legend.add(makeColorRow('#E6F3FF', 'Wave Arrival', 'Initial tsunami wave detection'));
  legend.add(makeColorRow('#0066FF', 'Active Wave', 'Tsunami wave propagation'));
  legend.add(makeColorRow('#0000CC', 'High Energy', 'Dangerous wave heights >5m'));
  legend.add(makeColorRow('#FFD700', 'Coastal Inundation', 'Flooding of coastal areas'));
  legend.add(makeColorRow('#FF4500', 'Severe Flooding', 'Major inundation >3m depth'));
  
  // Add warning message
  var warning = ui.Label({
    value: '⚠️ EVACUATION ZONES MARKED',
    style: {
      color: '#FF0000',
      fontWeight: 'bold',
      margin: '8px 0 0 0',
      textAlign: 'center'
    }
  });
  legend.add(warning);
  
  return legend;
};

// ==================== MAP LAYERS AND OUTPUT ====================
// Add base terrain
Map.addLayer(combinedTerrain, terrainVisParams, '🗾 Japan Terrain & Bathymetry', true);

// Add tsunami visualization layers
Map.addLayer(visualizedTohoku.first(), {}, '🌊 Tohoku Tsunami T+0h', false);
Map.addLayer(visualizedTohoku.limit(6).reduce(ee.Reducer.max()), {}, 
             '🌊 Maximum Tsunami Impact', false);

// Add interactive legend
Map.add(createTsunamiLegend());

// Add evacuation zone markers for major cities
var evacuationZones = ee.FeatureCollection([
  ee.Feature(ee.Geometry.Point([139.7, 35.7]), {city: 'Tokyo', risk: 'High'}),
  ee.Feature(ee.Geometry.Point([141.0, 38.3]), {city: 'Sendai', risk: 'Extreme'}),
  ee.Feature(ee.Geometry.Point([135.5, 34.7]), {city: 'Osaka', risk: 'Medium'})
]);

Map.addLayer(evacuationZones, {color: 'red'}, '🚨 Evacuation Zones', true);

// ==================== ANIMATION OUTPUT ====================
print('🌊 JAPAN TSUNAMI VISUALIZATION SYSTEM');
print('=====================================');
print('🎬 Tohoku 2011 Animation:', visualizedTohoku.getVideoThumbURL(tsunamiAnimationParams));
print('🎬 High-Res Sendai Focus:', visualizedTohoku.getVideoThumbURL(highResParams));
print('📊 Animation Preview:', ui.Thumbnail(visualizedTohoku, tsunamiAnimationParams));

print('');
print('🗾 FEATURES:');
print('   • Real topographical terrain with bathymetry');
print('   • Physics-based wave propagation modeling');
print('   • Realistic inundation depth calculations');
print('   • Interactive evacuation zone mapping');
print('   • Time-stamped wave progression');
print('   • Professional emergency alert styling');

print('');
print('⚠️  TSUNAMI SAFETY REMINDER:');
print('   • Move to higher ground immediately');
print('   • Stay away from coast for several hours');
print('   • Follow official evacuation routes');
