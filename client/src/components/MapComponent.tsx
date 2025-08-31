import React, { useEffect, useRef, useState, useCallback } from 'react';
import { MapContainer, TileLayer, GeoJSON, Marker, Popup, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import axios from 'axios';
import { Box, CircularProgress, Typography, Alert, Tooltip, IconButton } from '@mui/material';
import { Info as InfoIcon, Refresh as RefreshIcon } from '@mui/icons-material';
import 'leaflet/dist/leaflet.css';

// Fix for default markers in react-leaflet
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: require('leaflet/dist/images/marker-icon-2x.png'),
  iconUrl: require('leaflet/dist/images/marker-icon.png'),
  shadowUrl: require('leaflet/dist/images/marker-shadow.png'),
});

interface MapComponentProps {
  layers: {
    buildings: boolean;
    terrain: boolean;
    roads: boolean;
    boundaries: boolean;
    floods: boolean;
    tsunamis: boolean;
    heat: boolean;
  };
}

interface LayerData {
  buildings?: any;
  roads?: any;
  boundaries?: any;
  floods?: any;
  tsunamis?: any;
  heat?: any;
}

// Map bounds change handler component
const MapBoundsHandler: React.FC<{ onBoundsChange: (bounds: L.LatLngBounds) => void }> = ({ onBoundsChange }) => {
  const map = useMapEvents({
    moveend: () => {
      onBoundsChange(map.getBounds());
    },
    zoomend: () => {
      onBoundsChange(map.getBounds());
    }
  });

  return null;
};

