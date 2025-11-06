document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const calendarEl = document.getElementById('calendar');
    const prevMonthBtn = document.getElementById('prev-month');
    const nextMonthBtn = document.getElementById('next-month');
    const todayBtn = document.getElementById('today-btn');
    const currentMonthYear = document.getElementById('current-month-year');
    const countrySelect = document.getElementById('country-select');
    const eventForm = document.getElementById('event-form');
    
    // Calendar instance
    let calendar;
    
    // Initialize calendar
    function initCalendar() {
        calendar = new FullCalendar.Calendar(calendarEl, {
            initialView: 'dayGridMonth',
            headerToolbar: false,
            height: 'auto',
            events: getHolidays,
            eventClick: handleEventClick,
            dateClick: handleDateClick,
            eventColor: '#3a86ff',
            eventTextColor: '#ffffff',
            eventDisplay: 'block',
            eventTimeFormat: {
                hour: '2-digit',
                minute: '2-digit',
                hour12: false
            },
            eventDidMount: applyDarkModeStyles
        });
        
        calendar.render();
        updateMonthYear();
    }
    
    // Get holidays based on selected country
    function getHolidays(info, successCallback, failureCallback) {
        const country = countrySelect.value;
        
        if (country === 'global') {
            // Return some global holidays
            const globalHolidays = [
                {
                    title: 'New Year\'s Day',
                    start: `${info.start.getFullYear()}-01-01`,
                    allDay: true,
                    backgroundColor: '#ff006e'
                },
                {
                    title: 'International Workers\' Day',
                    start: `${info.start.getFullYear()}-05-01`,
                    allDay: true,
                    backgroundColor: '#ff006e'
                },
                {
                    title: 'Christmas Day',
                    start: `${info.start.getFullYear()}-12-25`,
                    allDay: true,
                    backgroundColor: '#ff006e'
                }
            ];
            
            // Add personal events from localStorage
            const personalEvents = JSON.parse(localStorage.getItem('personalEvents') || '[]');
            successCallback([...globalHolidays, ...personalEvents]);
            return;
        }
        
        // For specific countries, we would use a holidays API
        // This is a placeholder as most holiday APIs require paid plans
        successCallback([]);
    }
    
    // Handle event click
    function handleEventClick(info) {
        if (confirm(`Delete "${info.event.title}"?`)) {
            if (info.event.extendedProps.personal) {
                // Remove from localStorage
                const personalEvents = JSON.parse(localStorage.getItem('personalEvents')) || [];
                const updatedEvents = personalEvents.filter(event => 
                    !(event.title === info.event.title && event.start === info.event.startStr)
                );
                localStorage.setItem('personalEvents', JSON.stringify(updatedEvents));
            }
            info.event.remove();
        }
    }
    
    // Handle date click
    function handleDateClick(info) {
        document.getElementById('event-date').value = info.dateStr;
    }
    
    // Apply dark mode styles to calendar
    function applyDarkModeStyles(info) {
        if (!document.getElementById('dark-mode-style').disabled) {
            info.el.style.backgroundColor = '#2a2a2a';
            info.el.style.borderColor = '#333';
        }
    }
    
    // Update month/year display
    function updateMonthYear() {
        const view = calendar.view;
        const month = view.currentStart.toLocaleDateString(undefined, { month: 'long' });
        const year = view.currentStart.getFullYear();
        currentMonthYear.textContent = `${month} ${year}`;
    }
    
    // Navigate to previous month
    function prevMonth() {
        calendar.prev();
        updateMonthYear();
    }
    
    // Navigate to next month
    function nextMonth() {
        calendar.next();
        updateMonthYear();
    }
    
    // Go to today
    function goToToday() {
        calendar.today();
        updateMonthYear();
    }
    
    // Handle country change
    function handleCountryChange() {
        calendar.refetchEvents();
    }
    
    // Handle event form submission
    function handleEventFormSubmit(e) {
        e.preventDefault();
        
        const title = document.getElementById('event-title').value;
        const date = document.getElementById('event-date').value;
        const color = document.getElementById('event-color').value;
        
        if (!title || !date) return;
        
        const newEvent = {
            title,
            start: date,
            allDay: true,
            backgroundColor: color,
            personal: true
        };
        
        // Add to calendar
        calendar.addEvent(newEvent);
        
        // Save to localStorage
        const personalEvents = JSON.parse(localStorage.getItem('personalEvents')) || [];
        personalEvents.push({
            title,
            start: date,
            allDay: true,
            backgroundColor: color
        });
        localStorage.setItem('personalEvents', JSON.stringify(personalEvents));
        
        // Reset form
        eventForm.reset();
    }
    
    // Event listeners
    prevMonthBtn.addEventListener('click', prevMonth);
    nextMonthBtn.addEventListener('click', nextMonth);
    todayBtn.addEventListener('click', goToToday);
    countrySelect.addEventListener('change', handleCountryChange);
    eventForm.addEventListener('submit', handleEventFormSubmit);
    
    // Listen for dark mode changes
    document.addEventListener('darkModeChanged', () => {
        if (calendar) {
            calendar.render();
        }
    });
    
    // Initialize
    initCalendar();
});
