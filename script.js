// Weather App JavaScript
class WeatherApp {
    constructor() {
        this.apiKey = '33e59bf06d534632bb19afa9cde00c16'; // Replace with your OpenWeatherMap API key
        this.baseUrl = 'https://api.openweathermap.org/data/2.5';
        this.currentWeather = null;
        this.forecast = null;
        
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.getUserLocation();
    }

    setupEventListeners() {
        const searchBtn = document.getElementById('search-btn');
        const citySearch = document.getElementById('city-search');
        
        searchBtn.addEventListener('click', () => this.handleSearch());
        citySearch.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.handleSearch();
        });
    }

    async getUserLocation() {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => this.fetchWeatherByCoords(position.coords.latitude, position.coords.longitude),
                () => this.fetchWeatherByCity('London') // Fallback city
            );
        } else {
            this.fetchWeatherByCity('London');
        }
    }

    async handleSearch() {
        const city = document.getElementById('city-search').value.trim();
        if (city) {
            this.showLoading(true);
            await this.fetchWeatherByCity(city);
            this.showLoading(false);
        }
    }

    async fetchWeatherByCity(city) {
        try {
            const [currentResponse, forecastResponse] = await Promise.all([
                fetch(`${this.baseUrl}/weather?q=${city}&appid=${this.apiKey}&units=metric`),
                fetch(`${this.baseUrl}/forecast?q=${city}&appid=${this.apiKey}&units=metric`)
            ]);

            if (!currentResponse.ok || !forecastResponse.ok) {
                throw new Error('City not found');
            }

            const currentData = await currentResponse.json();
            const forecastData = await forecastResponse.json();

            this.displayCurrentWeather(currentData);
            this.displayForecast(forecastData);
            this.updateLocation(currentData.name, currentData.sys.country);

        } catch (error) {
            this.showError(error.message);
        }
    }

    async fetchWeatherByCoords(lat, lon) {
        try {
            const [currentResponse, forecastResponse] = await Promise.all([
                fetch(`${this.baseUrl}/weather?lat=${lat}&lon=${lon}&appid=${this.apiKey}&units=metric`),
                fetch(`${this.baseUrl}/forecast?lat=${lat}&lon=${lon}&appid=${this.apiKey}&units=metric`)
            ]);

            const currentData = await currentResponse.json();
            const forecastData = await forecastResponse.json();

            this.displayCurrentWeather(currentData);
            this.displayForecast(forecastData);
            this.updateLocation(currentData.name, currentData.sys.country);

        } catch (error) {
            this.showError(error.message);
        }
    }

    displayCurrentWeather(data) {
        // Update temperature
        document.getElementById('current-temp').textContent = Math.round(data.main.temp);
        
        // Update weather description
        document.getElementById('weather-desc').textContent = data.weather[0].description;
        
        // Update weather icon
        const iconElement = document.getElementById('weather-icon');
        iconElement.innerHTML = this.getWeatherIcon(data.weather[0].icon);
        
        // Update details
        document.getElementById('visibility').textContent = `${(data.visibility / 1000).toFixed(1)} km`;
        document.getElementById('humidity').textContent = `${data.main.humidity}%`;
        document.getElementById('wind-speed').textContent = `${Math.round(data.wind.speed * 3.6)} km/h`;
        document.getElementById('pressure').textContent = `${data.main.pressure} hPa`;
    }

    displayForecast(data) {
        const forecastContainer = document.getElementById('forecast-container');
        forecastContainer.innerHTML = '';

        // Get 5-day forecast (one per day)
        const dailyForecasts = this.processForecastData(data.list);
        
        dailyForecasts.forEach(forecast => {
            const forecastItem = this.createForecastItem(forecast);
            forecastContainer.appendChild(forecastItem);
        });
    }

    processForecastData(forecastList) {
        const dailyData = {};
        
        forecastList.forEach(item => {
            const date = new Date(item.dt * 1000);
            const day = date.toLocaleDateString('en-US', { weekday: 'short' });
            
            if (!dailyData[day]) {
                dailyData[day] = {
                    day,
                    temp: Math.round(item.main.temp),
                    icon: item.weather[0].icon,
                    description: item.weather[0].description
                };
            }
        });
        
        return Object.values(dailyData).slice(0, 5);
    }

    createForecastItem(forecast) {
        const item = document.createElement('div');
        item.className = 'forecast-item';
        
        item.innerHTML = `
            <div class="forecast-day">${forecast.day}</div>
            <div class="forecast-icon">${this.getWeatherIcon(forecast.icon)}</div>
            <div class="forecast-temp">${forecast.temp}°C</div>
        `;
        
        return item;
    }

    getWeatherIcon(iconCode) {
        const iconMap = {
            '01d': '<i class="fas fa-sun"></i>',
            '01n': '<i class="fas fa-moon"></i>',
            '02d': '<i class="fas fa-cloud-sun"></i>',
            '02n': '<i class="fas fa-cloud-moon"></i>',
            '03d': '<i class="fas fa-cloud"></i>',
            '03n': '<i class="fas fa-cloud"></i>',
            '04d': '<i class="fas fa-clouds"></i>',
            '04n': '<i class="fas fa-clouds"></i>',
            '09d': '<i class="fas fa-cloud-rain"></i>',
            '09n': '<i class="fas fa-cloud-rain"></i>',
            '10d': '<i class="fas fa-cloud-showers-heavy"></i>',
            '10n': '<i class="fas fa-cloud-showers-heavy"></i>',
            '11d': '<i class="fas fa-bolt"></i>',
            '11n': '<i class="fas fa-bolt"></i>',
            '13d': '<i class="fas fa-snowflake"></i>',
            '13n': '<i class="fas fa-snowflake"></i>',
            '50d': '<i class="fas fa-smog"></i>',
            '50n': '<i class="fas fa-smog"></i>'
        };
        
        return iconMap[iconCode] || '<i class="fas fa-question"></i>';
    }

    updateLocation(city, country) {
        document.getElementById('location').textContent = `${city}, ${country}`;
    }

    showLoading(show) {
        const overlay = document.getElementById('loading-overlay');
        if (show) {
            overlay.classList.add('active');
        } else {
            overlay.classList.remove('active');
        }
    }

    showError(message) {
        alert(`Error: ${message}`);
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    const app = new WeatherApp();
});

// Add some futuristic animations and effects
document.addEventListener('DOMContentLoaded', () => {
    // Add glitch effect to logo occasionally
    const logo = document.querySelector('.logo span');
    setInterval(() => {
        logo.style.textShadow = '0 0 20px rgba(0, 212, 255, 0.8)';
        setTimeout(() => {
            logo.style.textShadow = '0 0 10px rgba(0, 212, 255, 0.5)';
        }, 100);
    }, 5000);

    // Add scanning line effect
    const createScanLine = () => {
        const scanLine = document.createElement('div');
        scanLine.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 2px;
            background: linear-gradient(90deg, transparent, rgba(0, 212, 255, 0.8), transparent);
            z-index: 1000;
            animation: scan 3s linear infinite;
            pointer-events: none;
        `;
        
        const style = document.createElement('style');
        style.textContent = `
            @keyframes scan {
                0% { transform: translateY(-100vh); }
                100% { transform: translateY(100vh); }
            }
        `;
        
        document.head.appendChild(style);
        document.body.appendChild(scanLine);
        
        setTimeout(() => {
            scanLine.remove();
            style.remove();
        }, 3000);
    };
    
    // Create scan line every 10 seconds
    setInterval(createScanLine, 10000);
});
