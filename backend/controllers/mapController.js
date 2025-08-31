const turf = require('../node_modules/@turf/turf');
const axios = require('axios');
const NodeCache = require('node-cache');

// Cache for API responses (TTL: 1 hour)
const cache = new NodeCache({ stdTTL: 3600 });

// NASA API Configuration
const NASA_CONFIG = {
  SEDAC_BASE_URL: process.env.SEDAC_API_URL || 'https://sedac.ciesin.columbia.edu/data/api',
  MODIS_BASE_URL: process.env.MODIS_API_URL || 'https://modis.ornl.gov/rst/api',
  ECOSTRESS_BASE_URL: process.env.ECOSTRESS_API_URL || 'https://ecostress.jpl.nasa.gov/api',
  OMI_BASE_URL: process.env.OMI_API_URL || 'https://disc.gsfc.nasa.gov/api',
  SMAP_BASE_URL: process.env.SMAP_API_URL || 'https://nsidc.org/api/smap',
  VIIRS_BASE_URL: process.env.VIIRS_API_URL || 'https://firms.modaps.eosdis.nasa.gov/api',
  API_KEY: process.env.NASA_API_KEY || 'DEMO_KEY'
};

// OpenStreetMap Overpass API Configuration
const OSM_CONFIG = {
  OVERPASS_URL: process.env.OVERPASS_URL || 'https://overpass-api.de/api/interpreter',
  TIMEOUT: 30000
};

// Helper function to build Overpass query for buildings
const buildOverpassQuery = (bbox, limit = 1000) => {
  const [minLat, minLon, maxLat, maxLon] = bbox;
  return `
    [out:json][timeout:25];
    (
      way["building"](${minLat},${minLon},${maxLat},${maxLon});
      relation["building"](${minLat},${minLon},${maxLat},${maxLon});
    );
    out geom;
  `;
};

// Fetch building footprints from OpenStreetMap
const fetchBuildingFootprints = async (bbox, limit = 1000) => {
  try {
    const cacheKey = `buildings_${bbox.join('_')}_${limit}`;
    const cached = cache.get(cacheKey);
    if (cached) {
      return cached;
    }

    const query = buildOverpassQuery(bbox, limit);
    const response = await axios.post(OSM_CONFIG.OVERPASS_URL, `data=${encodeURIComponent(query)}`, {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      timeout: OSM_CONFIG.TIMEOUT
    });

    const buildings = response.data.elements
      .filter(element => element.type === 'way' && element.nodes && element.geometry)
      .slice(0, limit)
      .map(element => {
        const coordinates = element.geometry.map(node => [node.lon, node.lat]);
        // Close the polygon if not already closed
        if (coordinates[0][0] !== coordinates[coordinates.length - 1][0] || 
            coordinates[0][1] !== coordinates[coordinates.length - 1][1]) {
          coordinates.push(coordinates[0]);
        }

        return {
          type: 'Feature',
          properties: {
            id: `osm-${element.id}`,
            type: element.tags?.building || 'unknown',
            height: element.tags?.height ? parseInt(element.tags.height) : null,
            name: element.tags?.name || null,
            addr_street: element.tags?.['addr:street'] || null,
            addr_housenumber: element.tags?.['addr:housenumber'] || null,
            levels: element.tags?.['building:levels'] ? parseInt(element.tags['building:levels']) : null
          },
          geometry: {
            type: 'Polygon',
            coordinates: [coordinates]
          }
        };
      });

    const result = {
      type: 'FeatureCollection',
      features: buildings
    };

    cache.set(cacheKey, result);
    return result;
  } catch (error) {
    console.error('Error fetching building footprints:', error.message);
    throw new Error(`Failed to fetch building footprints: ${error.message}`);
  }
};

// Fetch NASA Population Density (SEDAC GPWv4)
const fetchPopulationDensity = async (lat, lon, timeRange = null) => {
  try {
    // Mock implementation - replace with actual SEDAC API calls
    const cacheKey = `population_${lat}_${lon}`;
    const cached = cache.get(cacheKey);
    if (cached) return cached;

    // Simulated API call with realistic population density data
    const populationData = {
      population_density: Math.floor(Math.random() * 15000) + 1000,
      data_source: 'SEDAC GPWv4',
      timestamp: new Date().toISOString()
    };

    cache.set(cacheKey, populationData);
    return populationData;
  } catch (error) {
    console.error('Error fetching population data:', error.message);
    return { population_density: null, error: 'Population data unavailable' };
  }
};

