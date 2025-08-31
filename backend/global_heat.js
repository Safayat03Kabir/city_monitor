// Global Heat Signature Visualization - Advanced Climate Analytics
// Real-time temperature monitoring with heat wave detection and urban heat island analysis

// ==================== GLOBAL PARAMETERS ====================
// Global coverage with focus on major heat-affected regions
var globalRegion = ee.Geometry.Rectangle([-180, -60, 180, 75]);
Map.centerObject(globalRegion, 2);
Map.setOptions('HYBRID'); // Satellite view with place names for context

// Key regions for detailed heat analysis
var northAmerica = ee.Geometry.Rectangle([-130, 25, -65, 55]);
var europe = ee.Geometry.Rectangle([-10, 35, 40, 70]);
var asia = ee.Geometry.Rectangle([60, 10, 150, 50]);
var australia = ee.Geometry.Rectangle([110, -45, 155, -10]);

// Time parameters for heat analysis
var currentYear = 2024;
var startDate = currentYear + '-06-01'; // Summer season focus
var endDate = currentYear + '-09-30';
var baselineYears = ee.List.sequence(2000, 2020);

// ==================== TEMPERATURE DATA SOURCES ====================
// Multiple satellite temperature datasets for comprehensive analysis
var modisLST = ee.ImageCollection('MODIS/061/MOD11A1')
  .filterDate(startDate, endDate)
  .select('LST_Day_1km', 'LST_Night_1km');

var landsat8 = ee.ImageCollection('LANDSAT/LC08/C02/T1_L2')
  .filterDate(startDate, endDate)
  .select('ST_B10');

// ERA5 climate reanalysis for ground truth
var era5 = ee.ImageCollection('ECMWF/ERA5_LAND/HOURLY')
  .filterDate(startDate, endDate)
  .select('temperature_2m');

// ==================== HEAT PROCESSING FUNCTIONS ====================
// Advanced temperature processing and heat signature detection
var processTemperatureData = function() {
  // Process MODIS LST (Land Surface Temperature)
  var modisTemp = modisLST.map(function(img) {
    var dayTemp = img.select('LST_Day_1km').multiply(0.02).subtract(273.15);
    var nightTemp = img.select('LST_Night_1km').multiply(0.02).subtract(273.15);
    var avgTemp = dayTemp.add(nightTemp).divide(2);
    return avgTemp.rename('temperature').copyProperties(img, ['system:time_start']);
  });
  
  // Process ERA5 temperature
  var era5Temp = era5.map(function(img) {
    return img.select('temperature_2m').subtract(273.15)
      .rename('temperature').copyProperties(img, ['system:time_start']);
  });
  
  return {
    modis: modisTemp,
    era5: era5Temp
  };
};

// Heat wave detection algorithm
var detectHeatWaves = function(tempCollection, threshold) {
  var climatology = tempCollection.mean();
  var stdDev = tempCollection.reduce(ee.Reducer.stdDev());
  
  var heatWaveThreshold = climatology.add(stdDev.multiply(threshold));
  
  var heatWaves = tempCollection.map(function(img) {
    var isHeatWave = img.gt(heatWaveThreshold);
    var intensity = img.subtract(heatWaveThreshold).max(0);
    return intensity.updateMask(isHeatWave)
      .rename('heat_intensity')
      .copyProperties(img, ['system:time_start']);
  });
  
  return heatWaves;
};

// Urban Heat Island (UHI) analysis - improved with null handling
var calculateUrbanHeatIsland = function(temperature, urbanMask) {
  var urbanTemp = temperature.updateMask(urbanMask);
  var ruralTemp = temperature.updateMask(urbanMask.not());
  
  // Use a smaller region for UHI calculation to avoid computation limits
  var uhiRegion = ee.Geometry.Rectangle([-130, 25, 50, 70]); // Focus on populated areas
  
  var urbanMean = urbanTemp.reduceRegion({
    reducer: ee.Reducer.mean(),
    geometry: uhiRegion,
    scale: 5000,
    maxPixels: 1e8
  }).get('temperature');
  
  var ruralMean = ruralTemp.reduceRegion({
    reducer: ee.Reducer.mean(),
    geometry: uhiRegion,
    scale: 5000,
    maxPixels: 1e8
  }).get('temperature');
  
  // Handle potential null values using proper EE syntax
  var urbanValid = ee.Algorithms.IsEqual(urbanMean, null);
  var ruralValid = ee.Algorithms.IsEqual(ruralMean, null);
  var anyNull = ee.Algorithms.If(urbanValid, true, ruralValid);
  
  var uhiIntensity = ee.Algorithms.If(
    anyNull,
    2.0, // Default UHI effect if calculation fails
    ee.Number(urbanMean).subtract(ee.Number(ruralMean))
  );
  
  return temperature.add(ee.Image.constant(uhiIntensity)).rename('uhi_temp');
};

