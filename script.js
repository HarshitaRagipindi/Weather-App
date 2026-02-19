// Weather App - Demo Mode (No API Required)
// This version uses mock data so it works without an API key
const DEMO_MODE = true; // Set to false if you have a real API key
const API_KEY = '9c6d37e407e0a9bc2e3e8c8f5f3e8e8d';
const API_URL = 'https://api.openweathermap.org/data/2.5';

// Mock weather data for demo
const mockWeatherData = {
    'london': { name: 'London', sys: { country: 'GB', sunrise: 1704438000, sunset: 1704469200 }, main: { temp: 8, feels_like: 5, humidity: 75, pressure: 1013 }, weather: [{ main: 'Clouds', description: 'overcast clouds', icon: '04d' }], wind: { speed: 5.2 } },
    'mumbai': { name: 'Mumbai', sys: { country: 'IN', sunrise: 1704416400, sunset: 1704457200 }, main: { temp: 28, feels_like: 30, humidity: 65, pressure: 1010 }, weather: [{ main: 'Clear', description: 'clear sky', icon: '01d' }], wind: { speed: 3.5 } },
    'bangalore': { name: 'Bangalore', sys: { country: 'IN', sunrise: 1704416700, sunset: 1704457500 }, main: { temp: 24, feels_like: 24, humidity: 55, pressure: 1012 }, weather: [{ main: 'Clear', description: 'clear sky', icon: '01d' }], wind: { speed: 2.8 } },
    'new york': { name: 'New York', sys: { country: 'US', sunrise: 1704452400, sunset: 1704484800 }, main: { temp: 2, feels_like: -2, humidity: 70, pressure: 1015 }, weather: [{ main: 'Snow', description: 'light snow', icon: '13d' }], wind: { speed: 4.5 } },
    'tokyo': { name: 'Tokyo', sys: { country: 'JP', sunrise: 1704405600, sunset: 1704441600 }, main: { temp: 12, feels_like: 10, humidity: 60, pressure: 1018 }, weather: [{ main: 'Clear', description: 'clear sky', icon: '01d' }], wind: { speed: 3.2 } },
    'paris': { name: 'Paris', sys: { country: 'FR', sunrise: 1704440400, sunset: 1704471600 }, main: { temp: 6, feels_like: 3, humidity: 80, pressure: 1011 }, weather: [{ main: 'Rain', description: 'light rain', icon: '10d' }], wind: { speed: 4.8 } },
    'delhi': { name: 'Delhi', sys: { country: 'IN', sunrise: 1704415200, sunset: 1704454800 }, main: { temp: 15, feels_like: 14, humidity: 45, pressure: 1014 }, weather: [{ main: 'Haze', description: 'haze', icon: '50d' }], wind: { speed: 2.1 } },
    'chennai': { name: 'Chennai', sys: { country: 'IN', sunrise: 1704416100, sunset: 1704457800 }, main: { temp: 27, feels_like: 29, humidity: 70, pressure: 1009 }, weather: [{ main: 'Clouds', description: 'few clouds', icon: '02d' }], wind: { speed: 4.2 } },
    'hyderabad': { name: 'Hyderabad', sys: { country: 'IN', sunrise: 1704416400, sunset: 1704457200 }, main: { temp: 23, feels_like: 23, humidity: 50, pressure: 1013 }, weather: [{ main: 'Clear', description: 'clear sky', icon: '01d' }], wind: { speed: 3.0 } },
    'kolkata': { name: 'Kolkata', sys: { country: 'IN', sunrise: 1704413400, sunset: 1704453600 }, main: { temp: 22, feels_like: 22, humidity: 60, pressure: 1012 }, weather: [{ main: 'Clear', description: 'clear sky', icon: '01d' }], wind: { speed: 2.5 } }
};

// State
let currentUnit = 'C';
let currentWeatherData = null;
let recentSearches = JSON.parse(localStorage.getItem('recentSearches')) || [];

// DOM Elements
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const locationBtn = document.getElementById('locationBtn');
const loading = document.getElementById('loading');
const error = document.getElementById('error');
const weatherCard = document.getElementById('weatherCard');
const forecastSection = document.getElementById('forecastSection');
const recentSearchesEl = document.getElementById('recentSearches');
const themeToggle = document.getElementById('themeToggle');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    loadTheme();
    displayRecentSearches();
    setupEventListeners();
    
    // Load default city
    if (recentSearches.length > 0) {
        getWeather(recentSearches[0]);
    } else {
        getWeather('New York');
    }
});

