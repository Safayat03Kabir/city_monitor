import React from 'react';
import {
  Paper,
  Typography,
  FormControlLabel,
  Switch,
  Box,
  Divider,
  Chip
} from '@mui/material';
import {
  Domain as BuildingIcon,
  Terrain as TerrainIcon,
  AddRoad as RoadIcon,
  Map as BoundaryIcon,
  WaterDrop as FloodIcon,
  Tsunami as TsunamiIcon,
  LocalFireDepartment as HeatIcon
} from '@mui/icons-material';

interface LayerControlsProps {
  layers: {
    buildings: boolean;
    terrain: boolean;
    roads: boolean;
    boundaries: boolean;
    floods: boolean;
    tsunamis: boolean;
    heat: boolean;
  };
  onToggleLayer: (layerName: keyof LayerControlsProps['layers']) => void;
}

const LayerControls: React.FC<LayerControlsProps> = ({ layers, onToggleLayer }) => {
  const layerConfig = [
    {
      key: 'buildings' as const,
      label: 'Buildings',
      icon: <BuildingIcon />,
      color: '#8B4513',
      category: 'Base Layers'
    },
    {
      key: 'terrain' as const,
      label: 'Terrain',
      icon: <TerrainIcon />,
      color: '#8FBC8F',
      category: 'Base Layers'
    },
    {
      key: 'roads' as const,
      label: 'Roads',
      icon: <RoadIcon />,
      color: '#666666',
      category: 'Base Layers'
    },
    {
      key: 'boundaries' as const,
      label: 'Boundaries',
      icon: <BoundaryIcon />,
      color: '#FF0000',
      category: 'Base Layers'
    },
    {
      key: 'floods' as const,
      label: 'Flood Data',
      icon: <FloodIcon />,
      color: '#0000FF',
      category: 'Disaster Layers'
    },
    {
      key: 'tsunamis' as const,
      label: 'Tsunami Data',
      icon: <TsunamiIcon />,
      color: '#00BFFF',
      category: 'Disaster Layers'
    },
    {
      key: 'heat' as const,
      label: 'Heat Signatures',
      icon: <HeatIcon />,
      color: '#FF4500',
      category: 'Disaster Layers'
    }
  ];

  const groupedLayers = layerConfig.reduce((acc, layer) => {
    if (!acc[layer.category]) {
      acc[layer.category] = [];
    }
    acc[layer.category].push(layer);
    return acc;
  }, {} as Record<string, typeof layerConfig>);

  const getActiveLayerCount = (category: string) => {
    return groupedLayers[category]?.filter(layer => layers[layer.key]).length || 0;
  };

  const renderLayerControl = (layer: typeof layerConfig[0]) => (
    <Box
      key={layer.key}
      sx={{
        display: 'flex',
        alignItems: 'center',
        mb: 1,
        p: 1,
        borderRadius: 1,
        backgroundColor: layers[layer.key] ? 'rgba(0, 0, 0, 0.04)' : 'transparent',
        border: layers[layer.key] ? `1px solid ${layer.color}` : '1px solid transparent',
        transition: 'all 0.2s ease'
      }}
    >
      <Box sx={{ color: layer.color, mr: 1 }}>
        {layer.icon}
      </Box>
      <FormControlLabel
        control={
          <Switch
            checked={layers[layer.key]}
            onChange={() => onToggleLayer(layer.key)}
            color="primary"
            size="small"
          />
        }
        label={layer.label}
        sx={{ flexGrow: 1, margin: 0 }}
      />
    </Box>
  );

  return (
    <Paper sx={{ p: 2, height: 'fit-content' }}>
      <Typography variant="h6" gutterBottom>
        Layer Controls
      </Typography>
      
      {Object.entries(groupedLayers).map(([category, categoryLayers]) => (
        <Box key={category} sx={{ mb: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
            <Typography variant="subtitle2" sx={{ flexGrow: 1 }}>
              {category}
            </Typography>
            <Chip
              label={`${getActiveLayerCount(category)}/${categoryLayers.length}`}
              size="small"
              variant="outlined"
              color={getActiveLayerCount(category) > 0 ? 'primary' : 'default'}
            />
          </Box>
          
          {categoryLayers.map(renderLayerControl)}
          
          {category !== 'Disaster Layers' && <Divider sx={{ mt: 1, mb: 2 }} />}
        </Box>
      ))}

      <Box sx={{ mt: 2, p: 1, backgroundColor: 'rgba(0, 0, 0, 0.02)', borderRadius: 1 }}>
        <Typography variant="caption" color="text.secondary">
          Toggle layers to show/hide different data sets on the map. 
          Disaster layers show real-time monitoring data.
        </Typography>
      </Box>
    </Paper>
  );
};

export default LayerControls;