// Fetch NASA Land Surface Temperature (MODIS LST)
const fetchSurfaceTemperature = async (lat, lon, timeRange = null) => {
  try {
    const cacheKey = `temperature_${lat}_${lon}_${timeRange?.startDate || 'latest'}`;
    const cached = cache.get(cacheKey);
    if (cached) return cached;

    // Mock implementation with realistic temperature data
    const baseTemp = 25 + (Math.random() * 20 - 10); // 15-35°C range
    const temperatureData = {
      mean: parseFloat(baseTemp.toFixed(1)),
      min: parseFloat((baseTemp - 5).toFixed(1)),
      max: parseFloat((baseTemp + 8).toFixed(1)),
      data_source: 'MODIS LST',
      timestamp: new Date().toISOString()
    };

    if (timeRange) {
      // Generate time series data for the requested period
      temperatureData.timeSeries = generateTimeSeries(
        timeRange.startDate, 
        timeRange.endDate, 
        baseTemp, 
        'temperature'
      );
    }

    cache.set(cacheKey, temperatureData);
    return temperatureData;
  } catch (error) {
    console.error('Error fetching temperature data:', error.message);
    return { surface_temp: null, error: 'Temperature data unavailable' };
  }
};

// Fetch NASA Air Quality (OMI NO₂/SO₂)
const fetchAirQuality = async (lat, lon, timeRange = null) => {
  try {
    const cacheKey = `airquality_${lat}_${lon}_${timeRange?.startDate || 'latest'}`;
    const cached = cache.get(cacheKey);
    if (cached) return cached;

    // Mock implementation with realistic air quality data
    const airQualityData = {
      NO2: {
        value: parseFloat((Math.random() * 50 + 10).toFixed(2)), // 10-60 µg/m³
        unit: 'µg/m³'
      },
      SO2: {
        value: parseFloat((Math.random() * 20 + 5).toFixed(2)), // 5-25 µg/m³
        unit: 'µg/m³'
      },
      data_source: 'OMI Satellite',
      timestamp: new Date().toISOString()
    };

    if (timeRange) {
      airQualityData.NO2.timeSeries = generateTimeSeries(
        timeRange.startDate, 
        timeRange.endDate, 
        airQualityData.NO2.value, 
        'airquality'
      );
      airQualityData.SO2.timeSeries = generateTimeSeries(
        timeRange.startDate, 
        timeRange.endDate, 
        airQualityData.SO2.value, 
        'airquality'
      );
    }

    cache.set(cacheKey, airQualityData);
    return airQualityData;
  } catch (error) {
    console.error('Error fetching air quality data:', error.message);
    return { air_quality: null, error: 'Air quality data unavailable' };
  }
};

// Fetch NASA Soil Moisture (SMAP)
const fetchSoilMoisture = async (lat, lon, timeRange = null) => {
  try {
    const cacheKey = `soilmoisture_${lat}_${lon}_${timeRange?.startDate || 'latest'}`;
    const cached = cache.get(cacheKey);
    if (cached) return cached;

    // Mock implementation with realistic soil moisture data
    const soilMoistureData = {
      mean: parseFloat((Math.random() * 0.4 + 0.1).toFixed(3)), // 0.1-0.5 m³/m³
      unit: 'm³/m³',
      data_source: 'SMAP L3',
      timestamp: new Date().toISOString()
    };

    if (timeRange) {
      soilMoistureData.timeSeries = generateTimeSeries(
        timeRange.startDate, 
        timeRange.endDate, 
        soilMoistureData.mean, 
        'soilmoisture'
      );
    }

    cache.set(cacheKey, soilMoistureData);
    return soilMoistureData;
  } catch (error) {
    console.error('Error fetching soil moisture data:', error.message);
    return { soil_moisture: null, error: 'Soil moisture data unavailable' };
  }
};

// Fetch NASA Nighttime Lights (VIIRS DNB)
const fetchNightlights = async (lat, lon, timeRange = null) => {
  try {
    const cacheKey = `nightlights_${lat}_${lon}_${timeRange?.startDate || 'latest'}`;
    const cached = cache.get(cacheKey);
    if (cached) return cached;

    // Mock implementation with realistic nighttime lights data
    const nightlightsData = {
      mean: parseFloat((Math.random() * 100 + 5).toFixed(1)), // 5-105 nW/cm²/sr
      unit: 'nW/cm²/sr',
      data_source: 'VIIRS DNB',
      timestamp: new Date().toISOString()
    };

    if (timeRange) {
      nightlightsData.timeSeries = generateTimeSeries(
        timeRange.startDate, 
        timeRange.endDate, 
        nightlightsData.mean, 
        'nightlights'
      );
    }

    cache.set(cacheKey, nightlightsData);
    return nightlightsData;
  } catch (error) {
    console.error('Error fetching nighttime lights data:', error.message);
    return { nightlights: null, error: 'Nighttime lights data unavailable' };
  }
};

