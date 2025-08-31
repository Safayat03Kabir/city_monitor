import React, { useState, useEffect } from 'react';
import {
  Container,
  Paper,
  Typography,
  Box,
  Card,
  CardContent,
  CircularProgress
} from '@mui/material';
import {
  WaterDrop as FloodIcon,
  Tsunami as TsunamiIcon,
  LocalFireDepartment as HeatIcon,
  Sensors as SensorsIcon
} from '@mui/icons-material';
import axios from 'axios';

interface DashboardData {
  overview: {
    totalFloodEvents: number;
    totalTsunamiEvents: number;
    activeSensors: number;
    dataPoints: number;
  };
  recent: {
    floodsLastWeek: number;
    tsunamiAlertsLastMonth: number;
    heatWavesActive: number;
    sensorsOffline: number;
  };
}

const DataDashboard: React.FC = () => {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const response = await axios.get('http://localhost:5000/api/data/stats');
      setData(response.data.data);
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
      setError('Failed to load dashboard data');
      // Mock data for development
      setData({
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
        }
      });
    } finally {
      setLoading(false);
    }
  };

  const StatCard: React.FC<{
    title: string;
    value: number;
    icon: React.ReactNode;
    color: string;
    subtitle?: string;
  }> = ({ title, value, icon, color, subtitle }) => (
    <Card sx={{ height: '100%', minWidth: 250, m: 1 }}>
      <CardContent>
        <Box display="flex" alignItems="center" justifyContent="space-between">
          <Box>
            <Typography color="textSecondary" gutterBottom variant="h6">
              {title}
            </Typography>
            <Typography variant="h4" component="h2" sx={{ color: color }}>
              {value.toLocaleString()}
            </Typography>
            {subtitle && (
              <Typography color="textSecondary" variant="body2">
                {subtitle}
              </Typography>
            )}
          </Box>
          <Box sx={{ color: color, opacity: 0.7 }}>
            {icon}
          </Box>
        </Box>
      </CardContent>
    </Card>
  );

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Box display="flex" justifyContent="center" alignItems="center" height="50vh">
          <CircularProgress size={60} />
        </Box>
      </Container>
    );
  }

  if (error || !data) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Box display="flex" justifyContent="center" alignItems="center" height="50vh">
          <Typography variant="h6" color="error">
            {error || 'No data available'}
          </Typography>
        </Box>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 2 }}>
      <Typography variant="h4" gutterBottom>
        Disaster Monitoring Dashboard
      </Typography>
      
      {/* Overview Stats */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="h5" gutterBottom sx={{ mt: 3, mb: 2 }}>
          Overview Statistics
        </Typography>
        <Box display="flex" flexWrap="wrap" justifyContent="space-around">
          <StatCard
            title="Total Flood Events"
            value={data.overview.totalFloodEvents}
            icon={<FloodIcon sx={{ fontSize: 40 }} />}
            color="#2196F3"
            subtitle="All time"
          />
          <StatCard
            title="Tsunami Events"
            value={data.overview.totalTsunamiEvents}
            icon={<TsunamiIcon sx={{ fontSize: 40 }} />}
            color="#00BCD4"
            subtitle="All time"
          />
          <StatCard
            title="Active Sensors"
            value={data.overview.activeSensors}
            icon={<SensorsIcon sx={{ fontSize: 40 }} />}
            color="#4CAF50"
            subtitle="Currently monitoring"
          />
          <StatCard
            title="Data Points"
            value={data.overview.dataPoints}
            icon={<HeatIcon sx={{ fontSize: 40 }} />}
            color="#FF5722"
            subtitle="Total collected"
          />
        </Box>
      </Box>

      {/* Recent Activity */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="h5" gutterBottom sx={{ mt: 3, mb: 2 }}>
          Recent Activity
        </Typography>
        <Box display="flex" flexWrap="wrap" justifyContent="space-around">
          <StatCard
            title="Floods (Last Week)"
            value={data.recent.floodsLastWeek}
            icon={<FloodIcon sx={{ fontSize: 30 }} />}
            color="#1976D2"
          />
          <StatCard
            title="Tsunami Alerts (Month)"
            value={data.recent.tsunamiAlertsLastMonth}
            icon={<TsunamiIcon sx={{ fontSize: 30 }} />}
            color="#0097A7"
          />
          <StatCard
            title="Active Heat Waves"
            value={data.recent.heatWavesActive}
            icon={<HeatIcon sx={{ fontSize: 30 }} />}
            color="#D84315"
          />
          <StatCard
            title="Sensors Offline"
            value={data.recent.sensorsOffline}
            icon={<SensorsIcon sx={{ fontSize: 30 }} />}
            color="#F57C00"
          />
        </Box>
      </Box>

      {/* Summary Info */}
      <Paper sx={{ p: 3, mt: 3 }}>
        <Typography variant="h6" gutterBottom>
          System Summary
        </Typography>
        <Typography variant="body1" paragraph>
          The disaster monitoring system is actively tracking multiple environmental factors across different regions.
          Real-time data is being collected from {data.overview.activeSensors.toLocaleString()} sensors, 
          providing comprehensive coverage for flood, tsunami, and heat wave detection.
        </Typography>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 2 }}>
          <Typography variant="body2" color="text.secondary">
            System Status: <span style={{ color: '#4CAF50', fontWeight: 'bold' }}>Operational</span>
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Last Updated: {new Date().toLocaleString()}
          </Typography>
        </Box>
      </Paper>
    </Container>
  );
};

export default DataDashboard;
