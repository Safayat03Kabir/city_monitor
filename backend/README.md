# Disaster Monitoring & Mapping System

A full-stack web application for real-time disaster monitoring and geospatial visualization, featuring flood tracking, tsunami monitoring, and heat signature analysis.

## 🌟 Features

### Backend (Express.js)
- **RESTful API** for geospatial data management
- **Map Data Endpoints** - Buildings, terrain, roads, boundaries
- **Disaster Data API** - Floods, tsunamis, heat signatures
- **Security Middleware** - CORS, Helmet, compression
- **File Upload Support** - Data ingestion capabilities
- **Error Handling** - Comprehensive error management

### Frontend (React TypeScript)
- **Interactive Maps** - Leaflet.js integration with multiple layers
- **Real-time Dashboard** - Statistics and monitoring panels
- **Alert System** - Priority-based alert management
- **Layer Controls** - Toggle between different data visualizations
- **Material-UI Design** - Modern, responsive user interface
- **Mobile Responsive** - Optimized for all device sizes

### Data Visualization
- **Flood Monitoring** - Multi-sensor data fusion from MODIS/CHIRPS
- **Tsunami Tracking** - Physics-based wave propagation modeling
- **Heat Signatures** - Global temperature analysis with urban heat islands
- **Building Data** - 3D building information with heights and types
- **Road Networks** - Transportation infrastructure visualization
- **Administrative Boundaries** - Political and geographical divisions

## 🚀 Quick Start

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn package manager

### Installation

1. **Clone the repository**
```bash
git clone <your-repo-url>
cd NSAC
```

2. **Install backend dependencies**
```bash
npm install
```

3. **Install frontend dependencies**
```bash
cd client
npm install
cd ..
```

4. **Start the development servers**
```bash
# Run both backend and frontend simultaneously
npm run dev:full

# Or run them separately:
# Backend (http://localhost:5000)
npm run dev

# Frontend (http://localhost:3000)
npm run client
```

## 📁 Project Structure

```
NSAC/
├── controllers/          # API route handlers
│   ├── mapController.js  # Map data endpoints
│   └── dataController.js # Disaster data endpoints
├── routes/              # Express route definitions
│   ├── mapRoutes.js     # Map-related routes
│   └── dataRoutes.js    # Data-related routes
├── middleware/          # Custom middleware
│   └── errorHandler.js  # Error handling middleware
├── client/              # React frontend application
│   ├── src/
│   │   ├── components/  # React components
│   │   │   ├── MapComponent.tsx      # Main map interface
│   │   │   ├── LayerControls.tsx     # Layer toggle controls
│   │   │   ├── AlertPanel.tsx        # Alert management
│   │   │   └── DataDashboard.tsx     # Statistics dashboard
│   │   ├── App.tsx      # Main application component
│   │   └── App.css      # Application styles
│   └── public/          # Static assets
├── server.js            # Express server configuration
├── package.json         # Backend dependencies
└── README.md           # This file
```

## 🛠️ API Endpoints

### Map Data
- `GET /api/map/layers` - Get available map layers
- `GET /api/map/buildings` - Get building data (GeoJSON)
- `GET /api/map/terrain` - Get terrain/elevation data
- `GET /api/map/roads` - Get road network data
- `GET /api/map/boundaries` - Get administrative boundaries
- `POST /api/map/search` - Search for locations

### Disaster Data
- `GET /api/data/floods` - Get flood monitoring data
- `GET /api/data/floods/:id` - Get specific flood event
- `GET /api/data/tsunamis` - Get tsunami monitoring data
- `GET /api/data/tsunamis/:id` - Get specific tsunami event
- `GET /api/data/heat` - Get heat signature data
- `GET /api/data/heat/global` - Get global heat data
- `GET /api/data/stats` - Get system statistics

## 🎯 Usage Examples

### Viewing Flood Data
1. Open the application in your browser
2. Toggle the "Flood Data" layer in the Layer Controls panel
3. Click on flood polygons to view detailed information
4. Check the Alert Panel for active flood warnings

### Monitoring Heat Signatures
1. Enable the "Heat Signatures" layer
2. View temperature gradients across different regions
3. Access the Dashboard for heat wave statistics
4. Monitor urban heat island effects

### Tsunami Alerts
1. Toggle "Tsunami Data" to view seismic events
2. Click on tsunami markers for wave height and timing
3. Review evacuation zone information
4. Check real-time alert status

## 🧪 Development

### Adding New Data Sources
1. Create controller methods in `controllers/dataController.js`
2. Add routes in `routes/dataRoutes.js`
3. Update frontend components to handle new data types
4. Add layer controls for new visualizations

### Customizing Map Styles
1. Modify styles in `client/src/components/MapComponent.tsx`
2. Update layer configurations in `LayerControls.tsx`
3. Adjust colors and opacity in `App.css`

### Environment Configuration
Create a `.env` file in the root directory:
```
PORT=5000
NODE_ENV=development
```

## 📊 Data Sources Integration

The application is designed to integrate with various data sources:

- **MODIS Satellite Data** - For flood and heat monitoring
- **USGS Elevation Data** - For terrain visualization
- **OpenStreetMap** - For building and road data
- **NOAA/JMA** - For tsunami monitoring
- **ERA5 Climate Data** - For weather analysis

## 🔒 Security Features

- **CORS Protection** - Cross-origin request filtering
- **Helmet Security** - HTTP header security
- **Input Validation** - Request parameter validation
- **Error Handling** - Secure error responses
- **File Upload Limits** - Controlled data ingestion

## 📱 Mobile Support

The application is fully responsive and supports:
- Touch-based map interaction
- Mobile-optimized UI components
- Responsive grid layouts
- Touch-friendly controls

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/new-feature`)
3. Commit your changes (`git commit -am 'Add new feature'`)
4. Push to the branch (`git push origin feature/new-feature`)
5. Create a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support and questions:
- Check the GitHub Issues page
- Review the API documentation
- Contact the development team

## 🚀 Deployment

### Production Build
```bash
# Build the React frontend
npm run build

# Start the production server
npm start
```

### Environment Variables
```
NODE_ENV=production
PORT=5000
```

---

**Built with ❤️ for disaster monitoring and emergency response**