// Event Listeners
function setupEventListeners() {
    searchBtn.addEventListener('click', handleSearch);
    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleSearch();
    });
    
    locationBtn.addEventListener('click', getUserLocation);
    themeToggle.addEventListener('click', toggleTheme);
    
    // Unit toggle buttons
    document.querySelectorAll('.unit-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            currentUnit = btn.dataset.unit;
            document.querySelectorAll('.unit-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            if (currentWeatherData) {
                updateTemperatureDisplay();
            }
        });
    });
}

// Handle Search
function handleSearch() {
    const city = searchInput.value.trim();
    if (!city) {
        showError('Please enter a city name');
        return;
    }
    getWeather(city);
}

// Get Weather Data
async function getWeather(city) {
    hideAll();
    loading.classList.add('show');
    
    // Common city name corrections
    const cityCorrections = {
        'banglore': 'Bangalore',
        'mumbay': 'Mumbai',
        'dilli': 'Delhi',
        'kolkatta': 'Kolkata',
        'chenai': 'Chennai',
        'hydrabad': 'Hyderabad',
        'pune': 'Pune',
        'bengaluru': 'Bangalore'
    };
    
    const normalizedCity = city.toLowerCase();
    const correctedCity = cityCorrections[normalizedCity] || city;
    
    // Validate city name (only letters, spaces, hyphens)
    if (!/^[a-zA-Z\s-]+$/.test(correctedCity)) {
        showError('Please enter a valid city name (letters only)');
        return;
    }
    
    // Demo mode - generate weather for any valid city name
    if (DEMO_MODE) {
        setTimeout(() => {
            // Check if we have predefined data
            let mockData = mockWeatherData[correctedCity.toLowerCase()];
            
            // If not, generate random weather data
            if (!mockData) {
                mockData = generateRandomWeather(correctedCity);
            }
            
            // Add coordinates for forecast
            mockData.coord = { lat: 0, lon: 0 };
            currentWeatherData = mockData;
            
            displayWeather(mockData);
            displayMockForecast();
            saveRecentSearch(correctedCity);
            displayRecentSearches();
            updateBackground(mockData.weather[0].main.toLowerCase());
            loading.classList.remove('show');
        }, 500);
        return;
    }
    
    // Real API mode
    try {
        const response = await fetch(
            `${API_URL}/weather?q=${encodeURIComponent(correctedCity)}&appid=${API_KEY}&units=metric`
        );
        
        const data = await response.json();
        
        if (!response.ok || data.cod !== 200) {
            if (data.cod === 401) {
                throw new Error('API Key Error: The API key may have expired. Get a free key at https://openweathermap.org/api');
            }
            if (data.cod === '404') {
                const suggestions = getSuggestions(city);
                throw new Error(`City "${city}" not found. ${suggestions}`);
            }
            throw new Error(data.message || 'Unable to fetch weather data');
        }
        
        currentWeatherData = data;
        
        displayWeather(data);
        getForecast(data.coord.lat, data.coord.lon);
        saveRecentSearch(correctedCity);
        displayRecentSearches();
        updateBackground(data.weather[0].main.toLowerCase());
        
    } catch (err) {
        console.error('Weather error:', err);
        showError(err.message);
    } finally {
        loading.classList.remove('show');
    }
}

