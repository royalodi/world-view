# WorldView

A modern Progressive Web App (PWA) dashboard that provides real-time weather updates, time zone information, and calendar functionality. Built with vanilla JavaScript and CSS custom properties for theming.

## 🚀 Core Features

- **Weather Dashboard**: Real-time weather data via OpenWeather API
- **Time Zone Management**: Local and world time displays
- **Calendar Integration**: Mini calendar with event support
- **Dark/Light Themes**: System-aware theme switching
- **Offline Support**: Full PWA capabilities with service worker
- **Responsive Design**: Mobile-first approach with touch support

## 🛠️ Technical Stack

- **Frontend**: Vanilla JavaScript (ES6+)
- **Styling**: CSS3 with Custom Properties
- **Icons**: Font Awesome 6.0
- **API Integration**: OpenWeather API
- **PWA Features**: Service Worker, Manifest
- **Performance**: Debounced search, cached API responses

## 📦 Project Structure

```
worldview/
├── assets/
│   └── icons/          # PWA icons
├── css/
│   ├── styles.css      # Core styles
│   ├── dark-mode.css   # Dark theme
│   └── additions.css   # Enhancements
├── js/
│   ├── main.js         # Core functionality
│   ├── dashboard.js    # Dashboard features
│   ├── config.js       # API keys & settings
│   └── weather.js      # Weather integration
├── index.html          # Main dashboard
├── manifest.json       # PWA manifest
└── sw.js              # Service worker
```

## 🔧 Setup & Development

1. **Prerequisites**
   - Modern web browser
   - Local development server
   - OpenWeather API key

2. **Configuration**
   ```javascript
   // js/config.js
   export default {
     OPENWEATHER_API_KEY: 'your_api_key',
     ENDPOINTS: {
       WEATHER: 'https://api.openweathermap.org/data/2.5/weather'
     }
   };
   ```

3. **Local Development**
   ```bash
   # Python
   python -m http.server 8000

   # Node.js
   npx http-server -p 8000
   # or
   npx serve -s .
   ```

4. **Service Worker Notes**
   - Requires HTTPS or localhost
   - Clear cache when updating sw.js
   - Use Chrome DevTools for debugging

## 🎨 Customization

### Theme Customization
```css
:root {
  --primary-color: #3a86ff;
  --secondary-color: #8338ec;
  --accent-color: #ff006e;
  /* Add custom colors here */
}
```

### Adding New Features
1. Create feature-specific JS file in `js/`
2. Add corresponding styles in `css/`
3. Update service worker cache
4. Register in `main.js`

## 🔍 Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Mobile browsers with PWA support

## 🚥 Error Handling

The app implements robust error handling:
```javascript
try {
  const response = await fetch(weatherEndpoint);
  const data = await response.json();
  // Handle success
} catch (error) {
  // Fallback to cached data
  const cachedData = localStorage.getItem('weatherCache');
  showToast('Using cached data', 'info');
}
```

## 🔐 Security

- HTTPS required for service worker
- API keys stored in config.js (add to .gitignore)
- Content Security Policy implemented
- No sensitive data stored in local storage

## 🧪 Testing

```bash
# Manual Testing Checklist
1. Verify weather updates
2. Check theme switching
3. Test offline functionality
4. Validate responsive layout
5. Confirm PWA installation
```

## 📱 PWA Features

- Installable on mobile/desktop
- Offline functionality
- App-like experience
- Push notification ready
- Automatic updates

## 🤝 Contributing

1. Fork the repository
2. Create feature branch
3. Follow code style
4. Submit pull request

## 📄 License

MIT License - see [LICENSE](LICENSE) for details

## 🔮 Future Enhancements

- [ ] Push notifications
- [ ] More weather details
- [ ] Calendar sync
- [ ] Multiple locations
- [ ] Weather alerts

## 📚 API Documentation

- [Weather API Docs](https://openweathermap.org/api)
- [Service Worker Guide](https://developers.google.com/web/fundamentals/primers/service-workers)
- [PWA Checklist](https://web.dev/pwa-checklist/)