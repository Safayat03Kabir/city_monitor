const express = require('express');
const router = express.Router();
const mapController = require('../controllers/mapController');

// @route   GET /api/map/layers
// @desc    Get all available map layers
// @access  Public
router.get('/layers', mapController.getLayers);

// @route   GET /api/map/buildings
// @desc    Get building data (GeoJSON)
// @access  Public
router.get('/buildings', mapController.getBuildings);

// @route   GET /api/map/terrain
// @desc    Get terrain data
// @access  Public
router.get('/terrain', mapController.getTerrain);

// @route   GET /api/map/roads
// @desc    Get road network data
// @access  Public
router.get('/roads', mapController.getRoads);

// @route   GET /api/map/boundaries
// @desc    Get administrative boundaries
// @access  Public
router.get('/boundaries', mapController.getBoundaries);

// @route   POST /api/map/search
// @desc    Search for locations
// @access  Public
router.post('/search', mapController.searchLocations);

// @route   GET /api/map/tiles/:z/:x/:y
// @desc    Serve custom map tiles
// @access  Public
router.get('/tiles/:z/:x/:y', mapController.getTile);

module.exports = router;
