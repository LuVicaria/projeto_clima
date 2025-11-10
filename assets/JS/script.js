// script.js

const cityInput = document.getElementById("city-input");
const resultDiv = document.getElementById("weather-result");
const errorDiv = document.getElementById("error-message");
const form = document.getElementById("weather-form");

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const city = cityInput.value.trim();
  if (city) {
    getWeatherData(city);
  }
});

async function getWeatherData(cityName) {
  try {
    // Oculta erro e mostra resultado
    errorDiv.classList.add("hidden");
    resultDiv.classList.remove("hidden");

    // Etapa 1: Geocodificação
    const geoRes = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cityName)}&count=1`);
    const geoData = await geoRes.json();

    if (!geoData.results || geoData.results.length === 0) {
      throw new Error("Cidade não encontrada.");
    }

    const { latitude, longitude, name, country } = geoData.results[0];

    // Etapa 2: Consulta ao clima
    const weatherRes = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true`);
    const weatherData = await weatherRes.json();

    if (!weatherData.current_weather) {
      throw new Error("Dados climáticos indisponíveis.");
    }

    const { temperature, weathercode, windspeed, winddirection, time } = weatherData.current_weather;

    // Etapa 3: Formatação
    const date = new Date(time);
    const formattedDate = date.toLocaleDateString("pt-BR", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });

    const hour = date.getHours();
    document.body.classList.remove("day", "night");
    document.body.classList.add(hour >= 6 && hour < 18 ? "day" : "night");

    const weatherDescription = getWeatherDescription(weathercode);
    const weatherIcon = getWeatherIconClass(weathercode);

    // Exibir dados
    resultDiv.querySelector("#temperature").innerHTML = `🌡️ Temperatura: ${temperature}°C`;
    resultDiv.querySelector("#windspeed").innerHTML = `💨 Velocidade do vento: ${windspeed} km/h`;
    resultDiv.querySelector("#winddirection").innerHTML = `🧭 Direção do vento: ${winddirection}°`;
    resultDiv.querySelector("#weathercode").innerHTML = `<i class="wi ${weatherIcon}"></i> ${weatherDescription}`;
    resultDiv.querySelector("#weather-time").innerHTML = `📅 ${formattedDate} - ${hour}h`;
  } catch (error) {
    resultDiv.classList.add("hidden");
    errorDiv.classList.remove("hidden");
    console.error("Erro:", error.message);
  }
}

function getWeatherDescription(code) {
  const descriptions = {
    0: "Céu limpo",
    1: "Principalmente claro",
    2: "Parcialmente nublado",
    3: "Nublado",
    45: "Neblina",
    48: "Neblina com gelo",
    51: "Chuvisco leve",
    61: "Chuva leve",
    71: "Neve leve",
    80: "Pancadas de chuva",
    95: "Tempestade",
  };
  return descriptions[code] || "Clima desconhecido";
}

function getWeatherIconClass(code) {
  const icons = {
    0: "wi-day-sunny",
    1: "wi-day-sunny-overcast",
    2: "wi-day-cloudy",
    3: "wi-cloudy",
    45: "wi-fog",
    48: "wi-fog",
    51: "wi-sprinkle",
    61: "wi-rain",
    71: "wi-snow",
    80: "wi-showers",
    95: "wi-thunderstorm",
  };
  return icons[code] || "wi-na";
}
