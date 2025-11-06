import config from './config.js';

// Toast notification system
const showToast = (message, type = 'info') => {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    
    const container = document.querySelector('.toast-container') || (() => {
        const cont = document.createElement('div');
        cont.className = 'toast-container';
        document.body.appendChild(cont);
        return cont;
    })();
    
    container.appendChild(toast);
    setTimeout(() => {
        toast.style.opacity = '0';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
};

// Register service worker
if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js')
        .then(registration => {
            console.log('ServiceWorker registration successful');
        })
        .catch(error => {
            console.error('ServiceWorker registration failed:', error);
        });
}

document.addEventListener('DOMContentLoaded', () => {
    // Initialize dashboard elements
    const locationSearch = document.getElementById('location-search');
    const searchBtn = document.getElementById('search-btn');
    const searchSuggestions = document.getElementById('search-suggestions');
    const weatherCard = document.querySelector('.weather-card');
    const timeCard = document.querySelector('.time-card');
    const miniCalendar = document.getElementById('mini-calendar');
    
    // Update mini calendar
    function updateMiniCalendar() {
        const now = new Date();
        const options = { month: 'long', day: 'numeric', weekday: 'long' };
        const dateStr = now.toLocaleDateString(undefined, options).split(' ');
        
        miniCalendar.innerHTML = `
            <div class="month">${dateStr[1]}</div>
            <div class="date">${dateStr[2]}</div>
            <div class="day">${dateStr[0]}</div>
        `;
    }
    
    // Update time card
    function updateTimeCard() {
        const now = new Date();
        const timeStr = now.toLocaleTimeString();
        const dateStr = now.toLocaleDateString(undefined, { 
            weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' 
        });
        
        document.querySelector('.time-display').textContent = timeStr;
        document.querySelector('.time-date').textContent = dateStr;
        
        // Update location if available
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                position => {
                    fetch(`https://api.openweathermap.org/geo/1.0/reverse?lat=${position.coords.latitude}&lon=${position.coords.longitude}&limit=1&appid=YOUR_OPENWEATHER_API_KEY`)
                        .then(response => response.json())
                        .then(data => {
                            if (data && data.length > 0) {
                                document.querySelector('.time-location').textContent = `${data[0].name}, ${data[0].country}`;
                                updateWeatherCard(data[0].name, data[0].country);
                            }
                        });
                },
                error => {
                    console.error('Error getting location:', error);
                }
            );
        }
    }
    
    // Update weather card
    async function updateWeatherCard(city, country) {
        const weatherCard = document.querySelector('.weather-card');
        weatherCard.classList.add('loading');
        
        try {
            const response = await fetch(`${config.ENDPOINTS.WEATHER}?q=${city},${country}&units=metric&appid=${config.OPENWEATHER_API_KEY}`);
            const data = await response.json();
            
            if (data.cod === 200) {
                const weatherIcon = document.querySelector('.weather-icon i');
                weatherIcon.className = `fas ${getWeatherIcon(data.weather[0].main)}`;
                
                document.querySelector('.temperature').textContent = `${Math.round(data.main.temp)}°C`;
                document.querySelector('.condition').textContent = data.weather[0].description;
                document.querySelector('.location').textContent = `${data.name}, ${data.sys.country}`;
                
                // Cache the weather data
                localStorage.setItem('lastWeather', JSON.stringify({
                    data: data,
                    timestamp: Date.now()
                }));
                
                showToast('Weather updated successfully', 'success');
            } else {
                throw new Error(data.message);
            }
        } catch (error) {
            console.error('Error fetching weather:', error);
            showToast(`Error: ${error.message}`, 'error');
            
            // Try to load cached weather data
            const cachedWeather = localStorage.getItem('lastWeather');
            if (cachedWeather) {
                const { data, timestamp } = JSON.parse(cachedWeather);
                if (Date.now() - timestamp < 3600000) { // 1 hour
                    const weatherIcon = document.querySelector('.weather-icon i');
                    weatherIcon.className = `fas ${getWeatherIcon(data.weather[0].main)}`;
                    
                    document.querySelector('.temperature').textContent = `${Math.round(data.main.temp)}°C`;
                    document.querySelector('.condition').textContent = data.weather[0].description;
                    document.querySelector('.location').textContent = `${data.name}, ${data.sys.country}`;
                    
                    showToast('Showing cached weather data', 'info');
                }
            }
        } finally {
            weatherCard.classList.remove('loading');
        }
    }
    
    // Handle location search
    function handleLocationSearch() {
        const query = locationSearch.value.trim();
        if (query.length < 3) {
            searchSuggestions.style.display = 'none';
            return;
        }
        
        fetch(`https://api.openweathermap.org/geo/1.0/direct?q=${query}&limit=5&appid=YOUR_OPENWEATHER_API_KEY`)
            .then(response => response.json())
            .then(data => {
                if (data && data.length > 0) {
                    searchSuggestions.innerHTML = data.map(location => 
                        `<div data-lat="${location.lat}" data-lon="${location.lon}" 
                          data-city="${location.name}" data-country="${location.country}">
                            ${location.name}, ${location.country}
                        </div>`
                    ).join('');
                    
                    searchSuggestions.style.display = 'block';
                    
                    // Add click handlers to suggestions
                    document.querySelectorAll('#search-suggestions div').forEach(item => {
                        item.addEventListener('click', () => {
                            const city = item.getAttribute('data-city');
                            const country = item.getAttribute('data-country');
                            
                            locationSearch.value = `${city}, ${country}`;
                            searchSuggestions.style.display = 'none';
                            
                            // Update weather and time displays
                            updateWeatherCard(city, country);
                            document.querySelector('.time-location').textContent = `${city}, ${country}`;
                        });
                    });
                } else {
                    searchSuggestions.style.display = 'none';
                }
            });
    }
    
    // Event listeners
    locationSearch.addEventListener('input', debounce(handleLocationSearch, 300));
    searchBtn.addEventListener('click', () => {
        const query = locationSearch.value.trim();
        if (query) {
            const parts = query.split(',');
            if (parts.length >= 2) {
                updateWeatherCard(parts[0].trim(), parts[1].trim());
                document.querySelector('.time-location').textContent = query;
            }
        }
    });
    
    // Close suggestions when clicking outside
    document.addEventListener('click', (e) => {
        if (!locationSearch.contains(e.target) && !searchSuggestions.contains(e.target)) {
            searchSuggestions.style.display = 'none';
        }
    });
    
    // Initialize
    updateMiniCalendar();
    updateTimeCard();
    setInterval(updateTimeCard, 1000);
    
    // Try to get user's location for initial data
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            position => {
                fetch(`https://api.openweathermap.org/geo/1.0/reverse?lat=${position.coords.latitude}&lon=${position.coords.longitude}&limit=1&appid=YOUR_OPENWEATHER_API_KEY`)
                    .then(response => response.json())
                    .then(data => {
                        if (data && data.length > 0) {
                            document.querySelector('.time-location').textContent = `${data[0].name}, ${data[0].country}`;
                            updateWeatherCard(data[0].name, data[0].country);
                        }
                    });
            },
            error => {
                console.error('Error getting location:', error);
                // Default to a major city
                updateWeatherCard('London', 'UK');
                document.querySelector('.time-location').textContent = 'London, UK';
            }
        );
    } else {
        // Default to a major city
        updateWeatherCard('London', 'UK');
        document.querySelector('.time-location').textContent = 'London, UK';
    }
});