const apiKey = "d69936d39d03e67de55bde938ee6ea79";
let unit = "metric"; // "imperial" for Fahrenheit
let isDarkMode = false;

async function getWeather(city) {
  if (!city) {
    city = document.getElementById("cityInput").value.trim();
    if (!city) return;
  }

  const weatherURL = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=${unit}`;
  const forecastURL = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${apiKey}&units=${unit}`;

  try {
    showLoading(true);

    const [weatherRes, forecastRes] = await Promise.all([
      fetch(weatherURL),
      fetch(forecastURL)
    ]);

    showLoading(false);

    if (!weatherRes.ok || !forecastRes.ok) throw new Error("City not found!");

    const weatherData = await weatherRes.json();
    const forecastData = await forecastRes.json();

    updateBackground(weatherData.weather[0].main.toLowerCase());
    updateFavicon(weatherData.weather[0].icon);
    displayCurrentWeather(weatherData);
    displayForecast(forecastData);

  } catch (err) {
    showLoading(false);
    document.getElementById("weatherData").innerHTML = `<p>${err.message}</p>`;
    document.getElementById("forecast").innerHTML = "";
  }
}

function showLoading(show) {
  document.getElementById("loading").style.display = show ? "block" : "none";
}

function updateFavicon(iconCode) {
  const favicon = document.querySelector("link[rel~='icon']");
  if (favicon) {
    favicon.href = `https://openweathermap.org/img/wn/${iconCode}.png`;
  }
}

function updateBackground(condition) {
  const body = document.body;
  body.className = body.className.replace(/\bweather-\S+/g, '');

  const map = {
    clear: "weather-clear",
    clouds: "weather-clouds",
    rain: "weather-rain",
    drizzle: "weather-drizzle",
    thunderstorm: "weather-thunderstorm",
    snow: "weather-snow",
    mist: "weather-mist",
    smoke: "weather-mist",
    haze: "weather-mist",
    fog: "weather-mist",
  };

  const className = map[condition] || "weather-clear";
  body.classList.add(className);
}

function displayCurrentWeather(data) {
  const weatherBox = document.getElementById("weatherData");
  const icon = `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;
  const tempSymbol = unit === "metric" ? "°C" : "°F";
  const windSpeed = data.wind.speed;
  const windUnit = unit === "metric" ? "m/s" : "mph";

  weatherBox.innerHTML = `
    <h2>${data.name}, ${data.sys.country}</h2>
    <img src="${icon}" alt="${data.weather[0].description}" />
    <p><strong>${data.weather[0].main}</strong> - ${data.weather[0].description}</p>
    <p>🌡️ Temp: ${data.main.temp} ${tempSymbol} (Min: ${data.main.temp_min}${tempSymbol} / Max: ${data.main.temp_max}${tempSymbol})</p>
    <p>💧 Humidity: ${data.main.humidity}%</p>
    <p>🌬️ Wind: ${windSpeed} ${windUnit}</p>
  `;
}

function displayForecast(data) {
  const forecastBox = document.getElementById("forecast");
  forecastBox.innerHTML = "";

  const dailyData = {};
  data.list.forEach(item => {
    const date = item.dt_txt.split(" ")[0];
    if (!dailyData[date] && item.dt_txt.includes("12:00:00")) {
      dailyData[date] = item;
    }
  });

  Object.keys(dailyData).slice(0, 5).forEach(date => {
    const forecast = dailyData[date];
    const icon = `https://openweathermap.org/img/wn/${forecast.weather[0].icon}.png`;
    const tempSymbol = unit === "metric" ? "°C" : "°F";

    forecastBox.innerHTML += `
      <div class="forecast-day">
        <h4>${new Date(date).toLocaleDateString("en-IN", { weekday: 'short' })}</h4>
        <img src="${icon}" alt="${forecast.weather[0].description}" />
        <p>${forecast.main.temp_min.toFixed(0)}° / ${forecast.main.temp_max.toFixed(0)}${tempSymbol}</p>
      </div>
    `;
  });
}

function toggleDarkMode() {
  isDarkMode = !isDarkMode;
  document.body.classList.toggle("dark");

  const button = document.querySelector('.controls button:nth-child(1)');
  button.textContent = isDarkMode ? "☀️ Toggle Light Mode" : "🌙 Toggle Dark Mode";
}

function toggleUnit() {
  unit = unit === "metric" ? "imperial" : "metric";
  const button = document.querySelector('.controls button:nth-child(2)');
  button.textContent = unit === "metric" ? "🌡️ Switch to °F" : "🌡️ Switch to °C";
  getWeather(document.getElementById("cityInput").value.trim());
}

function getWeatherByLocation() {
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(async position => {
      const { latitude, longitude } = position.coords;
      const reverseGeocodeURL = `https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&appid=${apiKey}&units=${unit}`;
      try {
        showLoading(true);
        const res = await fetch(reverseGeocodeURL);
        showLoading(false);
        if (!res.ok) throw new Error("Failed to fetch location data");

        const data = await res.json();
        document.getElementById("cityInput").value = data.name;
        getWeather(data.name);
      } catch {
        showLoading(false);
        alert("Unable to fetch weather for your location.");
      }
    }, () => {
      alert("Geolocation permission denied or unavailable.");
    });
  } else {
    alert("Geolocation not supported.");
  }
}

function updateDateTime() {
  const now = new Date();
  const options = {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  };
  document.getElementById("datetime").textContent = now.toLocaleString("en-IN", options);
}

setInterval(updateDateTime, 1000);
updateDateTime();

// Enter key search
document.getElementById("cityInput").addEventListener("keypress", function (e) {
  if (e.key === "Enter") {
    getWeather();
  }
});

// Optional: load default city on start
// getWeather("Chennai");