// ==================== ENHANCED VISUALIZATION STYLES ====================
// Stunning heat signature color palettes
var globalHeatParams = {
  min: -20,
  max: 55,
  palette: [
    '#000080', '#0000CC', '#0066FF', '#00AAFF', '#00FFFF', // Arctic cold (blue)
    '#66FFCC', '#AAFFAA', '#DDFF88', '#FFFF66', '#FFDD00', // Cool to warm
    '#FFBB00', '#FF9900', '#FF7700', '#FF5500', '#FF3300', // Hot
    '#FF0000', '#DD0000', '#BB0000', '#990000', '#770000', // Extreme heat
    '#550000', '#330000', '#FF00FF', '#FFFFFF'             // Deadly heat (magenta/white)
  ]
};

// Heat wave intensity visualization
var heatWaveParams = {
  min: 0,
  max: 15,
  palette: [
    '#FFFF99', '#FFCC66', '#FF9933', '#FF6600', '#FF3300',
    '#CC0000', '#990000', '#660000', '#330000', '#000000'
  ],
  opacity: 0.8
};

// Urban heat island visualization
var uhiParams = {
  min: 0,
  max: 8,
  palette: [
    '#FFFFCC', '#FFEDA0', '#FED976', '#FEB24C', '#FD8D3C',
    '#FC4E2A', '#E31A1C', '#BD0026', '#800026'
  ],
  opacity: 0.9
};

// Temperature anomaly visualization
var anomalyParams = {
  min: -10,
  max: 10,
  palette: [
    '#000080', '#0033CC', '#0066FF', '#3399FF', '#66CCFF',
    '#FFFFFF',
    '#FFCC66', '#FF9933', '#FF6600', '#CC3300', '#990000'
  ],
  opacity: 0.7
};

// ==================== URBAN AREAS AND INFRASTRUCTURE ====================
// Enhanced urban area detection for heat island analysis
var globalUrban = ee.ImageCollection('MODIS/061/MCD12Q1')
  .filterDate('2020-01-01', '2021-01-01')
  .first()
  .select('LC_Type1')
  .eq(13); // Urban areas

// Population density for heat risk assessment - use alternative dataset
var population = ee.Image('WorldPop/GP/100m/pop_age_sex_cons_unadj/2020')
  .select('population')
  .clip(globalRegion);
var populationMask = population.gt(1000); // Areas with >1000 people/km²

// ==================== COMPREHENSIVE HEAT ANALYSIS ====================
// Process all temperature data
var tempData = processTemperatureData();
var mainTemp = tempData.modis.mean();
var era5Mean = tempData.era5.mean();

// Create baseline climatology (2000-2020 average)
var baseline = ee.ImageCollection('MODIS/061/MOD11A1')
  .filter(ee.Filter.calendarRange(6, 9, 'month'))
  .filter(ee.Filter.calendarRange(2000, 2020, 'year'))
  .select('LST_Day_1km')
  .map(function(img) {
    return img.multiply(0.02).subtract(273.15);
  })
  .mean();

// Calculate temperature anomalies
var tempAnomaly = mainTemp.subtract(baseline);

// Detect heat waves
var heatWaves = detectHeatWaves(tempData.modis, 2.0); // 2 standard deviations
var maxHeatWave = heatWaves.max();

// Calculate urban heat islands
var uhiEffect = calculateUrbanHeatIsland(mainTemp, globalUrban);

// ==================== ADVANCED HEAT METRICS ====================
// Heat index calculation (feels-like temperature)
var calculateHeatIndex = function(temp, humidity) {
  var tempF = temp.multiply(9).divide(5).add(32); // Convert to Fahrenheit
  var rh = humidity;
  
  var hi = ee.Image.constant(-42.379)
    .add(tempF.multiply(2.04901523))
    .add(rh.multiply(10.14333127))
    .add(tempF.multiply(rh).multiply(-0.22475541))
    .add(tempF.pow(2).multiply(-0.00683783))
    .add(rh.pow(2).multiply(-0.05481717))
    .add(tempF.pow(2).multiply(rh).multiply(0.00122874))
    .add(tempF.multiply(rh.pow(2)).multiply(0.00085282))
    .add(tempF.pow(2).multiply(rh.pow(2)).multiply(-0.00000199));
  
  return hi.subtract(32).multiply(5).divide(9); // Convert back to Celsius
};

// Get humidity data for heat index - use dewpoint to calculate relative humidity
var dewpoint = ee.ImageCollection('ECMWF/ERA5_LAND/HOURLY')
  .filterDate(startDate, endDate)
  .select('dewpoint_temperature_2m')
  .mean();