// Generate time series data for a given date range
const generateTimeSeries = (startDate, endDate, baseValue, dataType) => {
  const start = new Date(startDate);
  const end = new Date(endDate);
  const timeSeries = [];
  
  for (let date = new Date(start); date <= end; date.setDate(date.getDate() + 1)) {
    let value = baseValue;
    
    // Add realistic variations based on data type
    switch (dataType) {
      case 'temperature':
        value += (Math.random() * 10 - 5); // ±5°C variation
        break;
      case 'airquality':
        value += (Math.random() * 20 - 10); // ±10 units variation
        break;
      case 'soilmoisture':
        value += (Math.random() * 0.1 - 0.05); // ±0.05 variation
        break;
      case 'nightlights':
        value += (Math.random() * 20 - 10); // ±10 units variation
        break;
    }
    
    timeSeries.push({
      date: date.toISOString().split('T')[0],
      value: parseFloat(value.toFixed(dataType === 'soilmoisture' ? 3 : 1))
    });
  }
  
  return timeSeries;
};

// Enrich building with NASA environmental data
const enrichBuildingWithNASAData = async (building, timeRange = null) => {
  try {
    // Get centroid of building for point-based queries
    const centroid = turf.centroid(building);
    const [lon, lat] = centroid.geometry.coordinates;

    // Fetch all NASA datasets in parallel
    const [populationData, tempData, airQualityData, soilMoistureData, nightlightsData] = 
      await Promise.allSettled([
        fetchPopulationDensity(lat, lon, timeRange),
        fetchSurfaceTemperature(lat, lon, timeRange),
        fetchAirQuality(lat, lon, timeRange),
        fetchSoilMoisture(lat, lon, timeRange),
        fetchNightlights(lat, lon, timeRange)
      ]);

    // Add environmental data to building properties
    building.properties.environmental_data = {
      centroid: { lat, lon },
      population_density: populationData.status === 'fulfilled' ? populationData.value.population_density : null,
      surface_temp: tempData.status === 'fulfilled' ? tempData.value : null,
      air_quality: airQualityData.status === 'fulfilled' ? airQualityData.value : null,
      soil_moisture: soilMoistureData.status === 'fulfilled' ? soilMoistureData.value : null,
      nightlights: nightlightsData.status === 'fulfilled' ? nightlightsData.value : null,
      last_updated: new Date().toISOString()
    };

    // Add any errors to properties for debugging
    const errors = [];
    if (populationData.status === 'rejected') errors.push(`Population: ${populationData.reason.message}`);
    if (tempData.status === 'rejected') errors.push(`Temperature: ${tempData.reason.message}`);
    if (airQualityData.status === 'rejected') errors.push(`Air Quality: ${airQualityData.reason.message}`);
    if (soilMoistureData.status === 'rejected') errors.push(`Soil Moisture: ${soilMoistureData.reason.message}`);
    if (nightlightsData.status === 'rejected') errors.push(`Nightlights: ${nightlightsData.reason.message}`);
    
    if (errors.length > 0) {
      building.properties.data_errors = errors;
    }

    return building;
  } catch (error) {
    console.error('Error enriching building with NASA data:', error.message);
    building.properties.environmental_data = {
      error: 'Failed to fetch environmental data'
    };
    return building;
  }
};
const LAYER_CONFIG = {
  buildings: {
    type: 'vector',
    source: 'osm',
    style: {
      'fill-color': '#8B4513',
      'fill-opacity': 0.8,
      'stroke-color': '#654321',
      'stroke-width': 1
    }
  },
  terrain: {
    type: 'raster',
    source: 'elevation',
    style: {
      hillshade: true,
      contours: true
    }
  },
  roads: {
    type: 'vector',
    source: 'osm',
    style: {
      'line-color': '#666',
      'line-width': 2
    }
  },
  boundaries: {
    type: 'vector',
    source: 'admin',
    style: {
      'line-color': '#FF0000',
      'line-width': 2,
      'line-dasharray': [5, 5]
    }
  }
};

