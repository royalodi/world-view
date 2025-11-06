// DOM Elements
const themeToggleBtn = document.getElementById('theme-toggle-btn');
const darkModeStyle = document.getElementById('dark-mode-style');
const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
const nav = document.querySelector('nav');

// Check for saved theme preference or prefer color scheme
function initTheme() {
    const savedTheme = localStorage.getItem('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    
    if (savedTheme === 'dark' || (!savedTheme && prefersDark)) {
        enableDarkMode();
    }
}

// Toggle dark mode
function toggleDarkMode() {
    if (darkModeStyle.disabled) {
        enableDarkMode();
    } else {
        disableDarkMode();
    }
}

function enableDarkMode() {
    darkModeStyle.disabled = false;
    localStorage.setItem('theme', 'dark');
    document.dispatchEvent(new Event('darkModeChanged'));
}

function disableDarkMode() {
    darkModeStyle.disabled = true;
    localStorage.setItem('theme', 'light');
    document.dispatchEvent(new Event('darkModeChanged'));
}

// Mobile menu toggle
function toggleMobileMenu() {
    nav.classList.toggle('active');
}

// Event Listeners
if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', toggleDarkMode);
}

if (mobileMenuBtn) {
    mobileMenuBtn.addEventListener('click', toggleMobileMenu);
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    
    // Close mobile menu when clicking a link
    const navLinks = document.querySelectorAll('nav a');
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            if (nav.classList.contains('active')) {
                nav.classList.remove('active');
            }
        });
    });
});

// Utility functions
function debounce(func, wait) {
    let timeout;
    return function() {
        const context = this, args = arguments;
        clearTimeout(timeout);
        timeout = setTimeout(() => func.apply(context, args), wait);
    };
}

function getWeatherIcon(condition) {
    const icons = {
        'clear': 'fa-sun',
        'clouds': 'fa-cloud',
        'rain': 'fa-cloud-rain',
        'drizzle': 'fa-cloud-rain',
        'thunderstorm': 'fa-bolt',
        'snow': 'fa-snowflake',
        'mist': 'fa-smog',
        'smoke': 'fa-smog',
        'haze': 'fa-smog',
        'dust': 'fa-smog',
        'fog': 'fa-smog',
        'sand': 'fa-smog',
        'ash': 'fa-smog',
        'squall': 'fa-wind',
        'tornado': 'fa-wind'
    };
    
    condition = condition.toLowerCase();
    for (const key in icons) {
        if (condition.includes(key)) {
            return icons[key];
        }
    }
    return 'fa-cloud';
}

// Export functions for other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { debounce, getWeatherIcon };
}
