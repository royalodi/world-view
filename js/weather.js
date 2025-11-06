document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const weatherLocation = document.getElementById('weather-location');
    const weatherSearchBtn = document.getElementById('weather-search-btn');
    const weatherSuggestions = document.getElementById('weather-suggestions');
    const celsiusBtn = document.getElementById('celsius-btn');
    const fahrenheitBtn = document.getElementById('fahrenheit-btn');
    let currentUnit = 'celsius';
    
    // Weather display elements
    const weatherCity = document.getElementById('weather-city');
    const weatherCountry = document.getElementById('weather-country');
    const weatherDate = document.getElementById('weather-date');
    const weatherIcon = document.querySelector('.current-weather .weather-icon i');
    const currentTemp = document.getElementById('current-temp');
    const weatherDescription = document.getElementById('weather-description');
    const feelsLike = document.getElementById('feels-like');
    const humidity = document.getElementById('humidity');
    const windSpeed = document.getElementById('wind-speed');
    const sunrise = document.getElementById('sunrise');
    const sunset = document.getElementById('sunset');
    const clouds = document.getElementById('clouds');
    const forecastContainer = document.getElementById('forecast-container');
    
    // Handle location search
    function handleWeatherSearch() {
        const query = weatherLocation.value.trim();
        if (query.length < 3) {
            weatherSuggestions.style.display = 'none';
            return;
        }
        
        fetch(`https://api.openweathermap.org/geo/1.0/direct?q=${query}&limit=5&appid=YOUR_OPENWEATHER_API_KEY`)
            .then(response => response.json())
            .then(data => {
                if (data && data.length > 0) {
                    weatherSuggestions.innerHTML = data.map(location => 
                        `<div data-lat="${location.lat}" data-lon="${location.lon}" 
                          data-city="${location.name}" data-country="${location.country}">
                            ${location.name}, ${location.country}
                        </div>`
                    ).join('');
                    
                    weatherSuggestions.style.display = 'block';
                    
                    // Add click handlers to suggestions
                    document.querySelectorAll('#weather-suggestions div').forEach(item => {
                        item.addEventListener('click', () => {
                            const city = item.getAttribute('data-city');
                            const country = item.getAttribute('data-country');
                            
                            weatherLocation.value = `${city}, ${country}`;
                            weatherSuggestions.style.display = 'none';
                            fetchWeatherData(city, country);
                        });
                    });
                } else {
                    weatherSuggestions.style.display = 'none';
                }
            });
    }
    
    // Fetch weather data
    function fetchWeatherData(city, country) {
        fetch(`https://api.openweathermap.org/data/2.5/weather?q=${city},${country}&units=metric&appid=YOUR_OPENWEATHER_API_KEY`)
            .then(response => response.json())
            .then(data => {
                if (data.cod === 200) {
                    updateCurrentWeather(data);
                    fetchForecast(data.coord.lat, data.coord.lon);
                } else {
                    alert('Location not found. Please try another city.');
                }
            })
            .catch(error => {
                console.error('Error fetching weather:', error);
                alert('Error fetching weather data. Please try again.');
            });
    }
    
    // Update current weather display
    function updateCurrentWeather(data) {
        const now = new Date();
        const dateOptions = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        
        weatherCity.textContent = data.name;
        weatherCountry.textContent = data.sys.country;
        weatherDate.textContent = now.toLocaleDateString(undefined, dateOptions);
        
        weatherIcon.className = `fas ${getWeatherIcon(data.weather[0].main)}`;
        currentTemp.textContent = Math.round(data.main.temp);
        weatherDescription.textContent = data.weather[0].description;
        
        // Update details
        feelsLike.textContent = `${Math.round(data.main.feels_like)}°${currentUnit === 'celsius' ? 'C' : 'F'}`;
        humidity.textContent = `${data.main.humidity}%`;
        windSpeed.textContent = `${data.wind.speed} m/s`;
        
        // Convert sunrise/sunset times
        const sunriseTime = new Date(data.sys.sunrise * 1000);
        const sunsetTime = new Date(data.sys.sunset * 1000);
        sunrise.textContent = sunriseTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        sunset.textContent = sunsetTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        
        clouds.textContent = `${data.clouds.all}%`;
    }
    
    // Fetch 5-day forecast
    function fetchForecast(lat, lon) {
        fetch(`https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&units=metric&appid=YOUR_OPENWEATHER_API_KEY`)
            .then(response => response.json())
            .then(data => {
                if (data.cod === '200') {
                    updateForecast(data.list);
                }
            })
            .catch(error => {
                console.error('Error fetching forecast:', error);
            });
    }
    
    // Update forecast display
    function updateForecast(forecastData) {
        // Group by day and get one entry per day
        const dailyForecast = {};
        forecastData.forEach(item => {
            const date = new Date(item.dt * 1000);
            const dateStr = date.toLocaleDateString(undefined, { weekday: 'short' });
            
            if (!dailyForecast[dateStr] || new Date(item.dt * 1000).getHours() === 12) {
                dailyForecast[dateStr] = item;
            }
        });
        
        // Convert to array and take next 5 days
        const forecastDays = Object.values(dailyForecast).slice(0, 5);
        
        forecastContainer.innerHTML = forecastDays.map(day => {
            const date = new Date(day.dt * 1000);
            const dayName = date.toLocaleDateString(undefined, { weekday: 'short' });
            const temp = Math.round(day.main.temp);
            const icon = getWeatherIcon(day.weather[0].main);
            
            return `
                <div class="forecast-day">
                    <div class="day">${dayName}</div>
                    <div class="forecast-icon"><i class="fas ${icon}"></i></div>
                    <div class="temp">
                        <span class="max-temp">${temp}°${currentUnit === 'celsius' ? 'C' : 'F'}</span>
                    </div>
                    <div class="condition">${day.weather[0].description}</div>
                </div>
            `;
        }).join('');
    }
    
    // Convert temperature units
    function convertUnits() {
        const currentTempValue = parseFloat(currentTemp.textContent);
        
        if (currentUnit === 'celsius') {
            // Convert to Fahrenheit
            currentTemp.textContent = Math.round((currentTempValue * 9/5) + 32);
            document.querySelectorAll('.max-temp, .feels-like').forEach(el => {
                const value = parseFloat(el.textContent);
                el.textContent = `${Math.round((value * 9/5) + 32)}°F`;
            });
            currentUnit = 'fahrenheit';
            celsiusBtn.classList.remove('active');
            fahrenheitBtn.classList.add('active');
        } else {
            // Convert to Celsius
            currentTemp.textContent = Math.round((currentTempValue - 32) * 5/9);
            document.querySelectorAll('.max-temp, .feels-like').forEach(el => {
                const value = parseFloat(el.textContent);
                el.textContent = `${Math.round((value - 32) * 5/9)}°C`;
            });
            currentUnit = 'celsius';
            celsiusBtn.classList.add('active');
            fahrenheitBtn.classList.remove('active');
        }
    }
    
    // Event listeners
    weatherLocation.addEventListener('input', debounce(handleWeatherSearch, 300));
    weatherSearchBtn.addEventListener('click', () => {
        const query = weatherLocation.value.trim();
        if (query) {
            const parts = query.split(',');
            if (parts.length >= 2) {
                fetchWeatherData(parts[0].trim(), parts[1].trim());
            } else {
                fetchWeatherData(parts[0].trim(), '');
            }
        }
    });
    
    celsiusBtn.addEventListener('click', () => {
        if (currentUnit !== 'celsius') {
            convertUnits();
        }
    });
    
    fahrenheitBtn.addEventListener('click', () => {
        if (currentUnit !== 'fahrenheit') {
            convertUnits();
        }
    });
    
    // Close suggestions when clicking outside
    document.addEventListener('click', (e) => {
        if (!weatherLocation.contains(e.target) && !weatherSuggestions.contains(e.target)) {
            weatherSuggestions.style.display = 'none';
        }
    });
    
    // Initialize with default location
    fetchWeatherData('London', 'UK');
});