// @desc    Get all available map layers
// @route   GET /api/map/layers
// @access  Public
const getLayers = async (req, res) => {
  try {
    const layers = Object.keys(LAYER_CONFIG).map(key => ({
      id: key,
      name: key.charAt(0).toUpperCase() + key.slice(1),
      type: LAYER_CONFIG[key].type,
      enabled: true,
      style: LAYER_CONFIG[key].style
    }));

    res.json({
      success: true,
      data: layers,
      count: layers.length
    });
  } catch (error) {
    console.error('Error getting layers:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get layers'
    });
  }
};

// @desc    Get building data with NASA environmental enrichment (GeoJSON)
// @route   GET /api/map/buildings
// @access  Public
const getBuildings = async (req, res) => {
  try {
    const { 
      bbox, 
      limit = 1000, 
      timeRange,
      includeEnvironmentalData = true 
    } = req.query;
    
    // Validate bbox parameter
    if (!bbox) {
      return res.status(400).json({
        success: false,
        message: 'bbox parameter is required (format: minLat,minLon,maxLat,maxLon)'
      });
    }

    // Parse bbox
    const bboxArray = bbox.split(',').map(Number);
    if (bboxArray.length !== 4 || bboxArray.some(isNaN)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid bbox format. Expected: minLat,minLon,maxLat,maxLon'
      });
    }

    const [minLat, minLon, maxLat, maxLon] = bboxArray;

    // Validate bbox bounds
    if (minLat >= maxLat || minLon >= maxLon) {
      return res.status(400).json({
        success: false,
        message: 'Invalid bbox: min values must be less than max values'
      });
    }

    // Parse time range if provided
    let parsedTimeRange = null;
    if (timeRange) {
      try {
        const [startDate, endDate] = timeRange.split(',');
        parsedTimeRange = { startDate, endDate };
        
        // Validate dates
        if (!startDate || !endDate || isNaN(Date.parse(startDate)) || isNaN(Date.parse(endDate))) {
          return res.status(400).json({
            success: false,
            message: 'Invalid timeRange format. Expected: startDate,endDate (YYYY-MM-DD)'
          });
        }
      } catch (error) {
        return res.status(400).json({
          success: false,
          message: 'Invalid timeRange format. Expected: startDate,endDate (YYYY-MM-DD)'
        });
      }
    }

    console.log(`Fetching buildings for bbox: [${bboxArray.join(', ')}], limit: ${limit}`);

    // Fetch building footprints from OpenStreetMap
    let buildingData;
    try {
      buildingData = await fetchBuildingFootprints(bboxArray, parseInt(limit));
    } catch (error) {
      console.error('Building footprints fetch failed:', error.message);
      return res.status(503).json({
        success: false,
        message: 'Failed to fetch building footprints from OpenStreetMap',
        error: error.message,
        fallback: 'Using mock data',
        data: {
          type: 'FeatureCollection',
          features: []
        }
      });
    }

    // Enrich buildings with NASA environmental data if requested
    if (includeEnvironmentalData === 'true' && buildingData.features.length > 0) {
      console.log(`Enriching ${buildingData.features.length} buildings with NASA environmental data...`);
      
      // Process buildings in batches to avoid overwhelming APIs
      const batchSize = 10;
      const enrichedFeatures = [];
      
      for (let i = 0; i < buildingData.features.length; i += batchSize) {
        const batch = buildingData.features.slice(i, i + batchSize);
        
        const enrichedBatch = await Promise.all(
          batch.map(building => enrichBuildingWithNASAData(building, parsedTimeRange))
        );
        
        enrichedFeatures.push(...enrichedBatch);
        
        // Small delay between batches to be respectful to APIs
        if (i + batchSize < buildingData.features.length) {
          await new Promise(resolve => setTimeout(resolve, 100));
        }
      }
      
      buildingData.features = enrichedFeatures;
    }

    // Add metadata
    const responseData = {
      ...buildingData,
      metadata: {
        bbox: bboxArray,
        limit: parseInt(limit),
        timeRange: parsedTimeRange,
        environmentalDataIncluded: includeEnvironmentalData === 'true',
        totalFeatures: buildingData.features.length,
        generatedAt: new Date().toISOString(),
        dataSources: {
          buildings: 'OpenStreetMap Overpass API',
          population: 'SEDAC GPWv4 (simulated)',
          temperature: 'MODIS LST (simulated)',
          airQuality: 'OMI Satellite (simulated)',
          soilMoisture: 'SMAP L3 (simulated)',
          nightlights: 'VIIRS DNB (simulated)'
        }
      }
    };

    res.json({
      success: true,
      data: responseData,
      count: buildingData.features.length
    });

  } catch (error) {
    console.error('Error in getBuildings:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error while fetching building data',
      error: error.message
    });
  }
};