// Generate random weather for any city
function generateRandomWeather(cityName) {
    const weatherTypes = [
        { main: 'Clear', description: 'clear sky', icon: '01d' },
        { main: 'Clouds', description: 'few clouds', icon: '02d' },
        { main: 'Clouds', description: 'scattered clouds', icon: '03d' },
        { main: 'Clouds', description: 'overcast clouds', icon: '04d' },
        { main: 'Rain', description: 'light rain', icon: '10d' },
        { main: 'Rain', description: 'moderate rain', icon: '09d' },
        { main: 'Drizzle', description: 'light drizzle', icon: '09d' },
        { main: 'Thunderstorm', description: 'thunderstorm', icon: '11d' },
        { main: 'Snow', description: 'light snow', icon: '13d' },
        { main: 'Mist', description: 'mist', icon: '50d' }
    ];
    
    const countries = ['US', 'IN', 'GB', 'FR', 'DE', 'JP', 'CN', 'AU', 'CA', 'IT'];
    const randomWeather = weatherTypes[Math.floor(Math.random() * weatherTypes.length)];
    const randomTemp = Math.floor(Math.random() * 35) + 5; // 5-40°C
    const randomHumidity = Math.floor(Math.random() * 40) + 40; // 40-80%
    const randomWind = (Math.random() * 8 + 1).toFixed(1); // 1-9 m/s
    const randomPressure = Math.floor(Math.random() * 30) + 1000; // 1000-1030 hPa
    
    return {
        name: cityName.charAt(0).toUpperCase() + cityName.slice(1),
        sys: {
            country: countries[Math.floor(Math.random() * countries.length)],
            sunrise: Date.now() / 1000 - 3600,
            sunset: Date.now() / 1000 + 7200
        },
        main: {
            temp: randomTemp,
            feels_like: randomTemp + Math.floor(Math.random() * 5) - 2,
            humidity: randomHumidity,
            pressure: randomPressure
        },
        weather: [randomWeather],
        wind: { speed: parseFloat(randomWind) }
    };
}

// Mock forecast for demo mode
function displayMockForecast() {
    const forecastGrid = document.getElementById('forecastGrid');
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
    const temps = [25, 27, 24, 26, 28];
    const icons = ['01d', '02d', '03d', '04d', '01d'];
    
    forecastGrid.innerHTML = days.map((day, i) => `
        <div class="forecast-item">
            <div class="forecast-date">${day}</div>
            <img class="forecast-icon" 
                 src="https://openweathermap.org/img/wn/${icons[i]}.png" 
                 alt="Weather">
            <div class="forecast-temp">${temps[i]}°${currentUnit}</div>
        </div>
    `).join('');
    
    forecastSection.classList.add('show');
}

// Get city suggestions
function getSuggestions(city) {
    const lowerCity = city.toLowerCase();
    
    // Indian cities
    if (lowerCity.includes('bang') || lowerCity.includes('beng')) {
        return 'Did you mean: Bangalore or Bengaluru?';
    }
    if (lowerCity.includes('mumb')) {
        return 'Did you mean: Mumbai?';
    }
    if (lowerCity.includes('delh') || lowerCity.includes('dill')) {
        return 'Did you mean: Delhi or New Delhi?';
    }
    if (lowerCity.includes('chen')) {
        return 'Did you mean: Chennai?';
    }
    if (lowerCity.includes('hydr')) {
        return 'Did you mean: Hyderabad?';
    }
    if (lowerCity.includes('kolk')) {
        return 'Did you mean: Kolkata?';
    }
    
    return 'Please check the spelling and try again.';
}

// Get 5-Day Forecast
async function getForecast(lat, lon) {
    try {
        const response = await fetch(
            `${API_URL}/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`
        );
        
        const data = await response.json();
        displayForecast(data);
    } catch (err) {
        console.error('Forecast error:', err);
    }
}

// Display Weather
function displayWeather(data) {
    document.getElementById('cityName').textContent = data.name;
    document.getElementById('country').textContent = data.sys.country;
    document.getElementById('weatherDescription').textContent = data.weather[0].description;
    document.getElementById('humidity').textContent = `${data.main.humidity}%`;
    document.getElementById('windSpeed').textContent = `${data.wind.speed} m/s`;
    document.getElementById('pressure').textContent = `${data.main.pressure} hPa`;
    
    // Weather icon
    const iconCode = data.weather[0].icon;
    document.getElementById('weatherIcon').src = `https://openweathermap.org/img/wn/${iconCode}@2x.png`;
    
    // Sunrise & Sunset
    document.getElementById('sunrise').textContent = formatTime(data.sys.sunrise);
    document.getElementById('sunset').textContent = formatTime(data.sys.sunset);
    
    updateTemperatureDisplay();
    
    weatherCard.classList.add('show');
}

// Update Temperature Display
function updateTemperatureDisplay() {
    if (!currentWeatherData) return;
    
    const tempC = currentWeatherData.main.temp;
    const feelsLikeC = currentWeatherData.main.feels_like;
    
    if (currentUnit === 'C') {
        document.getElementById('temperature').textContent = `${Math.round(tempC)}°`;
        document.getElementById('feelsLike').textContent = `${Math.round(feelsLikeC)}°`;
    } else {
        const tempF = (tempC * 9/5) + 32;
        const feelsLikeF = (feelsLikeC * 9/5) + 32;
        document.getElementById('temperature').textContent = `${Math.round(tempF)}°`;
        document.getElementById('feelsLike').textContent = `${Math.round(feelsLikeF)}°`;
    }
}

