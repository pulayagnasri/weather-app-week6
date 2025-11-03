const apiKey = "https://api.open-meteo.com/v1/forecast"; // Free weather API

const cityInput = document.getElementById("cityInput");
const getWeatherBtn = document.getElementById("getWeather");
const weatherResult = document.getElementById("weatherResult");
const errorMsg = document.getElementById("error");

// Fetch latitude and longitude using Open-Meteo’s geocoding API
async function getCoordinates(city) {
  const response = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${city}`);
  const data = await response.json();
  if (!data.results || data.results.length === 0) throw new Error("City not found");
  const { latitude, longitude, name, country } = data.results[0];
  return { latitude, longitude, name, country };
}

// Fetch weather using coordinates
async function getWeatherData(latitude, longitude) {
  const response = await fetch(`${apiKey}?latitude=${latitude}&longitude=${longitude}&current_weather=true`);
  const data = await response.json();
  return data.current_weather;
}

// Display weather info
function displayWeather(weather, city, country) {
  weatherResult.innerHTML = `
    <h3>${city}, ${country}</h3>
    <p>🌡️ Temperature: ${weather.temperature}°C</p>
    <p>💨 Wind Speed: ${weather.windspeed} km/h</p>
  `;
}

// Handle button click
getWeatherBtn.addEventListener("click", async () => {
  const city = cityInput.value.trim();
  if (city === "") {
    errorMsg.textContent = "Please enter a city name!";
    return;
  }

  errorMsg.textContent = "";
  weatherResult.innerHTML = "Loading...";

  try {
    const { latitude, longitude, name, country } = await getCoordinates(city);
    const weather = await getWeatherData(latitude, longitude);
    displayWeather(weather, name, country);

    // Save city in localStorage
    localStorage.setItem("lastCity", city);
  } catch (error) {
    errorMsg.textContent = "City not found or network error.";
    weatherResult.innerHTML = "";
  }
});

// Load last searched city on page load
window.addEventListener("load", async () => {
  const lastCity = localStorage.getItem("lastCity");
  if (lastCity) {
    cityInput.value = lastCity;
    const { latitude, longitude, name, country } = await getCoordinates(lastCity);
    const weather = await getWeatherData(latitude, longitude);
    displayWeather(weather, name, country);
  }
});