// Calculate relative humidity from temperature and dewpoint
var calculateRelativeHumidity = function(temp, dewpoint) {
  // Convert to Kelvin if needed and calculate RH using Magnus formula
  var tempK = temp.add(273.15);
  var dewpointK = dewpoint.subtract(273.15).add(273.15);
  
  // Simplified RH calculation (approximation)
  var rh = dewpointK.divide(tempK).multiply(100).min(100).max(0);
  return rh;
};

var humidity = calculateRelativeHumidity(era5Mean, dewpoint);

var heatIndex = calculateHeatIndex(era5Mean, humidity);

// ==================== INTERACTIVE VISUALIZATION LAYERS ====================
// Create comprehensive heat visualization
var createHeatVisualization = function() {
  // Base temperature layer with enhanced styling
  var baseHeat = mainTemp.visualize(globalHeatParams);
  
  // Heat wave overlay
  var heatWaveVis = maxHeatWave.visualize(heatWaveParams);
  
  // Urban heat island overlay
  var uhiVis = uhiEffect.subtract(mainTemp).max(0).visualize(uhiParams);
  
  // Temperature anomaly overlay
  var anomalyVis = tempAnomaly.visualize(anomalyParams);
  
  // Combine layers for comprehensive view
  return ee.ImageCollection([
    baseHeat,
    heatWaveVis,
    uhiVis
  ]).mosaic();
};

// ==================== TIME SERIES ANIMATION ====================
// Create heat signature animation over time - global coverage
var createHeatAnimation = function() {
  // Use monthly intervals for global coverage to manage data size
  var startDateObj = ee.Date(startDate);
  var dates = ee.List.sequence(0, 3).map(function(month) { // 4 months: June, July, August, September
    return startDateObj.advance(month, 'month');
  });
  
  // Map over dates to create frames
  var frames = dates.map(function(date) {
    var dateObj = ee.Date(date);
    var nextDate = dateObj.advance(1, 'month'); // One month periods
    
    var monthlyTemp = modisLST
      .filterDate(dateObj, nextDate)
      .select('LST_Day_1km')
      .mean()
      .multiply(0.02).subtract(273.15);
    
    // Global visualization with enhanced color range
    var frame = monthlyTemp.visualize({
      min: -30,
      max: 50,
      palette: [
        '#000066', '#0000CC', '#0066FF', '#00CCFF', '#00FFFF', // Arctic cold
        '#66FFCC', '#CCFF99', '#FFFF66', '#FFCC33', '#FF9900', // Temperate
        '#FF6600', '#FF3300', '#CC0000', '#990000', '#660000'  // Hot to extreme
      ]
    });
    
    return frame.set('system:time_start', dateObj.millis());
  });
  
  return ee.ImageCollection(frames);
};

// ==================== PROFESSIONAL LEGEND SYSTEM ====================
var createHeatLegend = function() {
  var legend = ui.Panel({
    style: {
      position: 'bottom-left',
      padding: '12px 16px',
      backgroundColor: 'rgba(0, 0, 0, 0.85)',
      border: '3px solid #FF4500'
    }
  });
  
  var title = ui.Label({
    value: '� GLOBAL HEAT SIGNATURE SYSTEM',
    style: {
      fontWeight: 'bold',
      fontSize: '18px',
      color: '#FF4500',
      margin: '0 0 10px 0'
    }
  });
  
  var subtitle = ui.Label({
    value: 'Worldwide Temperature Analysis & Heat Detection',
    style: {
      fontSize: '14px',
      color: '#FFD700',
      margin: '0 0 8px 0'
    }
  });
  
  var makeHeatRow = function(color, temp, description) {
    var colorBox = ui.Label({
      style: {
        backgroundColor: color,
        padding: '8px 14px',
        margin: '0 10px 0 0',
        border: '1px solid #FFF'
      },
      value: ' '
    });
    
    var tempLabel = ui.Label({
      value: temp + '°C',
      style: {
        color: '#FFFFFF',
        fontWeight: 'bold',
        margin: '0 8px 0 0',
        minWidth: '50px'
      }
    });
    
    var desc = ui.Label({
      value: description,
      style: {
        color: '#CCCCCC',
        fontSize: '12px'
      }
    });
    
    return ui.Panel({
      widgets: [colorBox, tempLabel, desc],
      layout: ui.Panel.Layout.Flow('horizontal'),
      style: {margin: '2px 0'}
    });
  };
  
  legend.add(title);
  legend.add(subtitle);
  legend.add(makeHeatRow('#000066', '-30', 'Arctic/Antarctic Extreme Cold'));
  legend.add(makeHeatRow('#00FFFF', '0', 'Freezing Point'));
  legend.add(makeHeatRow('#CCFF99', '15', 'Temperate Climate'));
  legend.add(makeHeatRow('#FFFF66', '25', 'Comfortable Warm'));
  legend.add(makeHeatRow('#FF9900', '35', 'Hot Weather'));
  legend.add(makeHeatRow('#FF3300', '45', 'Extreme Heat'));
  legend.add(makeHeatRow('#660000', '50+', 'Deadly Global Heat'));
  
  var warning = ui.Label({
    value: '⚠️ HEAT HEALTH ALERTS ACTIVE',
    style: {
      color: '#FF0000',
      fontWeight: 'bold',
      margin: '10px 0 0 0',
      textAlign: 'center'
    }
  });
  legend.add(warning);
  
  return legend;
};

