const API_KEY = "55bf021ab0c1becc8a5762dcb722518b";
const BASE_URL = "https://api.openweathermap.org/data/2.5";

const form = document.getElementById("searchForm");
const cityInput = document.getElementById("cityInput");
const loader = document.getElementById("loader");
const errorEl = document.getElementById("error");

const currentWeather = document.getElementById("currentWeather");
const forecastEl = document.getElementById("forecast");

const cityNameEl = document.getElementById("cityName");
const conditionEl = document.getElementById("condition");
const tempEl = document.getElementById("temp");
const humidityEl = document.getElementById("humidity");
const windEl = document.getElementById("wind");
const iconEl = document.getElementById("weatherIcon");

/* -------------------- INITIAL LOAD -------------------- */
document.addEventListener("DOMContentLoaded", () => {
  cityInput.focus();
  detectLocation();

  const savedCity = localStorage.getItem("city");
  if (savedCity) fetchWeather(savedCity);
});

/* -------------------- FORM SUBMIT -------------------- */
form.addEventListener("submit", e => {
  e.preventDefault();
  const city = cityInput.value.trim().toLowerCase();
  if (!city) return;

  fetchWeather(city);
  localStorage.setItem("city", city);
  cityInput.value = "";
});

/* -------------------- GEO LOCATION -------------------- */
function detectLocation() {
  if (!navigator.geolocation) return;

  navigator.geolocation.getCurrentPosition(
    pos => fetchWeatherByCoords(pos.coords.latitude, pos.coords.longitude),
    () => console.log("Location access denied")
  );
}

async function fetchWeatherByCoords(lat, lon) {
  showLoader();
  try {
    const res = await fetch(
      `${BASE_URL}/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`
    );
    const data = await res.json();
    updateCurrentWeather(data);
  } catch {
    showError("Location weather unavailable");
  } finally {
    hideLoader();
  }
}

/* -------------------- FETCH WEATHER -------------------- */
async function fetchWeather(city) {
  showLoader();

  try {
    const weatherRes = await fetch(
      `${BASE_URL}/weather?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`
    );
    if (!weatherRes.ok) throw new Error();

    const weatherData = await weatherRes.json();

    const forecastRes = await fetch(
      `${BASE_URL}/forecast?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`
    );
    const forecastData = await forecastRes.json();

    updateCurrentWeather(weatherData);
    updateForecast(forecastData);
    hideError();
  } catch {
    showError("City not found");
  } finally {
    hideLoader();
  }
}

/* -------------------- UI UPDATE -------------------- */
function updateCurrentWeather(data) {
  currentWeather.classList.remove("hidden");

  cityNameEl.textContent = data.name;
  conditionEl.textContent = data.weather[0].description;
  humidityEl.textContent = `${data.main.humidity}%`;
  windEl.textContent = `${data.wind.speed} km/h`;
  iconEl.src = `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;

  animateTemperature(Math.round(data.main.temp));

  const weather = data.weather[0].main.toLowerCase();
  const isNight = data.dt < data.sys.sunrise || data.dt > data.sys.sunset;

  setBackground(weather, isNight);
  triggerWeatherEffect(weather);
}

function updateForecast(data) {
  forecastEl.innerHTML = "";

  const days = data.list.filter((_, i) => i % 8 === 0).slice(1, 6);
  days.forEach(day => {
    const card = document.createElement("div");
    card.className = "forecast-card";
    const date = new Date(day.dt_txt).toLocaleDateString("en-US", { weekday: "short" });

    card.innerHTML = `
      <p>${date}</p>
      <img src="https://openweathermap.org/img/wn/${day.weather[0].icon}@2x.png">
      <p>${Math.round(day.main.temp)}°</p>
    `;
    forecastEl.appendChild(card);
  });
}

/* -------------------- TEMP ANIMATION -------------------- */
function animateTemperature(target) {
  const start = performance.now();
  const duration = 800;

  function animate(time) {
    const progress = Math.min((time - start) / duration, 1);
    tempEl.textContent = Math.round(progress * target);
    if (progress < 1) requestAnimationFrame(animate);
  }
  requestAnimationFrame(animate);
}

/* -------------------- BACKGROUND + EFFECTS -------------------- */
function setBackground(weather, isNight) {
  document.body.className = "";
  if (weather.includes("rain")) document.body.classList.add("rain-bg");
  else if (weather.includes("snow")) document.body.classList.add("snow-bg");
  else if (isNight) document.body.classList.add("night-bg");
  else document.body.classList.add("clear-bg");
}

function triggerWeatherEffect(weather) {
  document.querySelectorAll(".rain, .snow").forEach(el => el.remove());

  if (weather.includes("rain")) createRain();
  if (weather.includes("snow")) createSnow();
}

function createRain() {
  for (let i = 0; i < 60; i++) {
    const drop = document.createElement("div");
    drop.className = "rain";
    drop.style.left = Math.random() * 100 + "vw";
    drop.style.animationDuration = Math.random() + 0.5 + "s";
    document.querySelector(".weather-effects").appendChild(drop);

  }
}

function createSnow() {
  for (let i = 0; i < 40; i++) {
    const flake = document.createElement("div");
    flake.className = "snow";
    flake.style.left = Math.random() * 100 + "vw";
    flake.style.animationDuration = Math.random() * 3 + 2 + "s";
    document.body.appendChild(flake);
  }
}

/* -------------------- HELPERS -------------------- */
function showLoader() { loader.classList.remove("hidden"); }
function hideLoader() { loader.classList.add("hidden"); }
function showError(msg) { errorEl.textContent = msg; errorEl.classList.remove("hidden"); }
function hideError() { errorEl.classList.add("hidden"); }
