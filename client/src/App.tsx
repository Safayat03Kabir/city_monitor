import React, { useState, useEffect } from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  Container,
  Paper,
  Box,
  IconButton,
  Drawer,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Chip,
  Card,
  CardContent
} from '@mui/material';
import {
  Menu as MenuIcon,
  Map as MapIcon,
  Assessment as AssessmentIcon,
  Warning as WarningIcon,
  WaterDrop as FloodIcon,
  Tsunami as TsunamiIcon,
  LocalFireDepartment as HeatIcon
} from '@mui/icons-material';
import MapComponent from './components/MapComponent';
import DataDashboard from './components/DataDashboard';
import LayerControls from './components/LayerControls';
import AlertPanel from './components/AlertPanel';
import './App.css';

interface AppState {
  drawerOpen: boolean;
  activeView: 'map' | 'dashboard' | 'alerts';
  layers: {
    buildings: boolean;
    terrain: boolean;
    roads: boolean;
    boundaries: boolean;
    floods: boolean;
    tsunamis: boolean;
    heat: boolean;
  };
  alerts: any[];
}

const App: React.FC = () => {
  const [state, setState] = useState<AppState>({
    drawerOpen: false,
    activeView: 'map',
    layers: {
      buildings: true,
      terrain: false,
      roads: true,
      boundaries: false,
      floods: true,
      tsunamis: false,
      heat: false
    },
    alerts: []
  });

  // Fetch alerts on component mount
  useEffect(() => {
    fetchAlerts();
  }, []);

  const fetchAlerts = async () => {

      // This would fetch from your backend API
      
  };

  const toggleDrawer = () => {
    setState(prev => ({ ...prev, drawerOpen: !prev.drawerOpen }));
  };

  const setActiveView = (view: 'map' | 'dashboard' | 'alerts') => {
    setState(prev => ({ ...prev, activeView: view, drawerOpen: false }));
  };

  const toggleLayer = (layerName: keyof AppState['layers']) => {
    setState(prev => ({
      ...prev,
      layers: {
        ...prev.layers,
        [layerName]: !prev.layers[layerName]
      }
    }));
  };

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'flood': return <FloodIcon />;
      case 'tsunami': return <TsunamiIcon />;
      case 'heat': return <HeatIcon />;
      default: return <WarningIcon />;
    }
  };

  const getAlertColor = (severity: string) => {
    switch (severity) {
      case 'high': return 'error';
      case 'medium': return 'warning';
      case 'low': return 'info';
      default: return 'default';
    }
  };

  const renderContent = () => {
    switch (state.activeView) {
      case 'map':
        return (
          <Box sx={{ display: 'flex', height: 'calc(100vh - 64px)', gap: 2, p: 2 }}>
            <Box sx={{ flex: '1 1 75%', height: '100%' }}>
              <Paper sx={{ height: '100%', position: 'relative' }}>
                <MapComponent layers={state.layers} />
              </Paper>
            </Box>
            <Box sx={{ flex: '1 1 25%', height: '100%', overflow: 'auto' }}>
              <LayerControls
                layers={state.layers}
                onToggleLayer={toggleLayer}
              />
              <Box sx={{ mt: 2 }}>
                <AlertPanel alerts={state.alerts} />
              </Box>
            </Box>
          </Box>
        );
      case 'dashboard':
        return <DataDashboard />;
      case 'alerts':
        return (
          <Container maxWidth="lg" sx={{ py: 2 }}>
            <Typography variant="h4" gutterBottom>
              Active Alerts
            </Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
              {state.alerts.map((alert) => (
                <Box sx={{ flex: '1 1 calc(50% - 8px)', minWidth: '300px' }} key={alert.id}>
                  <Card>
                    <CardContent>
                      <Box display="flex" alignItems="center" mb={1}>
                        {getAlertIcon(alert.type)}
                        <Typography variant="h6" sx={{ ml: 1 }}>
                          {alert.type.charAt(0).toUpperCase() + alert.type.slice(1)} Alert
                        </Typography>
                        <Chip
                          label={alert.severity}
                          color={getAlertColor(alert.severity) as any}
                          size="small"
                          sx={{ ml: 'auto' }}
                        />
                      </Box>
                      <Typography variant="body1" color="text.secondary">
                        {alert.message}
                      </Typography>
                      <Typography variant="caption" display="block" sx={{ mt: 1 }}>
                        {new Date(alert.timestamp).toLocaleString()}
                      </Typography>
                    </CardContent>
                  </Card>
                </Box>
              ))}
            </Box>
          </Container>
        );
      default:
        return null;
    }
  };

  return (
    <Box sx={{ flexGrow: 1 }}>
      <AppBar position="static">
        <Toolbar>
          <IconButton
            edge="start"
            color="inherit"
            aria-label="menu"
            onClick={toggleDrawer}
            sx={{ mr: 2 }}
          >
            <MenuIcon />
          </IconButton>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            Disaster Monitoring & Mapping System
          </Typography>
          <Box display="flex" alignItems="center">
            {state.alerts.length > 0 && (
              <Chip
                icon={<WarningIcon />}
                label={`${state.alerts.length} Active Alerts`}
                color="error"
                variant="outlined"
                sx={{ color: 'white', borderColor: 'white' }}
              />
            )}
          </Box>
        </Toolbar>
      </AppBar>

      <Drawer
        anchor="left"
        open={state.drawerOpen}
        onClose={toggleDrawer}
      >
        <Box sx={{ width: 250 }}>
          <List>
            <ListItem component="button" onClick={() => setActiveView('map')} sx={{ cursor: 'pointer' }}>
              <ListItemIcon><MapIcon /></ListItemIcon>
              <ListItemText primary="Map View" />
            </ListItem>
            <ListItem component="button" onClick={() => setActiveView('dashboard')} sx={{ cursor: 'pointer' }}>
              <ListItemIcon><AssessmentIcon /></ListItemIcon>
              <ListItemText primary="Dashboard" />
            </ListItem>
            <ListItem component="button" onClick={() => setActiveView('alerts')} sx={{ cursor: 'pointer' }}>
              <ListItemIcon><WarningIcon /></ListItemIcon>
              <ListItemText primary="Alerts" />
            </ListItem>
          </List>
        </Box>
      </Drawer>

      {renderContent()}
    </Box>
  );
};

export default App;
