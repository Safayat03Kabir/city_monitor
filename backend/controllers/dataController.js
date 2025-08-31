const fs = require('fs').promises;
const path = require('path');

// Mock data storage - in production, this would use a proper database
const DATA_DIR = path.join(__dirname, '../data');

// @desc    Get flood monitoring data
// @route   GET /api/data/floods
// @access  Public
const getFloodData = async (req, res) => {
  try {
    const { 
      startDate, 
      endDate, 
      bbox, 
      severity = 'all',
      limit = 100 
    } = req.query;

    // Mock flood data based on India flood visualization
    const floodData = {
      type: 'FeatureCollection',
      metadata: {
        source: 'MODIS/CHIRPS Satellite Data',
        lastUpdated: new Date().toISOString(),
        totalEvents: 156
      },
      features: [
        {
          type: 'Feature',
          properties: {
            id: 1,
            date: '2024-07-15',
            severity: 'high',
            waterLevel: 4.2,
            affectedArea: 1250, // km²
            population: 45000,
            description: 'Monsoon flooding in Maharashtra'
          },
          geometry: {
            type: 'Polygon',
            coordinates: [[
              [72.8, 19.0],
              [72.9, 19.0],
              [72.9, 19.1],
              [72.8, 19.1],
              [72.8, 19.0]
            ]]
          }
        },
        {
          type: 'Feature',
          properties: {
            id: 2,
            date: '2024-07-18',
            severity: 'medium',
            waterLevel: 2.8,
            affectedArea: 890,
            population: 23000,
            description: 'River overflow in West Bengal'
          },
          geometry: {
            type: 'Polygon',
            coordinates: [[
              [88.3, 22.5],
              [88.4, 22.5],
              [88.4, 22.6],
              [88.3, 22.6],
              [88.3, 22.5]
            ]]
          }
        }
      ]
    };

    // Apply filters
    let filteredFeatures = floodData.features;
    
    if (severity !== 'all') {
      filteredFeatures = filteredFeatures.filter(f => f.properties.severity === severity);
    }
    
    if (startDate) {
      filteredFeatures = filteredFeatures.filter(f => 
        new Date(f.properties.date) >= new Date(startDate)
      );
    }
    
    if (endDate) {
      filteredFeatures = filteredFeatures.filter(f => 
        new Date(f.properties.date) <= new Date(endDate)
      );
    }

    floodData.features = filteredFeatures.slice(0, parseInt(limit));

    res.json({
      success: true,
      data: floodData,
      count: floodData.features.length
    });
  } catch (error) {
    console.error('Error getting flood data:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get flood data'
    });
  }
};

// @desc    Get specific flood event data
// @route   GET /api/data/floods/:id
// @access  Public
const getFloodById = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Mock detailed flood event data
    const floodEvent = {
      id: parseInt(id),
      date: '2024-07-15',
      severity: 'high',
      waterLevel: 4.2,
      affectedArea: 1250,
      population: 45000,
      description: 'Monsoon flooding in Maharashtra',
      timeline: [
        { time: '2024-07-15T06:00:00Z', event: 'Heavy rainfall started' },
        { time: '2024-07-15T12:00:00Z', event: 'River levels rising' },
        { time: '2024-07-15T18:00:00Z', event: 'Flood warning issued' },
        { time: '2024-07-16T00:00:00Z', event: 'Peak flood level reached' }
      ],
      sensors: [
        { id: 'WL001', type: 'water_level', value: 4.2, unit: 'm' },
        { id: 'RF001', type: 'rainfall', value: 125, unit: 'mm/day' },
        { id: 'FL001', type: 'flow_rate', value: 850, unit: 'm³/s' }
      ]
    };

    res.json({
      success: true,
      data: floodEvent
    });
  } catch (error) {
    console.error('Error getting flood by ID:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get flood event'
    });
  }
};

