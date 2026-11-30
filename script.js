const apiKey = "d2986479a1e14148a7d171927261401";

let map;
let marker;

// Search weather by city name
function getWeather() {
  const city = document.getElementById("cityInput").value;

  if (city === "") {
    alert("Please enter a city name");
    return;
  }

  fetch(`https://api.weatherapi.com/v1/current.json?key=${apiKey}&q=${city}`)
    .then(res => res.json())
    .then(data => {
      updateWeatherUI(data);

      showLeafletMap(
        data.location.lat,
        data.location.lon,
        data.location.name,
        data.current.temp_c
      );
    })
    .catch(err => {
      alert("City not found!");
      console.log(err);
    });
}

// Update weather details on UI
function updateWeatherUI(data) {
  document.getElementById("cityName").innerText = data.location.name;

  document.getElementById("temperature").innerText =
    `🌡️ Temperature: ${data.current.temp_c} °C`;

  document.getElementById("condition").innerText =
    `🌤️ Condition: ${data.current.condition.text}`;

  document.getElementById("humidity").innerText =
    `💧 Humidity: ${data.current.humidity}%`;

  document.getElementById("wind").innerText =
    `💨 Wind: ${data.current.wind_kph} km/h`;

  document.getElementById("weatherIcon").src =
    "https:" + data.current.condition.icon;
}

// Show Leaflet map and marker
function showLeafletMap(lat, lon, city, temp) {

  if (!map) {
    map = L.map('map').setView([lat, lon], 10);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(map);

    enableMapClickWeather(); // Enable village/town weather
  } else {
    map.setView([lat, lon], 10);
  }

  if (marker) {
    marker.remove();
  }

  marker = L.marker([lat, lon]).addTo(map)
    .bindPopup(`<b>${city}</b><br>Temp: ${temp}°C`)
    .openPopup();
}

// Click anywhere on map to see weather (Village / Town / Any place)
function enableMapClickWeather() {
  map.on('click', function (e) {
    const lat = e.latlng.lat;
    const lon = e.latlng.lng;

    fetch(`https://api.weatherapi.com/v1/current.json?key=${apiKey}&q=${lat},${lon}`)
      .then(res => res.json())
      .then(data => {
        L.popup()
          .setLatLng([lat, lon])
          .setContent(`
            <b>Place:</b> ${data.location.name || "Unknown"}<br>
            🌡️ Temp: ${data.current.temp_c}°C<br>
            🌤️ ${data.current.condition.text}<br>
            💧 Humidity: ${data.current.humidity}%
          `)
          .openOn(map);
      })
      .catch(err => {
        console.log("Weather not available for this place", err);
      });
  });
}
