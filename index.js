// Open-Meteo needs no API key. Everything in this file is visible to visitors, so never add a key here.
const SEARCH_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';

// Weather codes from https://open-meteo.com/en/docs
const CONDITIONS = {
    0: 'Clear sky',
    1: 'Mainly clear',
    2: 'Partly cloudy',
    3: 'Overcast',
    45: 'Fog',
    48: 'Freezing fog',
    51: 'Light drizzle',
    53: 'Moderate drizzle',
    55: 'Dense drizzle',
    56: 'Light freezing drizzle',
    57: 'Dense freezing drizzle',
    61: 'Slight rain',
    63: 'Moderate rain',
    65: 'Heavy rain',
    66: 'Light freezing rain',
    67: 'Heavy freezing rain',
    71: 'Slight snowfall',
    73: 'Moderate snowfall',
    75: 'Heavy snowfall',
    77: 'Snow grains',
    80: 'Slight rain showers',
    81: 'Moderate rain showers',
    82: 'Violent rain showers',
    85: 'Slight snow showers',
    86: 'Heavy snow showers',
    95: 'Thunderstorm',
    96: 'Thunderstorm with slight hail',
    97: 'Heavy thunderstorm',
    99: 'Thunderstorm with heavy hail'
};

async function fetchJson(url, params) {
    const response = await fetch(`${url}?${new URLSearchParams(params)}`);
    if (!response.ok) {
        throw new Error(`Weather service returned ${response.status}`);
    }
    return response.json();
}

async function getWeather() {
    const location = document.getElementById('location').value.trim();
    const resultDiv = document.getElementById('result');

    if (!location) {
        resultDiv.innerHTML = '<p>Please enter a location!</p>';

        return;
    }

    try {
        const { results } = await fetchJson(SEARCH_URL, { name: location, count: 1, language: 'en' });
        if (!results) {
            resultDiv.innerHTML = '<p>Location not found. Check the spelling and try again.</p>';
            return;
        }

        const place = results[0];
        const { current } = await fetchJson(FORECAST_URL, {
            latitude: place.latitude,
            longitude: place.longitude,
            current: 'temperature_2m,weather_code'
        });

        resultDiv.innerHTML = `
            <p><strong>Location:</strong> <span id="place"></span></p>
            <p><strong>Temperature:</strong> ${Number(current.temperature_2m)}°C</p>
            <p><strong>Condition:</strong> ${CONDITIONS[current.weather_code] ?? 'Unknown'}</p>
        `;
        // Set as text, so a place name can never be read as HTML
        document.getElementById('place').textContent = [place.name, place.country].filter(Boolean).join(', ');
    } catch (error) {
        resultDiv.innerHTML = '<p>Unable to fetch weather data. Please try again.</p>';
    }
}

function handleKeyPress(event) {
    if (event.key === 'Enter') {
        getWeather();
    }
}
