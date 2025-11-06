document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const timezoneSearch = document.getElementById('timezone-search');
    const timezoneSearchBtn = document.getElementById('timezone-search-btn');
    const timezoneSelector = document.getElementById('timezone-selector');
    const addTimezoneBtn = document.getElementById('add-timezone-btn');
    const clockContainer = document.getElementById('clock-container');
    
    // Timezone data
    let timezones = [];
    
    // Fetch timezone data
    function fetchTimezones() {
        fetch('https://worldtimeapi.org/api/timezone')
            .then(response => response.json())
            .then(data => {
                timezones = data;
                populateTimezoneSelector();
            })
            .catch(error => {
                console.error('Error fetching timezones:', error);
                // Fallback to a basic list if API fails
                timezones = [
                    'Europe/London', 'America/New_York', 'Asia/Tokyo', 
                    'Australia/Sydney', 'Africa/Cairo', 'Pacific/Honolulu'
                ];
                populateTimezoneSelector();
            });
    }
    
    // Populate timezone selector
    function populateTimezoneSelector() {
        timezoneSelector.innerHTML = '<option value="">Select a timezone</option>';
        
        timezones.forEach(tz => {
            const option = document.createElement('option');
            option.value = tz;
            option.textContent = tz.replace(/_/g, ' ');
            timezoneSelector.appendChild(option);
        });
    }
    
    // Add a new clock
    function addClock(timezone) {
        // Check if clock already exists
        const existingClocks = document.querySelectorAll('.clock-card');
        for (let i = 0; i < existingClocks.length; i++) {
            if (existingClocks[i].getAttribute('data-timezone') === timezone) {
                alert('This timezone is already displayed.');
                return;
            }
        }
        
        const clockCard = document.createElement('div');
        clockCard.className = 'clock-card';
        clockCard.setAttribute('data-timezone', timezone);
        
        const tzDisplay = timezone.split('/').pop().replace(/_/g, ' ');
        
        clockCard.innerHTML = `
            <div class="clock-header">
                <h3>${tzDisplay}</h3>
                <button class="remove-clock"><i class="fas fa-times"></i></button>
            </div>
            <div class="clock-face">
                <div class="time-display">--:--:--</div>
                <div class="date-display">--</div>
            </div>
        `;
        
        clockContainer.appendChild(clockCard);
        
        // Add event listener to remove button
        clockCard.querySelector('.remove-clock').addEventListener('click', () => {
            clockCard.remove();
        });
        
        // Update the clock immediately
        updateClock(clockCard);
    }
    
    // Update a single clock
    function updateClock(clockElement) {
        const timezone = clockElement.getAttribute('data-timezone');
        
        fetch(`https://worldtimeapi.org/api/timezone/${timezone}`)
            .then(response => response.json())
            .then(data => {
                const datetime = new Date(data.datetime);
                const timeStr = datetime.toLocaleTimeString(undefined, { 
                    timeZone: timezone,
                    hour12: false,
                    hour: '2-digit',
                    minute: '2-digit',
                    second: '2-digit'
                });
                
                const dateStr = datetime.toLocaleDateString(undefined, { 
                    timeZone: timezone,
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                });
                
                clockElement.querySelector('.time-display').textContent = timeStr;
                clockElement.querySelector('.date-display').textContent = dateStr;
            })
            .catch(error => {
                console.error(`Error updating clock for ${timezone}:`, error);
                // Fallback to client-side calculation if API fails
                const now = new Date();
                const timeStr = now.toLocaleTimeString(undefined, { 
                    timeZone: timezone,
                    hour12: false,
                    hour: '2-digit',
                    minute: '2-digit',
                    second: '2-digit'
                });
                
                const dateStr = now.toLocaleDateString(undefined, { 
                    timeZone: timezone,
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                });
                
                clockElement.querySelector('.time-display').textContent = timeStr;
                clockElement.querySelector('.date-display').textContent = dateStr;
            });
    }
    
    // Update all clocks
    function updateAllClocks() {
        document.querySelectorAll('.clock-card').forEach(clock => {
            updateClock(clock);
        });
    }
    
    // Handle timezone search
    function handleTimezoneSearch() {
        const query = timezoneSearch.value.trim().toLowerCase();
        if (query.length < 2) return;
        
        const filtered = timezones.filter(tz => 
            tz.toLowerCase().includes(query) || 
            tz.replace(/_/g, ' ').toLowerCase().includes(query)
        );
        
        if (filtered.length > 0) {
            timezoneSelector.innerHTML = '<option value="">Select a timezone</option>';
            filtered.forEach(tz => {
                const option = document.createElement('option');
                option.value = tz;
                option.textContent = tz.replace(/_/g, ' ');
                timezoneSelector.appendChild(option);
            });
        }
    }
    
    // Event listeners
    timezoneSearch.addEventListener('input', debounce(handleTimezoneSearch, 300));
    timezoneSearchBtn.addEventListener('click', handleTimezoneSearch);
    
    addTimezoneBtn.addEventListener('click', () => {
        const selectedTimezone = timezoneSelector.value;
        if (selectedTimezone) {
            addClock(selectedTimezone);
            timezoneSelector.value = '';
        }
    });
    
    // Initialize
    fetchTimezones();
    
    // Update clocks every second
    setInterval(updateAllClocks, 1000);
});
