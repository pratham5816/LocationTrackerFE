# Location Tracking Frontend

React-based web application for tracking location using browser's Geolocation API.

## Technologies

- React 18
- Axios
- CSS3
- Geolocation API

## Features

- 📍 Get current location (one-time)
- 🔄 Continuous tracking (auto-updates every 10 seconds)
- 📊 View location history
- 🗺️ Open locations in Google Maps
- 🎯 High accuracy mode

## Running the Application

```bash
# Install dependencies
npm install

# Start development server
npm start
```

App runs on: `http://localhost:3000`

## API Configuration

Backend API URL is configured in `App.js`:

```javascript
const API_BASE_URL = 'http://localhost:8080/api/locations';
```

Make sure the Spring Boot backend is running on port 8080.

## Browser Compatibility

Works on all modern browsers that support the Geolocation API:
- Chrome/Edge
- Firefox
- Safari
- Opera

**Note:** HTTPS is required for geolocation (except localhost).
