import React, { useState } from 'react';
import {
  Paper,
  Typography,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  ListItemButton,
  Chip,
  Box,
  IconButton,
  Collapse,
  Divider,
  Badge
} from '@mui/material';
import {
  Warning as WarningIcon,
  WaterDrop as FloodIcon,
  Tsunami as TsunamiIcon,
  LocalFireDepartment as HeatIcon,
  ExpandMore as ExpandMoreIcon,
  ExpandLess as ExpandLessIcon,
  Refresh as RefreshIcon,
  NotificationsActive as ActiveIcon
} from '@mui/icons-material';

interface Alert {
  id: number;
  type: 'flood' | 'tsunami' | 'heat' | 'general';
  severity: 'high' | 'medium' | 'low';
  message: string;
  timestamp: string;
  location: [number, number];
  details?: {
    affectedArea?: number;
    population?: number;
    estimatedDamage?: string;
    evacuationStatus?: string;
  };
}

interface AlertPanelProps {
  alerts: Alert[];
  onRefresh?: () => void;
  onAlertClick?: (alert: Alert) => void;
}

const AlertPanel: React.FC<AlertPanelProps> = ({ 
  alerts, 
  onRefresh,
  onAlertClick 
}) => {
  const [expanded, setExpanded] = useState<number | null>(null);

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

  const getSeverityLabel = (severity: string) => {
    switch (severity) {
      case 'high': return 'Critical';
      case 'medium': return 'Warning';
      case 'low': return 'Advisory';
      default: return 'Info';
    }
  };

  const formatTimeAgo = (timestamp: string) => {
    const now = new Date();
    const alertTime = new Date(timestamp);
    const diffMs = now.getTime() - alertTime.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    return `${diffDays}d ago`;
  };

  const handleToggleExpand = (alertId: number) => {
    setExpanded(expanded === alertId ? null : alertId);
  };

  const highPriorityAlerts = alerts.filter(alert => alert.severity === 'high');
  const mediumPriorityAlerts = alerts.filter(alert => alert.severity === 'medium');
  const lowPriorityAlerts = alerts.filter(alert => alert.severity === 'low');

  const renderAlertItem = (alert: Alert) => (
    <React.Fragment key={alert.id}>
      <ListItemButton
        onClick={() => handleToggleExpand(alert.id)}
        sx={{
          backgroundColor: alert.severity === 'high' ? 'rgba(244, 67, 54, 0.04)' : 'transparent',
          borderLeft: `4px solid ${
            alert.severity === 'high' ? '#f44336' : 
            alert.severity === 'medium' ? '#ff9800' : '#2196f3'
          }`,
          mb: 1,
          borderRadius: '0 4px 4px 0'
        }}
      >
        <ListItemIcon>
          <Badge
            color={getAlertColor(alert.severity) as any}
            variant="dot"
            invisible={alert.severity === 'low'}
          >
            {getAlertIcon(alert.type)}
          </Badge>
        </ListItemIcon>
        <ListItemText
          primary={
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Typography variant="body2" sx={{ flexGrow: 1 }}>
                {alert.message}
              </Typography>
              <Chip
                label={getSeverityLabel(alert.severity)}
                size="small"
                color={getAlertColor(alert.severity) as any}
                variant="outlined"
              />
            </Box>
          }
          secondary={
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 0.5 }}>
              <Typography variant="caption" color="text.secondary">
                {alert.type.charAt(0).toUpperCase() + alert.type.slice(1)}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {formatTimeAgo(alert.timestamp)}
              </Typography>
            </Box>
          }
        />
        <IconButton size="small">
          {expanded === alert.id ? <ExpandLessIcon /> : <ExpandMoreIcon />}
        </IconButton>
      </ListItemButton>
      
      <Collapse in={expanded === alert.id} timeout="auto" unmountOnExit>
        <Box sx={{ pl: 4, pr: 2, pb: 2 }}>
          <Typography variant="body2" color="text.secondary" gutterBottom>
            <strong>Location:</strong> {alert.location[1].toFixed(2)}°N, {alert.location[0].toFixed(2)}°E
          </Typography>
          
          {alert.details && (
            <Box sx={{ mt: 1 }}>
              {alert.details.affectedArea && (
                <Typography variant="body2" color="text.secondary">
                  <strong>Affected Area:</strong> {alert.details.affectedArea} km²
                </Typography>
              )}
              {alert.details.population && (
                <Typography variant="body2" color="text.secondary">
                  <strong>Population:</strong> {alert.details.population.toLocaleString()}
                </Typography>
              )}
              {alert.details.evacuationStatus && (
                <Typography variant="body2" color="text.secondary">
                  <strong>Evacuation:</strong> {alert.details.evacuationStatus}
                </Typography>
              )}
            </Box>
          )}
          
          <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
            Full timestamp: {new Date(alert.timestamp).toLocaleString()}
          </Typography>
        </Box>
      </Collapse>
    </React.Fragment>
  );

  const renderAlertSection = (title: string, alerts: Alert[], icon: React.ReactNode) => {
    if (alerts.length === 0) return null;
    
    return (
      <Box sx={{ mb: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
          {icon}
          <Typography variant="subtitle2" sx={{ ml: 1, flexGrow: 1 }}>
            {title}
          </Typography>
          <Chip 
            label={alerts.length} 
            size="small" 
            color={
              title.includes('Critical') ? 'error' : 
              title.includes('Warning') ? 'warning' : 'info'
            }
          />
        </Box>
        <List dense sx={{ p: 0 }}>
          {alerts.map(renderAlertItem)}
        </List>
      </Box>
    );
  };

  return (
    <Paper sx={{ p: 2, height: 'fit-content' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
        <ActiveIcon color="error" sx={{ mr: 1 }} />
        <Typography variant="h6" sx={{ flexGrow: 1 }}>
          Active Alerts
        </Typography>
        {onRefresh && (
          <IconButton size="small" onClick={onRefresh}>
            <RefreshIcon />
          </IconButton>
        )}
      </Box>

      {alerts.length === 0 ? (
        <Box sx={{ 
          textAlign: 'center', 
          py: 4, 
          color: 'text.secondary',
          backgroundColor: 'rgba(0, 0, 0, 0.02)',
          borderRadius: 1
        }}>
          <Typography variant="body2">
            No active alerts
          </Typography>
          <Typography variant="caption">
            All systems are operating normally
          </Typography>
        </Box>
      ) : (
        <Box>
          {renderAlertSection(
            'Critical Alerts', 
            highPriorityAlerts, 
            <WarningIcon color="error" />
          )}
          
          {highPriorityAlerts.length > 0 && (mediumPriorityAlerts.length > 0 || lowPriorityAlerts.length > 0) && (
            <Divider sx={{ my: 2 }} />
          )}
          
          {renderAlertSection(
            'Warning Alerts', 
            mediumPriorityAlerts, 
            <WarningIcon color="warning" />
          )}
          
          {mediumPriorityAlerts.length > 0 && lowPriorityAlerts.length > 0 && (
            <Divider sx={{ my: 2 }} />
          )}
          
          {renderAlertSection(
            'Advisory Alerts', 
            lowPriorityAlerts, 
            <WarningIcon color="info" />
          )}
        </Box>
      )}

      <Box sx={{ mt: 2, p: 1, backgroundColor: 'rgba(0, 0, 0, 0.02)', borderRadius: 1 }}>
        <Typography variant="caption" color="text.secondary">
          Click on alerts to view detailed information. 
          Critical alerts require immediate attention.
        </Typography>
      </Box>
    </Paper>
  );
};

export default AlertPanel;
