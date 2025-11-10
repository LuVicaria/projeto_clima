document.addEventListener("DOMContentLoaded", function () {
  document.getElementById("weather-form").addEventListener("submit", async function (event) {
    event.preventDefault();

    const city = document.getElementById("city-input").value.trim();
    const weatherResult = document.getElementById("weather-result");
    const errorMessage = document.getElementById("error-message");

    weatherResult.classList.add("hidden");
    errorMessage.classList.add("hidden");

    try {
      // Etapa 1: Buscar coordenadas da cidade
      const geoResponse = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`);
      const geoData = await geoResponse.json();

      if (!geoData.results || geoData.results.length === 0) {
        errorMessage.classList.remove("hidden");
        return;
      }

      const { latitude, longitude } = geoData.results[0];

      // Etapa 2: Buscar dados climáticos
      const weatherResponse = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true`);
      const weatherData = await weatherResponse.json();

      const current = weatherData.current_weather;

      // Etapa 3: Exibir os dados no Frontend
      document.getElementById("temperature").textContent = `Temperatura: ${current.temperature} °C`;
      document.getElementById("windspeed").textContent = `Vento: ${current.windspeed} km/h`;
      document.getElementById("winddirection").textContent = `Direção do vento: ${current.winddirection}°`;
      document.getElementById("weathercode").textContent = `Código do clima: ${current.weathercode}`;
      document.getElementById("weather-time").textContent = `Horário da medição: ${current.time}`;

      weatherResult.classList.remove("hidden");
    } catch (error) {
      console.error("Erro ao buscar dados:", error);
      errorMessage.classList.remove("hidden");
    }
  });
});