// @desc    Get terrain data
// @route   GET /api/map/terrain
// @access  Public
const getTerrain = async (req, res) => {
  try {
    const { bbox, resolution = 30 } = req.query;
    
    // Mock terrain data - in production, this would come from DEM sources
    const terrainData = {
      type: 'raster',
      bounds: bbox ? bbox.split(',').map(Number) : [77.0, 28.5, 77.2, 28.7],
      resolution: parseInt(resolution),
      url: '/tiles/terrain/{z}/{x}/{y}.png',
      attribution: 'SRTM, USGS'
    };

    res.json({
      success: true,
      data: terrainData
    });
  } catch (error) {
    console.error('Error getting terrain:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get terrain data'
    });
  }
};

// @desc    Get road network data
// @route   GET /api/map/roads
// @access  Public
const getRoads = async (req, res) => {
  try {
    const { bbox, type = 'all' } = req.query;
    
    // Mock road data - in production, this would come from OSM
    const roadData = {
      type: 'FeatureCollection',
      features: [
        {
          type: 'Feature',
          properties: {
            id: 1,
            name: 'Ring Road',
            type: 'primary',
            lanes: 4,
            maxspeed: 60
          },
          geometry: {
            type: 'LineString',
            coordinates: [
              [77.1, 28.6],
              [77.15, 28.65],
              [77.2, 28.6]
            ]
          }
        }
      ]
    };

    res.json({
      success: true,
      data: roadData,
      count: roadData.features.length
    });
  } catch (error) {
    console.error('Error getting roads:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get road data'
    });
  }
};

// @desc    Get administrative boundaries
// @route   GET /api/map/boundaries
// @access  Public
const getBoundaries = async (req, res) => {
  try {
    const { level = 'state', country = 'IN' } = req.query;
    
    // Mock boundary data
    const boundaryData = {
      type: 'FeatureCollection',
      features: [
        {
          type: 'Feature',
          properties: {
            id: 1,
            name: 'Delhi',
            level: 'state',
            country: 'IN',
            population: 32900000
          },
          geometry: {
            type: 'Polygon',
            coordinates: [[
              [77.0, 28.5],
              [77.3, 28.5],
              [77.3, 28.8],
              [77.0, 28.8],
              [77.0, 28.5]
            ]]
          }
        }
      ]
    };

    res.json({
      success: true,
      data: boundaryData,
      count: boundaryData.features.length
    });
  } catch (error) {
    console.error('Error getting boundaries:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get boundary data'
    });
  }
};

// @desc    Search for locations
// @route   POST /api/map/search
// @access  Public
const searchLocations = async (req, res) => {
  try {
    const { query, limit = 10, bbox } = req.body;
    
    if (!query) {
      return res.status(400).json({
        success: false,
        message: 'Query parameter is required'
      });
    }
    
    // Mock search results - in production, this would use Nominatim or similar
    const searchResults = [
      {
        id: 1,
        name: 'New Delhi',
        type: 'city',
        country: 'India',
        coordinates: [77.1025, 28.7041],
        bbox: [77.0, 28.5, 77.3, 28.8],
        importance: 0.9
      },
      {
        id: 2,
        name: 'Delhi University',
        type: 'university',
        country: 'India',
        coordinates: [77.2, 28.69],
        bbox: [77.18, 28.67, 77.22, 28.71],
        importance: 0.7
      }
    ].filter(result => 
      result.name.toLowerCase().includes(query.toLowerCase())
    ).slice(0, parseInt(limit));

    res.json({
      success: true,
      data: searchResults,
      count: searchResults.length,
      query: query
    });
  } catch (error) {
    console.error('Error searching locations:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to search locations'
    });
  }
};

// @desc    Serve custom map tiles
// @route   GET /api/map/tiles/:z/:x/:y
// @access  Public
const getTile = async (req, res) => {
  try {
    const { z, x, y } = req.params;
    const { layer = 'base' } = req.query;
    
    // In production, this would generate or proxy actual tiles
    res.status(501).json({
      success: false,
      message: 'Tile serving not implemented',
      tile: { z: parseInt(z), x: parseInt(x), y: parseInt(y), layer }
    });
  } catch (error) {
    console.error('Error getting tile:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get tile'
    });
  }
};

module.exports = {
  getLayers,
  getBuildings,
  getTerrain,
  getRoads,
  getBoundaries,
  searchLocations,
  getTile
};
