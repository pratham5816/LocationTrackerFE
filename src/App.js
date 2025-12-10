import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

const API_BASE_URL = 'http://localhost:8080/api/locations';

function App() {
  const [currentLocation, setCurrentLocation] = useState(null);
  const [locationHistory, setLocationHistory] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [isTracking, setIsTracking] = useState(false);

  // Get current location
  const getCurrentLocation = () => {
    setLoading(true);
    setError(null);

    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser');
      setLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const locationData = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
          deviceInfo: navigator.userAgent
        };

        setCurrentLocation(locationData);
        saveLocation(locationData);
        setLoading(false);
      },
      (error) => {
        setError(`Error: ${error.message}`);
        setLoading(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 5000,
        maximumAge: 0
      }
    );
  };

  // Save location to backend
  const saveLocation = async (locationData) => {
    try {
      await axios.post(API_BASE_URL, locationData);
      fetchRecentLocations();
    } catch (err) {
      console.error('Error saving location:', err);
      setError('Failed to save location to server');
    }
  };

  // Fetch recent locations
  const fetchRecentLocations = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/recent`);
      setLocationHistory(response.data);
    } catch (err) {
      console.error('Error fetching locations:', err);
    }
  };

  // Start continuous tracking
  const startTracking = () => {
    setIsTracking(true);
  };

  // Stop continuous tracking
  const stopTracking = () => {
    setIsTracking(false);
  };

  // Auto-track location every 10 seconds when tracking is enabled
  useEffect(() => {
    let interval;
    if (isTracking) {
      getCurrentLocation(); // Get location immediately
      interval = setInterval(getCurrentLocation, 10000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isTracking]);

  // Load recent locations on mount
  useEffect(() => {
    fetchRecentLocations();
  }, []);

  return (
    <div className="App">
      <div className="container">
        <header className="header">
          <h1>📍 Location Tracker</h1>
          <p>Track your location using browser geolocation API</p>
        </header>

        <div className="content">
          {/* Current Location Card */}
          <div className="card">
            <h2>Current Location</h2>
            
            <div className="button-group">
              <button 
                onClick={getCurrentLocation} 
                disabled={loading || isTracking}
                className="btn btn-primary"
              >
                {loading ? '⏳ Getting Location...' : '📍 Get Location'}
              </button>
              
              {!isTracking ? (
                <button 
                  onClick={startTracking}
                  className="btn btn-success"
                >
                  ▶️ Start Tracking
                </button>
              ) : (
                <button 
                  onClick={stopTracking}
                  className="btn btn-danger"
                >
                  ⏹️ Stop Tracking
                </button>
              )}
            </div>

            {isTracking && (
              <div className="tracking-indicator">
                <span className="pulse"></span> Tracking Active
              </div>
            )}

            {error && (
              <div className="error-message">
                ⚠️ {error}
              </div>
            )}

            {currentLocation && (
              <div className="location-info">
                <div className="info-item">
                  <strong>Latitude:</strong> {currentLocation.latitude.toFixed(6)}
                </div>
                <div className="info-item">
                  <strong>Longitude:</strong> {currentLocation.longitude.toFixed(6)}
                </div>
                <div className="info-item">
                  <strong>Accuracy:</strong> ±{currentLocation.accuracy.toFixed(2)} meters
                </div>
                <div className="map-link">
                  <a 
                    href={`https://www.google.com/maps?q=${currentLocation.latitude},${currentLocation.longitude}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-link"
                  >
                    🗺️ View on Google Maps
                  </a>
                </div>
              </div>
            )}
          </div>

          {/* Location History Card */}
          <div className="card">
            <h2>Recent Locations ({locationHistory.length})</h2>
            
            {locationHistory.length === 0 ? (
              <p className="no-data">No location history yet. Start tracking to see your locations!</p>
            ) : (
              <div className="history-list">
                {locationHistory.map((loc, index) => (
                  <div key={loc.id} className="history-item">
                    <div className="history-number">{index + 1}</div>
                    <div className="history-details">
                      <div className="history-coords">
                        📌 {loc.latitude.toFixed(6)}, {loc.longitude.toFixed(6)}
                      </div>
                      <div className="history-meta">
                        ⏰ {new Date(loc.timestamp).toLocaleString()} | 
                        🎯 ±{loc.accuracy.toFixed(0)}m
                      </div>
                    </div>
                    <a 
                      href={`https://www.google.com/maps?q=${loc.latitude},${loc.longitude}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="history-link"
                    >
                      🗺️
                    </a>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <footer className="footer">
          <p>Built with Spring Boot + React</p>
        </footer>
      </div>
    </div>
  );
}

export default App;
