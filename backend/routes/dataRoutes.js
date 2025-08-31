const express = require('express');
const router = express.Router();
const dataController = require('../controllers/dataController');

// @route   GET /api/data/floods
// @desc    Get flood monitoring data
// @access  Public
router.get('/floods', dataController.getFloodData);

// @route   GET /api/data/floods/:id
// @desc    Get specific flood event data
// @access  Public
router.get('/floods/:id', dataController.getFloodById);

// @route   GET /api/data/tsunamis
// @desc    Get tsunami monitoring data
// @access  Public
router.get('/tsunamis', dataController.getTsunamiData);

// @route   GET /api/data/tsunamis/:id
// @desc    Get specific tsunami event data
// @access  Public
router.get('/tsunamis/:id', dataController.getTsunamiById);

// @route   GET /api/data/heat
// @desc    Get heat signature data
// @access  Public
router.get('/heat', dataController.getHeatData);

// @route   GET /api/data/heat/global
// @desc    Get global heat signature data
// @access  Public
router.get('/heat/global', dataController.getGlobalHeatData);

// @route   GET /api/data/weather
// @desc    Get weather monitoring data
// @access  Public
router.get('/weather', dataController.getWeatherData);

// @route   GET /api/data/weather/:location
// @desc    Get weather data for specific location
// @access  Public
router.get('/weather/:location', dataController.getWeatherByLocation);

// @route   GET /api/data/sensors
// @desc    Get sensor network data
// @access  Public
router.get('/sensors', dataController.getSensorData);

// @route   POST /api/data/upload
// @desc    Upload new data file
// @access  Public
router.post('/upload', dataController.uploadData);

// @route   GET /api/data/stats
// @desc    Get data statistics
// @access  Public
router.get('/stats', dataController.getDataStats);

module.exports = router;