// Display Forecast
function displayForecast(data) {
    const forecastGrid = document.getElementById('forecastGrid');
    
    // Get one forecast per day (at 12:00)
    const dailyForecasts = data.list.filter(item => 
        item.dt_txt.includes('12:00:00')
    ).slice(0, 5);
    
    forecastGrid.innerHTML = dailyForecasts.map(item => {
        const temp = currentUnit === 'C' ? 
            Math.round(item.main.temp) : 
            Math.round((item.main.temp * 9/5) + 32);
        
        return `
            <div class="forecast-item">
                <div class="forecast-date">${formatDate(item.dt)}</div>
                <img class="forecast-icon" 
                     src="https://openweathermap.org/img/wn/${item.weather[0].icon}.png" 
                     alt="${item.weather[0].description}">
                <div class="forecast-temp">${temp}°${currentUnit}</div>
            </div>
        `;
    }).join('');
    
    forecastSection.classList.add('show');
}

// Get User Location
function getUserLocation() {
    if (!navigator.geolocation) {
        showError('Geolocation is not supported by your browser');
        return;
    }
    
    loading.classList.add('show');
    
    navigator.geolocation.getCurrentPosition(
        async (position) => {
            const { latitude, longitude } = position.coords;
            
            try {
                const response = await fetch(
                    `${API_URL}/weather?lat=${latitude}&lon=${longitude}&appid=${API_KEY}&units=metric`
                );
                
                const data = await response.json();
                currentWeatherData = data;
                
                displayWeather(data);
                getForecast(latitude, longitude);
                updateBackground(data.weather[0].main.toLowerCase());
                
            } catch (err) {
                showError('Failed to get weather for your location');
            } finally {
                loading.classList.remove('show');
            }
        },
        () => {
            loading.classList.remove('show');
            showError('Unable to retrieve your location');
        }
    );
}

// Recent Searches
function saveRecentSearch(city) {
    recentSearches = recentSearches.filter(c => c.toLowerCase() !== city.toLowerCase());
    recentSearches.unshift(city);
    recentSearches = recentSearches.slice(0, 5);
    localStorage.setItem('recentSearches', JSON.stringify(recentSearches));
}

function displayRecentSearches() {
    if (recentSearches.length === 0) {
        recentSearchesEl.innerHTML = '';
        return;
    }
    
    recentSearchesEl.innerHTML = recentSearches.map(city => 
        `<span class="recent-tag" onclick="getWeather('${city}')">${city}</span>`
    ).join('');
}

// Update Background
function updateBackground(weather) {
    const body = document.body;
    body.className = body.classList.contains('dark-mode') ? 'dark-mode' : '';
    
    if (weather.includes('clear')) {
        body.classList.add('clear');
    } else if (weather.includes('cloud')) {
        body.classList.add('clouds');
    } else if (weather.includes('rain')) {
        body.classList.add('rain');
    } else if (weather.includes('drizzle')) {
        body.classList.add('drizzle');
    } else if (weather.includes('snow')) {
        body.classList.add('snow');
    } else if (weather.includes('thunder')) {
        body.classList.add('thunderstorm');
    }
}

// Theme Toggle
function toggleTheme() {
    document.body.classList.toggle('dark-mode');
    const isDark = document.body.classList.contains('dark-mode');
    themeToggle.textContent = isDark ? '☀️' : '🌙';
    localStorage.setItem('weatherTheme', isDark ? 'dark' : 'light');
}

function loadTheme() {
    const theme = localStorage.getItem('weatherTheme');
    if (theme === 'dark') {
        document.body.classList.add('dark-mode');
        themeToggle.textContent = '☀️';
    }
}

// Utility Functions
function hideAll() {
    loading.classList.remove('show');
    error.classList.remove('show');
    weatherCard.classList.remove('show');
    forecastSection.classList.remove('show');
}

function showError(message) {
    hideAll();
    error.textContent = message;
    error.classList.add('show');
}

function formatTime(timestamp) {
    const date = new Date(timestamp * 1000);
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
}

function formatDate(timestamp) {
    const date = new Date(timestamp * 1000);
    return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}