const MapComponent: React.FC<MapComponentProps> = ({ layers }) => {
  const [layerData, setLayerData] = useState<LayerData>({});
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [currentBounds, setCurrentBounds] = useState<L.LatLngBounds | null>(null);
  const [mapCenter, setMapCenter] = useState<[number, number]>([20.5937, 78.9629]); // Default: India
  const [zoom, setZoom] = useState<number>(5);
  
  // Detect user's location and set as initial center
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setMapCenter([latitude, longitude]);
          setZoom(10);
        },
        (geoError) => {
          console.log('Geolocation error:', geoError);
          // Keep default center if geolocation fails
        }
      );
    }
  }, []);

  // Convert bounds to bbox string for API calls
  const boundsToBox = useCallback((bounds: L.LatLngBounds): string => {
    const sw = bounds.getSouthWest();
    const ne = bounds.getNorthEast();
    return `${sw.lat},${sw.lng},${ne.lat},${ne.lng}`;
  }, []);

  // Fetch data for a specific layer
  const fetchLayerData = useCallback(async (layerType: string, bounds: L.LatLngBounds) => {
    const bbox = boundsToBox(bounds);
    
    try {
      let url = '';
      let params: any = { bbox, limit: 500 };
      
      switch (layerType) {
        case 'buildings':
          url = 'http://localhost:5000/api/map/buildings';
          params.includeEnvironmentalData = true;
          break;
        case 'roads':
          url = 'http://localhost:5000/api/map/roads';
          break;
        case 'boundaries':
          url = 'http://localhost:5000/api/map/boundaries';
          break;
        case 'floods':
          url = 'http://localhost:5000/api/data/floods';
          break;
        case 'tsunamis':
          url = 'http://localhost:5000/api/data/tsunamis';
          break;
        case 'heat':
          url = 'http://localhost:5000/api/data/heat';
          break;
        default:
          return null;
      }

      const response = await axios.get(url, { params });
      return response.data.data;
    } catch (fetchError: any) {
      console.error(`Error fetching ${layerType} data:`, fetchError);
      throw fetchError;
    }
  }, [boundsToBox]);

  // Handle map bounds change
  const handleBoundsChange = useCallback(async (bounds: L.LatLngBounds) => {
    setCurrentBounds(bounds);
    
    if (!bounds) return;

    const activeLayerTypes = Object.entries(layers)
      .filter(([_, isActive]) => isActive)
      .map(([layerType, _]) => layerType);

    if (activeLayerTypes.length === 0) return;

    setLoading(true);
    setError(null);

    try {
      const layerPromises = activeLayerTypes.map(async (layerType) => {
        try {
          const data = await fetchLayerData(layerType, bounds);
          return { layerType, data };
        } catch (err: any) {
          console.error(`Failed to fetch ${layerType}:`, err);
          return { layerType, data: null, error: err };
        }
      });

      const results = await Promise.all(layerPromises);
      
      const newLayerData: LayerData = {};
      const errors: string[] = [];

      results.forEach(({ layerType, data, error }) => {
        if (data) {
          newLayerData[layerType as keyof LayerData] = data;
        } else if (error) {
          errors.push(`${layerType}: ${error.message || 'Failed to load'}`);
        }
      });

      setLayerData(newLayerData);
      
      if (errors.length > 0) {
        setError(`Some layers failed to load: ${errors.join(', ')}`);
      }
    } catch (handleError: any) {
      console.error('Error fetching layer data:', handleError);
      setError('Failed to load map data');
    } finally {
      setLoading(false);
    }
  }, [layers, fetchLayerData]);

  // Refresh current view
  const refreshData = useCallback(() => {
    if (currentBounds) {
      handleBoundsChange(currentBounds);
    }
  }, [currentBounds, handleBoundsChange]);

  // Custom styles for different layer types
  const getLayerStyle = (layerType: string, feature?: any) => {
    switch (layerType) {
      case 'buildings':
        const envData = feature?.properties?.environmental_data;
        let fillColor = '#8B4513';
        
        // Color buildings based on environmental data if available
        if (envData?.surface_temp?.mean) {
          //const temp = envData.surface_temp.mean;
        //   if (temp > 35) fillColor = '#FF4444'; // Hot - red
        //   else if (temp > 25) fillColor = '#FFA500'; // Warm - orange
        //   else fillColor = '#4444FF'; // Cool - blue
        
        const temp = envData.surface_temp.mean;

        if (temp >= 40) fillColor = '#8B0000'; // Extreme Hot - dark red
        else if (temp >= 35) fillColor = '#FF4444'; // Very Hot - red
        else if (temp >= 30) fillColor = '#FF7F50'; // Hot - coral
        else if (temp >= 25) fillColor = '#FFA500'; // Warm - orange
        else if (temp >= 20) fillColor = '#FFD700'; // Mild Warm - gold
        else if (temp >= 15) fillColor = '#ADFF2F'; // Mild - greenyellow
        else if (temp >= 10) fillColor = '#7FFF00'; // Cool - chartreuse
        else if (temp >= 5) fillColor = '#00CED1'; // Cold - dark turquoise
        else if (temp >= 0) fillColor = '#1E90FF'; // Very Cold - dodger blue
        else fillColor = '#000080'; // Freezing - navy
        }
        
        return {
          fillColor,
          weight: 1,
          opacity: 1,
          color: '#654321',
          fillOpacity: 0.7
        };
      case 'roads':
        return {
          color: '#666',
          weight: 2,
          opacity: 0.8
        };
      case 'boundaries':
        return {
          color: '#FF0000',
          weight: 2,
          opacity: 0.8,
          fillOpacity: 0,
          dashArray: '5, 5'
        };
      case 'floods':
        return {
          fillColor: '#0080FF',
          weight: 1,
          opacity: 1,
          color: '#0066CC',
          fillOpacity: 0.6
        };
      case 'tsunamis':
        return {
          fillColor: '#00FFFF',
          weight: 2,
          opacity: 1,
          color: '#0099CC',
          fillOpacity: 0.7
        };
      case 'heat':
        return {
          fillColor: '#FF4444',
          weight: 1,
          opacity: 1,
          color: '#CC0000',
          fillOpacity: 0.6
        };
      default:
        return {
          fillColor: '#666',
          weight: 1,
          opacity: 1,
          color: '#333',
          fillOpacity: 0.5
        };
    }
  };

  // Generate popup content for features
  const getPopupContent = (layerType: string, feature: any) => {
    const props = feature.properties;
    let content = `<div><strong>${layerType.charAt(0).toUpperCase() + layerType.slice(1)}</strong><br/>`;
    
    // Basic properties
    if (props.name) content += `<strong>Name:</strong> ${props.name}<br/>`;
    if (props.type) content += `<strong>Type:</strong> ${props.type}<br/>`;
    if (props.height) content += `<strong>Height:</strong> ${props.height}m<br/>`;
    
    // Environmental data for buildings
    if (layerType === 'buildings' && props.environmental_data) {
      const env = props.environmental_data;
      content += `<br/><strong>Environmental Data:</strong><br/>`;
      
      if (env.population_density) {
        content += `<strong>Population Density:</strong> ${env.population_density.toLocaleString()}/km²<br/>`;
      }
      
      if (env.surface_temp?.mean) {
        content += `<strong>Surface Temperature:</strong> ${env.surface_temp.mean}°C<br/>`;
      }
      
      if (env.air_quality?.NO2?.value) {
        content += `<strong>NO₂:</strong> ${env.air_quality.NO2.value} ${env.air_quality.NO2.unit}<br/>`;
      }
      
      if (env.soil_moisture?.mean) {
        content += `<strong>Soil Moisture:</strong> ${env.soil_moisture.mean} ${env.soil_moisture.unit}<br/>`;
      }
      
      if (env.nightlights?.mean) {
        content += `<strong>Nighttime Lights:</strong> ${env.nightlights.mean} ${env.nightlights.unit}<br/>`;
      }
      
      if (env.last_updated) {
        content += `<br/><small>Updated: ${new Date(env.last_updated).toLocaleString()}</small>`;
      }
    }
    
    content += `</div>`;
    return content;
  };

  return (
    <Box sx={{ position: 'relative', height: '100%', width: '100%' }}>
      {/* Loading indicator */}
      {loading && (
        <Box
          sx={{
            position: 'absolute',
            top: 10,
            right: 10,
            zIndex: 1000,
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            backgroundColor: 'rgba(255, 255, 255, 0.9)',
            padding: 1,
            borderRadius: 1
          }}
        >
          <CircularProgress size={20} />
          <Typography variant="body2">Loading map data...</Typography>
        </Box>
      )}

      {/* Error message */}
      {error && (
        <Box
          sx={{
            position: 'absolute',
            top: 10,
            left: 10,
            right: 10,
            zIndex: 1000
          }}
        >
          <Alert severity="warning" onClose={() => setError(null)}>
            {error}
          </Alert>
        </Box>
      )}

      {/* Refresh button */}
      <Box
        sx={{
          position: 'absolute',
          bottom: 10,
          right: 10,
          zIndex: 1000
        }}
      >
        <Tooltip title="Refresh map data">
          <IconButton
            onClick={refreshData}
            sx={{ 
              backgroundColor: 'rgba(255, 255, 255, 0.9)',
              '&:hover': { backgroundColor: 'rgba(255, 255, 255, 1)' }
            }}
          >
            <RefreshIcon />
          </IconButton>
        </Tooltip>
      </Box>

      <MapContainer
        center={mapCenter}
        zoom={zoom}
        style={{ height: '100%', width: '100%' }}
        maxZoom={18}
        minZoom={2}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        {/* Map bounds handler */}
        <MapBoundsHandler onBoundsChange={handleBoundsChange} />

        {/* Render GeoJSON layers */}
        {Object.entries(layerData).map(([layerType, data]) => {
          if (!data || !layers[layerType as keyof typeof layers]) return null;
          
          return (
            <GeoJSON
              key={`${layerType}-${JSON.stringify(data)}`}
              data={data}
              style={(feature) => getLayerStyle(layerType, feature)}
              onEachFeature={(feature, layer) => {
                const popupContent = getPopupContent(layerType, feature);
                layer.bindPopup(popupContent);
                
                // Add hover effects
                layer.on({
                  mouseover: (e) => {
                    const target = e.target;
                    target.setStyle({
                      weight: 3,
                      opacity: 1,
                      fillOpacity: 0.8
                    });
                  },
                  mouseout: (e) => {
                    const target = e.target;
                    target.setStyle(getLayerStyle(layerType, feature));
                  }
                });
              }}
            />
          );
        })}
      </MapContainer>
    </Box>
  );
};

export default MapComponent;