// @desc    Get tsunami monitoring data
// @route   GET /api/data/tsunamis
// @access  Public
const getTsunamiData = async (req, res) => {
  try {
    const { region = 'pacific', limit = 50 } = req.query;

    // Mock tsunami data based on Japan tsunami visualization
    const tsunamiData = {
      type: 'FeatureCollection',
      metadata: {
        source: 'NOAA/JMA Tsunami Warning Centers',
        lastUpdated: new Date().toISOString(),
        totalEvents: 23
      },
      features: [
        {
          type: 'Feature',
          properties: {
            id: 1,
            date: '2024-03-15',
            magnitude: 7.2,
            depth: 32,
            origin: 'Tectonic',
            waveHeight: 8.5,
            travelTime: 120, // minutes
            warningLevel: 'major',
            affectedCoastline: 450 // km
          },
          geometry: {
            type: 'Point',
            coordinates: [142.5, 38.2] // Epicenter
          }
        },
        {
          type: 'Feature',
          properties: {
            id: 2,
            date: '2024-01-08',
            magnitude: 6.8,
            depth: 15,
            origin: 'Submarine landslide',
            waveHeight: 3.2,
            travelTime: 45,
            warningLevel: 'minor',
            affectedCoastline: 120
          },
          geometry: {
            type: 'Point',
            coordinates: [139.8, 35.7]
          }
        }
      ]
    };

    res.json({
      success: true,
      data: tsunamiData,
      count: tsunamiData.features.length
    });
  } catch (error) {
    console.error('Error getting tsunami data:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get tsunami data'
    });
  }
};

// @desc    Get specific tsunami event data
// @route   GET /api/data/tsunamis/:id
// @access  Public
const getTsunamiById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const tsunamiEvent = {
      id: parseInt(id),
      date: '2024-03-15',
      magnitude: 7.2,
      depth: 32,
      origin: 'Tectonic',
      waveHeight: 8.5,
      travelTime: 120,
      warningLevel: 'major',
      affectedCoastline: 450,
      evacuationZones: [
        { zone: 'A', radius: 2, population: 15000, evacuated: true },
        { zone: 'B', radius: 5, population: 45000, evacuated: true },
        { zone: 'C', radius: 10, population: 120000, evacuated: false }
      ],
      waveProgression: [
        { time: 0, distance: 0, height: 8.5 },
        { time: 30, distance: 50, height: 6.2 },
        { time: 60, distance: 120, height: 4.8 },
        { time: 120, distance: 300, height: 2.1 }
      ]
    };

    res.json({
      success: true,
      data: tsunamiEvent
    });
  } catch (error) {
    console.error('Error getting tsunami by ID:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get tsunami event'
    });
  }
};

// @desc    Get heat signature data
// @route   GET /api/data/heat
// @access  Public
const getHeatData = async (req, res) => {
  try {
    const { 
      region = 'global',
      startDate,
      endDate,
      threshold = 35,
      limit = 100 
    } = req.query;

    // Mock heat data based on global heat visualization
    const heatData = {
      type: 'FeatureCollection',
      metadata: {
        source: 'MODIS LST/ERA5 Climate Data',
        lastUpdated: new Date().toISOString(),
        units: 'Celsius',
        resolution: '1km'
      },
      features: [
        {
          type: 'Feature',
          properties: {
            id: 1,
            date: '2024-06-20',
            maxTemp: 47.8,
            minTemp: 31.2,
            avgTemp: 39.5,
            heatWaveIndex: 8.2,
            urbanHeatIsland: 4.3,
            region: 'North India'
          },
          geometry: {
            type: 'Polygon',
            coordinates: [[
              [76.0, 28.0],
              [78.0, 28.0],
              [78.0, 30.0],
              [76.0, 30.0],
              [76.0, 28.0]
            ]]
          }
        },
        {
          type: 'Feature',
          properties: {
            id: 2,
            date: '2024-07-05',
            maxTemp: 52.1,
            minTemp: 35.8,
            avgTemp: 44.0,
            heatWaveIndex: 9.1,
            urbanHeatIsland: 5.7,
            region: 'Middle East'
          },
          geometry: {
            type: 'Polygon',
            coordinates: [[
              [45.0, 25.0],
              [50.0, 25.0],
              [50.0, 30.0],
              [45.0, 30.0],
              [45.0, 25.0]
            ]]
          }
        }
      ]
    };

    res.json({
      success: true,
      data: heatData,
      count: heatData.features.length
    });
  } catch (error) {
    console.error('Error getting heat data:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get heat data'
    });
  }
};

// @desc    Get global heat signature data
// @route   GET /api/data/heat/global
// @access  Public
const getGlobalHeatData = async (req, res) => {
  try {
    const { month = new Date().getMonth() + 1, year = new Date().getFullYear() } = req.query;

    const globalHeatData = {
      metadata: {
        month: parseInt(month),
        year: parseInt(year),
        source: 'MODIS Terra/Aqua LST',
        resolution: '1km',
        processing: 'Monthly composites with cloud masking'
      },
      statistics: {
        globalAverage: 15.2,
        hottestRegion: { name: 'Sahara Desert', temp: 54.3 },
        coldestRegion: { name: 'Antarctica', temp: -67.8 },
        urbanHeatIslands: 1247,
        heatWaveEvents: 89
      },
      trends: {
        temperatureAnomaly: +1.8,
        comparedTo: '1981-2010 average',
        ranking: '3rd warmest on record'
      }
    };

    res.json({
      success: true,
      data: globalHeatData
    });
  } catch (error) {
    console.error('Error getting global heat data:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get global heat data'
    });
  }
};