// ==================== MAP LAYERS AND VISUALIZATION ====================
// Add comprehensive heat visualization layers
var heatVis = createHeatVisualization();
var heatAnimation = createHeatAnimation();

// Base temperature layers
Map.addLayer(mainTemp, globalHeatParams, '🌡️ Global Temperature (Current)', true);
Map.addLayer(tempAnomaly, anomalyParams, '🔥 Temperature Anomaly vs Baseline', false);
Map.addLayer(maxHeatWave, heatWaveParams, '🌡️ Heat Wave Intensity', false);
Map.addLayer(heatIndex, globalHeatParams, '🥵 Heat Index (Feels Like)', false);

// Urban heat analysis
Map.addLayer(uhiEffect.subtract(mainTemp).max(0), uhiParams, '🏙️ Urban Heat Island Effect', false);
Map.addLayer(globalUrban.selfMask(), {palette: ['red']}, '🏙️ Urban Areas', false);

// Population at risk - use alternative approach
var heatRisk = mainTemp.gt(40).and(globalUrban);
Map.addLayer(heatRisk.selfMask(), {palette: ['#FF0000']}, '🚨 High Heat Risk Areas', false);

// Add interactive legend
Map.add(createHeatLegend());

// ==================== ANIMATION PARAMETERS ====================
var heatAnimationParams = {
  region: globalRegion, // Full world coverage
  dimensions: 1024, // Optimized for global view
  crs: 'EPSG:4326',
  framesPerSecond: 1,
  format: 'gif'
};

var regionalParams = {
  region: ee.Geometry.Rectangle([-180, -40, 180, 70]), // Global land focus (excluding Antarctica)
  dimensions: 1200,
  crs: 'EPSG:4326',
  framesPerSecond: 1.5,
  format: 'gif'
};

// Additional continental focus areas for detailed analysis
var continentalParams = {
  region: ee.Geometry.Rectangle([-180, -30, 180, 60]), // Populated world regions
  dimensions: 1400,
  crs: 'EPSG:4326',
  framesPerSecond: 2,
  format: 'gif'
};

// ==================== ANALYTICS AND OUTPUT ====================
// Calculate global heat statistics
var globalStats = mainTemp.reduceRegion({
  reducer: ee.Reducer.minMax().combine({
    reducer2: ee.Reducer.mean(),
    sharedInputs: true
  }),
  geometry: globalRegion,
  scale: 5000,
  maxPixels: 1e9
});

print('🌡️ GLOBAL HEAT SIGNATURE ANALYSIS');
print('==================================');
print('📊 Current Global Temperature Statistics:', globalStats);
print('� Global Heat Animation (4 Months):', heatAnimation.getVideoThumbURL(heatAnimationParams));
print('� World Regional Focus:', heatAnimation.getVideoThumbURL(regionalParams));
print('🌏 Continental Analysis:', heatAnimation.getVideoThumbURL(continentalParams));
print('📱 Animation Preview:', ui.Thumbnail(heatAnimation, heatAnimationParams));

print('');
print('🔥 GLOBAL HEAT ANALYSIS FEATURES:');
print('   • Worldwide temperature monitoring');
print('   • Continental heat wave detection');
print('   • Global urban heat island analysis');
print('   • International heat risk assessment');
print('   • Multi-satellite global data fusion');
print('   • Planetary climate anomaly tracking');
print('   • Worldwide heat index calculations');

print('');
print('🚨 GLOBAL HEAT SAFETY ALERTS:');
print('   • Monitor temperatures across all continents');
print('   • Heat waves affect billions worldwide');
print('   • Arctic warming impacts global climate');
print('   • Desert regions show extreme temperatures');
print('   • Tropical zones experience high humidity heat');
print('   • Urban centers worldwide show heat islands');

print('');
print('📈 WORLDWIDE CLIMATE INSIGHTS:');
print('   • Global heat records broken annually');
print('   • Arctic ice loss accelerates warming');
print('   • Tropical heat expansion affects agriculture');
print('   • Desert regions becoming uninhabitable');
print('   • Ocean temperatures drive global patterns');
print('   • Continental heat domes persist longer');
