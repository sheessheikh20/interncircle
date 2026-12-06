(() => {
  const GEOCODING_API = "https://geocoding-api.open-meteo.com/v1/search";
  const FORECAST_API = "https://api.open-meteo.com/v1/forecast";
  const LAST_CITY_KEY = "skycast-last-city";
  const RECENT_KEY = "skycast-recent-cities";
  const THEME_KEY = "skycast-theme";
  const DEFAULT_CITIES = ["Pune", "London", "Tokyo", "New York"];

  const root = document.documentElement;
  const form = document.getElementById("search-form");
  const cityInput = document.getElementById("city-input");
  const searchBtn = document.getElementById("search-btn");
  const geoBtn = document.getElementById("geo-btn");
  const statusEl = document.getElementById("status");
  const currentCard = document.getElementById("current-weather");
  const forecastHeading = document.getElementById("forecast-heading");
  const forecastGrid = document.getElementById("forecast-grid");
  const quickCitiesEl = document.getElementById("quick-cities");
  const unitCBtn = document.getElementById("unit-c");
  const unitFBtn = document.getElementById("unit-f");
  const themeToggle = document.getElementById("theme-toggle");

  let unit = "C";
  let lastPayload = null;

  // --------------------------------------------------------------------------
  // WMO Weather Code Map (Emoji-Free Labels + Icon Keys)
  // --------------------------------------------------------------------------
  const WEATHER_CODES = {
    0: { label: "Clear", icon: "sun" },
    1: { label: "Mainly Clear", icon: "sun" },
    2: { label: "Partly Cloudy", icon: "cloud-sun" },
    3: { label: "Cloudy", icon: "cloud" },
    45: { label: "Fog", icon: "cloud" },
    48: { label: "Rime Fog", icon: "cloud" },
    51: { label: "Light Drizzle", icon: "rain" },
    53: { label: "Drizzle", icon: "rain" },
    55: { label: "Dense Drizzle", icon: "rain" },
    61: { label: "Light Rain", icon: "rain" },
    63: { label: "Rain", icon: "rain" },
    65: { label: "Heavy Rain", icon: "rain" },
    71: { label: "Light Snow", icon: "snow" },
    73: { label: "Snow", icon: "snow" },
    75: { label: "Heavy Snow", icon: "snow" },
    80: { label: "Rain Showers", icon: "rain" },
    81: { label: "Showers", icon: "rain" },
    82: { label: "Heavy Showers", icon: "rain" },
    95: { label: "Thunderstorm", icon: "bolt" },
    96: { label: "Thunderstorm", icon: "bolt" },
    99: { label: "Severe Storm", icon: "bolt" }
  };

  function describeCode(code) {
    return WEATHER_CODES[code] || { label: "Cloudy", icon: "cloud" };
  }

  function createWeatherSvg(iconKey, size) {
    const svgNS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("width", String(size));
    svg.setAttribute("height", String(size));
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "2");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("aria-hidden", "true");

    const paths = {
      sun: [
        ["circle", { cx: "12", cy: "12", r: "4" }],
        ["path", { d: "M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" }]
      ],
      "cloud-sun": [
        ["path", { d: "M12 2v2M4.93 4.93l1.41 1.41M20 12h2M19.07 4.93l-1.41 1.41M15.95 11.65A4 4 0 0 0 9.5 9.1" }],
        ["path", { d: "M17.5 19H7a4 4 0 0 1-.4-7.98 5.5 5.5 0 0 1 10.6-1.4A3.5 3.5 0 0 1 17.5 19Z" }]
      ],
      cloud: [
        ["path", { d: "M17.5 19H7a4 4 0 0 1-.4-7.98 5.5 5.5 0 0 1 10.6-1.4A3.5 3.5 0 0 1 17.5 19Z" }]
      ],
      rain: [
        ["path", { d: "M17.5 16H7a4 4 0 0 1-.4-7.98 5.5 5.5 0 0 1 10.6-1.4A3.5 3.5 0 0 1 17.5 16Z" }],
        ["path", { d: "M8 19v2M12 19v2M16 19v2" }]
      ],
      snow: [
        ["path", { d: "M17.5 16H7a4 4 0 0 1-.4-7.98 5.5 5.5 0 0 1 10.6-1.4A3.5 3.5 0 0 1 17.5 16Z" }],
        ["path", { d: "M8 19h.01M12 20h.01M16 19h.01" }]
      ],
      bolt: [
        ["path", { d: "M17.5 16H7a4 4 0 0 1-.4-7.98 5.5 5.5 0 0 1 10.6-1.4A3.5 3.5 0 0 1 17.5 16Z" }],
        ["path", { d: "M13 14l-2 4h3l-2 4" }]
      ]
    };

    (paths[iconKey] || paths.cloud).forEach(([tag, attrs]) => {
      const el = document.createElementNS(svgNS, tag);
      Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
      svg.appendChild(el);
    });

    return svg;
  }

  // --------------------------------------------------------------------------
  // Temperature Conversion & Status Helpers
  // --------------------------------------------------------------------------
  function formatTemp(celsius) {
    if (unit === "F") {
      return `${Math.round((celsius * 9) / 5 + 32)}°F`;
    }
    return `${Math.round(celsius)}°C`;
  }

  function setStatus(message, type = "") {
    statusEl.textContent = message;
    statusEl.className = `status-bar mono${type ? ` is-${type}` : ""}`;
  }

  function setLoading(isLoading) {
    searchBtn.disabled = isLoading;
    geoBtn.disabled = isLoading;
    searchBtn.textContent = isLoading ? "Loading..." : "Search";
  }

  // --------------------------------------------------------------------------
  // Open-Meteo Fetch API Calls
  // --------------------------------------------------------------------------
  async function findCity(name) {
    const url = `${GEOCODING_API}?count=1&name=${encodeURIComponent(name)}`;
    let res;
    try {
      res = await fetch(url);
    } catch {
      throw new Error("Network problem. Please check your connection and try again.");
    }
    if (!res.ok) {
      throw new Error("The search service is not responding.");
    }
    const data = await res.json();
    if (!data.results || !data.results.length) {
      throw new Error("City not found. Try checking the spelling.");
    }
    const c = data.results[0];
    return {
      name: c.name,
      country: c.country || "",
      lat: c.latitude,
      lon: c.longitude
    };
  }

  async function getWeather(lat, lon) {
    const url =
      `${FORECAST_API}?latitude=${encodeURIComponent(lat)}&longitude=${encodeURIComponent(lon)}` +
      "&current=temperature_2m,relative_humidity_2m,apparent_temperature,wind_speed_10m,weather_code" +
      "&daily=weather_code,temperature_2m_max,temperature_2m_min" +
      "&forecast_days=5&timezone=auto";

    let res;
    try {
      res = await fetch(url);
    } catch {
      throw new Error("Network problem. Could not reach the weather service.");
    }
    if (!res.ok) {
      throw new Error("Could not load the forecast.");
    }
    return res.json();
  }

  // --------------------------------------------------------------------------
  // Render Current Weather & 5-Day Forecast (Safe DOM + textContent)
  // --------------------------------------------------------------------------
  function renderWeather(city, weather) {
    lastPayload = { city, weather };
    const cur = weather.current;
    const info = describeCode(cur.weather_code);

    currentCard.innerHTML = "";

    const mainWrap = document.createElement("div");
    mainWrap.className = "current-main";

    const iconWrap = document.createElement("div");
    iconWrap.className = "weather-svg-wrap";
    iconWrap.appendChild(createWeatherSvg(info.icon, 40));

    const textWrap = document.createElement("div");
    const cityHeading = document.createElement("h2");
    cityHeading.className = "current-city";
    cityHeading.textContent = city.country ? `${city.name}, ${city.country}` : city.name;

    const condEl = document.createElement("p");
    condEl.className = "current-condition";
    condEl.textContent = info.label;

    const tempEl = document.createElement("p");
    tempEl.className = "current-temp";
    tempEl.textContent = formatTemp(cur.temperature_2m);

    textWrap.append(cityHeading, condEl, tempEl);
    mainWrap.append(iconWrap, textWrap);

    const metricsWrap = document.createElement("div");
    metricsWrap.className = "current-metrics";

    const metrics = [
      ["Feels Like", formatTemp(cur.apparent_temperature)],
      ["Humidity", `${cur.relative_humidity_2m}%`],
      ["Wind", `${Math.round(cur.wind_speed_10m)} km/h`]
    ];

    metrics.forEach(([label, val]) => {
      const box = document.createElement("div");
      box.className = "metric-box";
      const lbl = document.createElement("span");
      lbl.className = "metric-label";
      lbl.textContent = label;
      const value = document.createElement("span");
      value.className = "metric-value";
      value.textContent = val;
      box.append(lbl, value);
      metricsWrap.appendChild(box);
    });

    currentCard.append(mainWrap, metricsWrap);
    currentCard.hidden = false;

    // 5-Day Forecast
    forecastGrid.innerHTML = "";
    const days = weather.daily.time;
    const maxTemps = weather.daily.temperature_2m_max;
    const minTemps = weather.daily.temperature_2m_min;
    const codes = weather.daily.weather_code;

    days.forEach((dateStr, idx) => {
      const dayInfo = describeCode(codes[idx]);
      const card = document.createElement("article");
      card.className = "forecast-card";

      const dayEl = document.createElement("p");
      dayEl.className = "forecast-day";
      const dateObj = new Date(`${dateStr}T00:00:00`);
      dayEl.textContent = dateObj.toLocaleDateString(undefined, {
        weekday: "short",
        month: "short",
        day: "numeric"
      });

      const fIcon = document.createElement("div");
      fIcon.className = "forecast-icon";
      fIcon.appendChild(createWeatherSvg(dayInfo.icon, 24));

      const fCond = document.createElement("p");
      fCond.className = "forecast-cond";
      fCond.textContent = dayInfo.label;

      const fTemps = document.createElement("p");
      fTemps.className = "forecast-temps";
      const hi = document.createElement("span");
      hi.textContent = formatTemp(maxTemps[idx]);
      const sep = document.createTextNode(" / ");
      const lo = document.createElement("span");
      lo.className = "temp-low";
      lo.textContent = formatTemp(minTemps[idx]);
      fTemps.append(hi, sep, lo);

      card.append(dayEl, fIcon, fCond, fTemps);
      forecastGrid.appendChild(card);
    });

    forecastHeading.hidden = false;
  }

  // --------------------------------------------------------------------------
  // Recent / Quick Cities in LocalStorage
  // --------------------------------------------------------------------------
  function getRecentCities() {
    try {
      const parsed = JSON.parse(localStorage.getItem(RECENT_KEY));
      return Array.isArray(parsed) && parsed.length ? parsed : DEFAULT_CITIES;
    } catch {
      return DEFAULT_CITIES;
    }
  }

  function saveRecentCity(cityName) {
    localStorage.setItem(LAST_CITY_KEY, cityName);
    const list = getRecentCities().filter(
      (c) => c.toLowerCase() !== cityName.toLowerCase()
    );
    list.unshift(cityName);
    localStorage.setItem(RECENT_KEY, JSON.stringify(list.slice(0, 5)));
    renderQuickCities();
  }

  function renderQuickCities() {
    quickCitiesEl.innerHTML = "";
    getRecentCities().forEach((name) => {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "city-chip";
      chip.textContent = name;
      chip.addEventListener("click", () => loadCityWeather(name));
      quickCitiesEl.appendChild(chip);
    });
  }

  // --------------------------------------------------------------------------
  // Search & Geolocation Flows
  // --------------------------------------------------------------------------
  async function loadCityWeather(rawName) {
    const name = rawName.trim();
    if (!name) {
      setStatus("Please enter a city name.", "error");
      cityInput.focus();
      return;
    }

    setLoading(true);
    setStatus(`Loading weather for ${name}...`, "loading");

    try {
      const city = await findCity(name);
      const weather = await getWeather(city.lat, city.lon);
      renderWeather(city, weather);
      saveRecentCity(city.name);
      cityInput.value = city.name;
      setStatus(`Updated live forecast for ${city.name}`);
    } catch (err) {
      setStatus(err.message, "error");
    } finally {
      setLoading(false);
    }
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    loadCityWeather(cityInput.value);
  });

  geoBtn.addEventListener("click", () => {
    if (!navigator.geolocation) {
      setStatus("Geolocation is not supported by your browser.", "error");
      return;
    }
    setLoading(true);
    setStatus("Detecting your location...", "loading");

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const { latitude, longitude } = pos.coords;
          const weather = await getWeather(latitude, longitude);
          const city = {
            name: "Your Location",
            country: `${latitude.toFixed(2)}, ${longitude.toFixed(2)}`,
            lat: latitude,
            lon: longitude
          };
          renderWeather(city, weather);
          setStatus("Showing live forecast for your current location");
        } catch (err) {
          setStatus(err.message, "error");
        } finally {
          setLoading(false);
        }
      },
      () => {
        setLoading(false);
        setStatus("Location permission denied. Search a city manually.", "error");
      }
    );
  });

  // --------------------------------------------------------------------------
  // °C / °F Unit Toggle & Theme Toggle
  // --------------------------------------------------------------------------
  function setUnit(nextUnit) {
    unit = nextUnit;
    unitCBtn.classList.toggle("active", unit === "C");
    unitCBtn.setAttribute("aria-pressed", String(unit === "C"));
    unitFBtn.classList.toggle("active", unit === "F");
    unitFBtn.setAttribute("aria-pressed", String(unit === "F"));
    if (lastPayload) {
      renderWeather(lastPayload.city, lastPayload.weather);
    }
  }

  unitCBtn.addEventListener("click", () => setUnit("C"));
  unitFBtn.addEventListener("click", () => setUnit("F"));

  const savedTheme = localStorage.getItem(THEME_KEY);
  if (savedTheme === "light" || savedTheme === "dark") {
    root.setAttribute("data-theme", savedTheme);
  }

  themeToggle.addEventListener("click", () => {
    const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    localStorage.setItem(THEME_KEY, next);
    themeToggle.setAttribute(
      "aria-label",
      next === "dark" ? "Switch to light mode" : "Switch to dark mode"
    );
  });

  // --------------------------------------------------------------------------
  // Startup: Render Quick Cities & Load Last Searched City
  // --------------------------------------------------------------------------
  renderQuickCities();
  const savedCity = localStorage.getItem(LAST_CITY_KEY) || "Pune";
  loadCityWeather(savedCity);
})();