// @desc    Get weather monitoring data
// @route   GET /api/data/weather
// @access  Public
const getWeatherData = async (req, res) => {
  try {
    const { type = 'current', limit = 50 } = req.query;

    const weatherData = {
      current: {
        temperature: 28.5,
        humidity: 78,
        pressure: 1013.2,
        windSpeed: 12.5,
        windDirection: 'SW',
        visibility: 8.2,
        conditions: 'Partly Cloudy'
      },
      forecast: [
        { date: '2024-07-21', high: 32, low: 24, conditions: 'Sunny' },
        { date: '2024-07-22', high: 35, low: 26, conditions: 'Hot' },
        { date: '2024-07-23', high: 30, low: 22, conditions: 'Thunderstorms' }
      ]
    };

    res.json({
      success: true,
      data: weatherData
    });
  } catch (error) {
    console.error('Error getting weather data:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get weather data'
    });
  }
};

// @desc    Get weather data for specific location
// @route   GET /api/data/weather/:location
// @access  Public
const getWeatherByLocation = async (req, res) => {
  try {
    const { location } = req.params;
    
    // Mock location-specific weather
    const locationWeather = {
      location: location,
      coordinates: [77.1025, 28.7041],
      current: {
        temperature: 31.2,
        humidity: 65,
        pressure: 1010.8,
        windSpeed: 8.3,
        conditions: 'Clear'
      },
      alerts: []
    };

    res.json({
      success: true,
      data: locationWeather
    });
  } catch (error) {
    console.error('Error getting weather by location:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get weather for location'
    });
  }
};

// @desc    Get sensor network data
// @route   GET /api/data/sensors
// @access  Public
const getSensorData = async (req, res) => {
  try {
    const { type = 'all', status = 'active' } = req.query;

    const sensorData = {
      network: {
        totalSensors: 1247,
        activeSensors: 1189,
        lastUpdate: new Date().toISOString()
      },
      sensors: [
        {
          id: 'WL001',
          type: 'water_level',
          location: [77.2, 28.6],
          status: 'active',
          value: 3.2,
          unit: 'm',
          lastReading: new Date().toISOString()
        },
        {
          id: 'TS001',
          type: 'temperature',
          location: [77.15, 28.65],
          status: 'active',
          value: 32.1,
          unit: '°C',
          lastReading: new Date().toISOString()
        }
      ]
    };

    res.json({
      success: true,
      data: sensorData
    });
  } catch (error) {
    console.error('Error getting sensor data:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get sensor data'
    });
  }
};

// @desc    Upload new data file
// @route   POST /api/data/upload
// @access  Public
const uploadData = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded'
      });
    }

    // Process uploaded file (mock implementation)
    const uploadResult = {
      filename: req.file.filename,
      originalName: req.file.originalname,
      size: req.file.size,
      uploadedAt: new Date().toISOString(),
      processed: false,
      format: path.extname(req.file.originalname).toLowerCase()
    };

    res.json({
      success: true,
      message: 'File uploaded successfully',
      data: uploadResult
    });
  } catch (error) {
    console.error('Error uploading data:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to upload data'
    });
  }
};

// @desc    Get data statistics
// @route   GET /api/data/stats
// @access  Public
const getDataStats = async (req, res) => {
  try {
    const stats = {
      overview: {
        totalFloodEvents: 156,
        totalTsunamiEvents: 23,
        activeSensors: 1189,
        dataPoints: 2547891
      },
      recent: {
        floodsLastWeek: 12,
        tsunamiAlertsLastMonth: 3,
        heatWavesActive: 8,
        sensorsOffline: 58
      },
      coverage: {
        countries: 45,
        regions: 238,
        coastalAreas: 89,
        urbanAreas: 342
      }
    };

    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('Error getting data stats:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get data statistics'
    });
  }
};

module.exports = {
  getFloodData,
  getFloodById,
  getTsunamiData,
  getTsunamiById,
  getHeatData,
  getGlobalHeatData,
  getWeatherData,
  getWeatherByLocation,
  getSensorData,
  uploadData,
  getDataStats
};
