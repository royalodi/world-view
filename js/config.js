// Configuration
const config = {
    // Add your API key here
    OPENWEATHER_API_KEY: 'YOUR_OPENWEATHER_API_KEY',
    
    // API endpoints
    ENDPOINTS: {
        WEATHER: 'https://api.openweathermap.org/data/2.5/weather',
        FORECAST: 'https://api.openweathermap.org/data/2.5/forecast',
        GEOCODING: 'https://api.openweathermap.org/geo/1.0/direct',
        REVERSE_GEOCODING: 'https://api.openweathermap.org/geo/1.0/reverse'
    },
    
    // Default location
    DEFAULT_LOCATION: {
        city: 'London',
        country: 'UK'
    },
    
    // Update intervals (in milliseconds)
    UPDATE_INTERVALS: {
        WEATHER: 600000, // 10 minutes
        TIME: 1000,      // 1 second
        CALENDAR: 3600000 // 1 hour
    }
};

export default config;