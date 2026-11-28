const form = document.getElementById("form");
const cityInput = document.getElementById("city");
const searchBtn = document.getElementById("searchBtn");
const status = document.getElementById("status");

const weatherCard = document.getElementById("weather");
const forecastSection = document.getElementById("forecastSection");
const forecastContainer = document.getElementById("forecast");


// Weather Code Information
const weatherInfo = {
    0: ["Clear Sky", "☀"],
    1: ["Mainly Clear", "🌤"],
    2: ["Partly Cloudy", "⛅"],
    3: ["Overcast", "☁"],
    45: ["Fog", "🌫"],
    48: ["Fog", "🌫"],
    51: ["Drizzle", "🌧"],
    53: ["Drizzle", "🌧"],
    55: ["Drizzle", "🌧"],
    56: ["Freezing Drizzle", "🌧"],
    57: ["Freezing Drizzle", "🌧"],
    61: ["Rain", "🌧"],
    63: ["Rain", "🌧"],
    65: ["Heavy Rain", "🌧"],
    66: ["Freezing Rain", "🌧"],
    67: ["Freezing Rain", "🌧"],
    71: ["Snow", "❄"],
    73: ["Snow", "❄"],
    75: ["Heavy Snow", "❄"],
    77: ["Snow Grains", "❄"],
    80: ["Rain Showers", "🌦"],
    81: ["Rain Showers", "🌦"],
    82: ["Heavy Showers", "🌧"],
    85: ["Snow Showers", "❄"],
    86: ["Heavy Snow", "❄"],
    95: ["Thunderstorm", "⚡"],
    96: ["Thunderstorm", "⚡"],
    99: ["Thunderstorm", "⚡"]
};


// Get Weather Information
function getWeatherInfo(code) {
    return weatherInfo[code] || ["Unknown", "🌡"];
}


// Find City
async function findCity(name) {

    const url =
        "https://geocoding-api.open-meteo.com/v1/search?count=1&name="
        + encodeURIComponent(name);

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Search service is not responding.");
    }

    const data = await response.json();

    if (!data.results || data.results.length === 0) {
        throw new Error("City not found. Try another city.");
    }

    const city = data.results[0];

    return {
        name: city.name,
        country: city.country,
        latitude: city.latitude,
        longitude: city.longitude
    };
}


// Get Weather Data
async function getWeather(lat, lon) {

    const url =
        "https://api.open-meteo.com/v1/forecast?latitude="
        + lat
        + "&longitude="
        + lon
        + "&current=temperature_2m,weather_code"
        + "&daily=temperature_2m_max,temperature_2m_min,weather_code"
        + "&forecast_days=5"
        + "&timezone=auto";

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Could not load weather data.");
    }

    return await response.json();
}


// Display Current Weather
function displayWeather(city, data) {

    const current = data.current;

    const info = getWeatherInfo(current.weather_code);

    document.getElementById("cityName").textContent = city.name;

    document.getElementById("country").textContent = city.country;

    document.getElementById("weatherIcon").textContent = info[1];

    document.getElementById("temperature").textContent =
        current.temperature_2m + " °C";

    document.getElementById("condition").textContent = info[0];

    weatherCard.hidden = false;
}


// Display Five Day Forecast
function displayForecast(data) {

    forecastContainer.innerHTML = "";

    const daily = data.daily;

    for (let i = 0; i < daily.time.length; i++) {

        const date = new Date(daily.time[i] + "T12:00:00");

        const day = date.toLocaleDateString("en-US", {
            weekday: "short"
        });

        const info = getWeatherInfo(daily.weather_code[i]);

        const card = document.createElement("div");

        card.className = "forecast-card";

        const heading = document.createElement("h3");
        heading.textContent = day;

        const icon = document.createElement("div");
        icon.className = "forecast-icon";
        icon.textContent = info[1];

        const condition = document.createElement("p");
        condition.textContent = info[0];

        const max = document.createElement("p");
        max.textContent =
            "Max: " + daily.temperature_2m_max[i] + " °C";

        const min = document.createElement("p");
        min.textContent =
            "Min: " + daily.temperature_2m_min[i] + " °C";

        card.append(heading, icon, condition, max, min);

        forecastContainer.appendChild(card);
    }

    forecastSection.hidden = false;
}


// Search Form
form.addEventListener("submit", async function(event) {

    event.preventDefault();

    const name = cityInput.value.trim();

    if (!name) {
        status.textContent = "Please enter a city name.";
        return;
    }

    searchBtn.disabled = true;

    status.textContent = "Loading weather data...";

    try {

        const city = await findCity(name);

        const weather = await getWeather(
            city.latitude,
            city.longitude
        );

        displayWeather(city, weather);

        displayForecast(weather);

        status.textContent = "Weather updated successfully!";

        localStorage.setItem("lastCity", name);

    } catch (error) {

        status.textContent = error.message;

        weatherCard.hidden = true;
        forecastSection.hidden = true;

    } finally {

        searchBtn.disabled = false;

    }

});


// Load Last Searched City
const lastCity = localStorage.getItem("lastCity");

if (lastCity) {

    cityInput.value = lastCity;

    form.requestSubmit();

}