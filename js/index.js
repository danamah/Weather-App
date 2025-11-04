// *select html element
var todayContainer = document.querySelector("#today");
var tomorrowContainer = document.querySelector("#tomorrow");
var dayAfterTomorrowContainer = document.querySelector("#day-after-tomorrow");
var searchBar = document.querySelector("#searchBar");
// * myApiKey
var apiKey = "9b621feae88a4d9780f150917250311";

// &Geolocation function
function getUserLocation() {
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(success, error);
  } else {
    Swal.fire({
      icon: "error",
      title: "Oops...",
      text: "Unsupported Geolocation!",
      footer: '<a href="#">Why do I have this issue?</a>',
    });
    getWeatherByCity("London"); // fallback to london
  }
}
// & successfully get Geolocation
// ==> those are GeolocationCoordinates (lat => Latitude && lon => Longitude)
function success(position) {
  const lat = position.coords.latitude;
  const lon = position.coords.longitude;
  getWeather(`${lat},${lon}`);
}
// & fail to get Geolocation
function error() {
  console.error("لم يتم الحصول على الموقع، استخدام fallback");
  Swal.fire({
    title: "Location?",
    text: "We couldn't find your location?",
    icon: "question",
  });
  getWeatherByCity("London"); // fallback
}
// & function to find weather using city name
function getWeatherByCity(city) {
  getWeather(city);
}
// & main function to find weather data
function getWeather(q) {
  const request = new XMLHttpRequest();
  request.open(
    "GET",
    `https://api.weatherapi.com/v1/forecast.json?key=${apiKey}&q=${q}&days=3&aqi=no&alerts=no`
  );
  request.send();

  request.addEventListener("readystatechange", function () {
    if (request.readyState === 4 && request.status === 200) {
      const data = JSON.parse(request.responseText);
      displayToday(data);
      displayTomorrow(data);
      displayDayAfterTomorrow(data);
    } else if (request.readyState === 4) {
      Swal.fire({
        icon: "error",
        title: "Oops...",
        text: "Something went wrong! We couldn't find this city try another one",
      });
    }
  });
}
// & date function
function getDayName(dateString) {
  const date = new Date(dateString);
  return date.toLocaleString("en-US", { weekday: "long" }); // Wednesday
}
// & todayData
function displayToday(data) {
  const today = data.current;
  const location = data.location.name;
  const condition = today.condition.text;
  const icon = `https:${today.condition.icon}`;
  const temp = today.temp_c;
  const precip = today.precip_mm;
  const wind = today.wind_kph;
  const windDir = today.wind_dir;

  const todayDate = new Date().toLocaleString("en-US", {
    month: "long",
    day: "numeric",
  });
  const dayName = getDayName(data.location.localtime);

  todayContainer.innerHTML = `
    <div class="day">
      <p>${dayName}</p>
      <p>${todayDate}</p>
    </div>
    <div class="info text-white px-3 py-2">
      <p>${location}</p>
      <h1>${temp}°C</h1>
      <div class="icon my-3">
        <img src="${icon}" alt="${condition}" />
      </div>
      <p class="my-2">${condition}</p>
      <ul class="list-unstyled d-flex">
        <li class="me-3">
          <img class="me-2" src="./images/icon-umberella@2x.png" alt="" />
          ${precip} mm
        </li>
        <li class="me-3">
          <img class="me-2" src="./images/icon-wind@2x.png" alt="" />
          ${wind} km/h
        </li>
        <li class="me-3">
          <img class="me-2" src="./images/icon-compass@2x.png" alt="" />
          ${windDir}
        </li>
      </ul>
    </div>
  `;
}

// & tomorrow Data
function displayTomorrow(data) {
  const tomorrow = data.forecast.forecastday[1];
  const maxTemp = tomorrow.day.maxtemp_c;
  const minTemp = tomorrow.day.mintemp_c;
  const condition = tomorrow.day.condition.text;
  const icon = `https:${tomorrow.day.condition.icon}`;
  const dayName = getDayName(tomorrow.date);

  tomorrowContainer.innerHTML = `
    <div class="day">
      <p>${dayName}</p>
    </div>
    <img class="my-3" src="${icon}" alt="${condition}" />
    <p>Max: ${maxTemp}°C</p>
    <p>Min: ${minTemp}°C</p>
    <p>${condition}</p>
  `;
}

// &day after tomorrowData
function displayDayAfterTomorrow(data) {
  const dayAfter = data.forecast.forecastday[2];
  const maxTemp = dayAfter.day.maxtemp_c;
  const minTemp = dayAfter.day.mintemp_c;
  const condition = dayAfter.day.condition.text;
  const icon = `https:${dayAfter.day.condition.icon}`;
  const dayName = getDayName(dayAfter.date);

  dayAfterTomorrowContainer.innerHTML = `
    <div class="day">
      <p>${dayName}</p>
    </div>
    <img class="my-3" src="${icon}" alt="${condition}" />
    <p>Max: ${maxTemp}°C</p>
    <p>Min: ${minTemp}°C</p>
    <p>${condition}</p>
  `;
}
// & ======= RealTime Search Function ==========
let searchTimeout;
searchBar.addEventListener("input", function () {
  clearTimeout(searchTimeout);
  const query = this.value.trim();

  // ignore short input
  if (query.length < 2) return;

  // delay requests 500ms
  searchTimeout = setTimeout(() => {
    getWeather(query);
  }, 500);
});
// *start get location when loading
window.addEventListener("load", getUserLocation);
