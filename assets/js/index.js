const KEY = "DEMO_KEY";
const APOD_URL = "https://api.nasa.gov/planetary/apod";
const PLANETS_URL =
  "https://solar-system-opendata-proxy.vercel.app/api/planets";
const LAUNCHES_URL = "https://lldev.thespacedevs.com/2.3.0/launches/upcoming/";
const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
const COLORS = {
  mercury: "#eab308",
  venus: "#f97316",
  earth: "#3b82f6",
  mars: "#ef4444",
  jupiter: "#fb923c",
  saturn: "#facc15",
  uranus: "#06b6d4",
  neptune: "#2563eb",
};
const IMAGES = {
  mercury: "./assets/imgs/mercury.png",
  venus: "./assets/imgs/venus.png",
  earth: "./assets/imgs/earth.png",
  mars: "./assets/imgs/mars.png",
  jupiter: "./assets/imgs/jupiter.png",
  saturn: "./assets/imgs/saturn.png",
  uranus: "./assets/imgs/uranus.png",
  neptune: "./assets/imgs/neptune.png",
};

let planetsList = [];

function showSection(name) {
  document
    .querySelectorAll(".app-section")
    .forEach((section) => section.classList.add("hidden"));
  document.getElementById(name).classList.remove("hidden");
  document.querySelectorAll(".nav-link").forEach((link) => {
    if (link.dataset.section === name) {
      link.classList.add("bg-blue-500/10", "text-blue-400");
      link.classList.remove("text-slate-300", "hover:bg-slate-800");
    } else {
      link.classList.remove("bg-blue-500/10", "text-blue-400");
      link.classList.add("text-slate-300", "hover:bg-slate-800");
    }
  });
  window.scrollTo(0, 0);
}

function loadApod(date) {
  let link = APOD_URL + "?api_key=" + KEY;
  if (date) {
    link = link + "&date=" + date;
  }
  const box = document.getElementById("apod-image-container");
  box.innerHTML = `<div class="text-center"><i class="fas fa-spinner fa-spin text-4xl text-blue-400 mb-4"></i><p class="text-slate-400">Loading today's image...</p></div>`;
  document.getElementById("apod-title").textContent = "Loading...";
  document.getElementById("apod-explanation").textContent = "Loading...";
  document.getElementById("apod-date-detail").textContent = "-";
  document.getElementById("apod-date-info").textContent = "-";
  document.getElementById("apod-media-type").textContent = "-";
  document.getElementById("apod-copyright").classList.add("hidden");

  fetch(link)
    .then((res) => res.json())
    .then((data) => {
      const d = new Date(data.date + "T00:00:00");
      const text =
        MONTHS[d.getMonth()] + " " + d.getDate() + ", " + d.getFullYear();
      document.getElementById("apod-date").textContent =
        "Astronomy Picture of the Day - " + text;
      document.getElementById("apod-date-detail").innerHTML =
        `<i class="far fa-calendar mr-2"></i>` + text;
      document.getElementById("apod-date-info").textContent = text;
      document.getElementById("apod-title").textContent = data.title;
      document.getElementById("apod-explanation").textContent =
        data.explanation;
      document.getElementById("apod-media-type").textContent =
        data.media_type === "image" ? "Image" : "Video";
      if (data.copyright) {
        document.getElementById("apod-copyright").textContent =
          "© " + data.copyright;
        document.getElementById("apod-copyright").classList.remove("hidden");
      }
      if (data.media_type === "video") {
        box.innerHTML = `<iframe src="${data.url}" class="w-full h-full" frameborder="0" allowfullscreen></iframe>`;
      } else {
        const big = data.hdurl ? data.hdurl : data.url;
        box.innerHTML = `<img class="w-full h-full object-cover" src="${data.url}" alt="${data.title}" />
        <div class="absolute inset-0 bg-linear-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity"><div class="absolute bottom-6 left-6 right-6"><a href="${big}" target="_blank" class="block w-full py-3 bg-white/10 backdrop-blur-md rounded-lg font-semibold hover:bg-white/20 transition-colors text-center"><i class="fas fa-expand mr-2"></i>View Full Resolution</a></div></div>`;
      }
    })
    .catch(() => {
      box.innerHTML = `<div class="text-center"><i class="fas fa-exclamation-triangle text-4xl text-red-400 mb-4"></i><p class="text-slate-400">Failed to load today's image</p><p class="text-slate-500 text-sm mt-2">Please try again later</p></div>`;
      document.getElementById("apod-date").textContent =
        "Astronomy Picture of the Day - not available";
      document.getElementById("apod-title").textContent = "Not available";
      document.getElementById("apod-explanation").textContent =
        "Couldn't load this picture from NASA. Check your connection and try again.";
    });
}

function showFeatured(launch) {
  const d = new Date(launch.net);
  const day = MONTHS[d.getMonth()] + " " + d.getDate() + ", " + d.getFullYear();
  let h = d.getUTCHours();
  let suffix = h >= 12 ? "PM" : "AM";
  if (h > 12) {
    h = h - 12;
  }
  const time =
    (h < 10 ? "0" + h : h) +
    ":" +
    (d.getUTCMinutes() < 10 ? "0" : "") +
    d.getUTCMinutes() +
    " " +
    suffix +
    " UTC";
  const days = Math.ceil((d - new Date()) / (1000 * 60 * 60 * 24));
  let badge = "bg-blue-500/20 text-blue-400";
  if (launch.status.abbrev === "Go" || launch.status.abbrev === "Success") {
    badge = "bg-green-500/20 text-green-400";
  }
  if (launch.status.abbrev === "TBD" || launch.status.abbrev === "TBC") {
    badge = "bg-yellow-500/20 text-yellow-400";
  }
  if (launch.status.abbrev === "Hold") {
    badge = "bg-red-500/20 text-red-400";
  }
  const provider = launch.launch_service_provider
    ? launch.launch_service_provider.name
    : "Unknown";
  const rocket = launch.rocket.configuration
    ? launch.rocket.configuration.name
    : "N/A";
  const place = launch.pad.location ? launch.pad.location.name : "Unknown";
  const country = launch.pad.location.country
    ? launch.pad.location.country.name
    : "Unknown";
  const about = launch.mission.description
    ? launch.mission.description
    : "Mission details will be available closer to launch date.";
  const photo = launch.image.image_url;

  document.getElementById("featured-launch").innerHTML = `
    <div class="relative bg-slate-800/30 border border-slate-700 rounded-3xl overflow-hidden group hover:border-blue-500/50 transition-all">
      <div class="absolute inset-0 bg-linear-to-r from-blue-500/10 via-purple-500/10 to-pink-500/10 opacity-0 group-hover:opacity-100 transition-opacity"></div>
      <div class="relative grid grid-cols-1 lg:grid-cols-2 gap-6 p-8"><div class="flex flex-col justify-between"><div>
        <div class="flex items-center gap-3 mb-4"><span class="px-4 py-1.5 bg-blue-500/20 text-blue-400 rounded-full text-sm font-semibold flex items-center gap-2"><i class="fas fa-star"></i>Featured Launch</span><span class="px-4 py-1.5 rounded-full text-sm font-semibold ${badge}">${launch.status.abbrev}</span></div>
        <h3 class="text-3xl font-bold mb-3 leading-tight">${launch.name}</h3>
        <div class="flex flex-col xl:flex-row xl:items-center gap-4 mb-6 text-slate-400"><div class="flex items-center gap-2"><i class="fas fa-building"></i><span>${provider}</span></div><div class="flex items-center gap-2"><i class="fas fa-rocket"></i><span>${rocket}</span></div></div>
        ${days > 0 ? `<div class="inline-flex items-center gap-3 px-6 py-3 bg-linear-to-r from-blue-500/20 to-purple-500/20 rounded-xl mb-6"><i class="fas fa-clock text-2xl text-blue-400"></i><div><p class="text-2xl font-bold text-blue-400">${days}</p><p class="text-xs text-slate-400">Days Until Launch</p></div></div>` : ""}
        <div class="grid xl:grid-cols-2 gap-4 mb-6">
          <div class="bg-slate-900/50 rounded-xl p-4"><p class="text-xs text-slate-400 mb-1 flex items-center gap-2"><i class="fas fa-calendar"></i>Launch Date</p><p class="font-semibold">${day}</p></div><div class="bg-slate-900/50 rounded-xl p-4"><p class="text-xs text-slate-400 mb-1 flex items-center gap-2"><i class="fas fa-clock"></i>Launch Time</p><p class="font-semibold">${time}</p></div>
          <div class="bg-slate-900/50 rounded-xl p-4"><p class="text-xs text-slate-400 mb-1 flex items-center gap-2"><i class="fas fa-map-marker-alt"></i>Location</p><p class="font-semibold text-sm">${place}</p></div><div class="bg-slate-900/50 rounded-xl p-4"><p class="text-xs text-slate-400 mb-1 flex items-center gap-2"><i class="fas fa-globe"></i>Country</p><p class="font-semibold">${country}</p></div>
        </div>
        <p class="text-slate-300 leading-relaxed mb-6">${about}</p></div>
        <div class="flex flex-col md:flex-row gap-3"><button class="flex-1 self-start md:self-center px-6 py-3 bg-blue-500 rounded-xl hover:bg-blue-600 transition-colors font-semibold flex items-center justify-center gap-2"><i class="fas fa-info-circle"></i>View Full Details</button>
          <div class="icons self-end md:self-center flex gap-3"><button class="px-4 py-3 bg-slate-700 rounded-xl hover:bg-slate-600 transition-colors"><i class="far fa-heart"></i></button><button class="px-4 py-3 bg-slate-700 rounded-xl hover:bg-slate-600 transition-colors"><i class="fas fa-bell"></i></button></div>
        </div>
      </div>
      <div class="relative">${photo ? `<div class="relative h-full min-h-[400px] rounded-2xl overflow-hidden bg-slate-900/50"><img src="${photo}" alt="${launch.name}" class="w-full h-full object-cover" onerror="this.src='./assets/imgs/launch-placeholder.png'" /><div class="absolute inset-0 bg-linear-to-t from-slate-900 via-transparent to-transparent"></div></div>` : `<div class="flex items-center justify-center h-full min-h-[400px] bg-slate-800 rounded-2xl"><i class="fas fa-rocket text-9xl text-slate-700/50"></i></div>`}</div>
      </div>
    </div>`;
}

function showLaunchCards(list) {
  let cards = "";
  list.forEach((launch) => {
    const d = new Date(launch.net);
    const shortDate =
      MONTHS[d.getMonth()].slice(0, 3) +
      " " +
      d.getDate() +
      ", " +
      d.getFullYear();
    const provider = launch.launch_service_provider
      ? launch.launch_service_provider.name
      : "Unknown";
    const rocket = launch.rocket.configuration
      ? launch.rocket.configuration.name
      : "N/A";
    const place = launch.pad.location ? launch.pad.location.name : "Unknown";
    const thumb = launch.image.thumbnail_url;
    let badge = "bg-blue-500/90";
    if (launch.status.abbrev === "Go" || launch.status.abbrev === "Success") {
      badge = "bg-green-500/90";
    }
    if (launch.status.abbrev === "TBD" || launch.status.abbrev === "TBC") {
      badge = "bg-yellow-500/90";
    }
    if (launch.status.abbrev === "Hold") {
      badge = "bg-red-500/90";
    }
    cards += `<div class="bg-slate-800/50 border border-slate-700 rounded-2xl overflow-hidden hover:border-blue-500/30 transition-all group cursor-pointer">
      <div class="relative h-48 overflow-hidden bg-slate-900/50 flex items-center justify-center">${thumb ? `<img src="${thumb}" alt="${launch.name}" class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" onerror="this.src='./assets/imgs/launch-placeholder.png'" />` : `<i class="fas fa-rocket text-5xl text-slate-700"></i>`}
        <div class="absolute top-3 right-3"><span class="px-3 py-1 ${badge} text-white backdrop-blur-sm rounded-full text-xs font-semibold">${launch.status.abbrev}</span></div></div>
      <div class="p-5"><h4 class="font-bold text-lg mb-2 line-clamp-2 group-hover:text-blue-400 transition-colors">${launch.name}</h4>
        <p class="text-sm text-slate-400 flex items-center gap-2 mb-4"><i class="fas fa-building text-xs"></i>${provider}</p>
        <div class="space-y-2 mb-4"><div class="flex items-center gap-2 text-sm"><i class="fas fa-calendar text-slate-500 w-4"></i><span class="text-slate-300">${shortDate}</span></div>
          <div class="flex items-center gap-2 text-sm"><i class="fas fa-rocket text-slate-500 w-4"></i><span class="text-slate-300">${rocket}</span></div>
          <div class="flex items-center gap-2 text-sm"><i class="fas fa-map-marker-alt text-slate-500 w-4"></i><span class="text-slate-300 line-clamp-1">${place}</span></div></div>
        <div class="flex items-center gap-2 pt-4 border-t border-slate-700"><button class="flex-1 px-4 py-2 bg-slate-700 rounded-lg hover:bg-slate-600 transition-colors text-sm font-semibold">Details</button>
          <button class="px-3 py-2 bg-slate-700 rounded-lg hover:bg-slate-600 transition-colors"><i class="far fa-heart"></i></button></div>
      </div></div>`;
  });
  document.getElementById("launches-grid").innerHTML = cards;
}

function loadLaunches() {
  fetch(LAUNCHES_URL + "?limit=10")
    .then((res) => res.json())
    .then((data) => {
      document.getElementById("launches-count").textContent =
        data.results.length + " Launches";
      document.getElementById("launches-count-mobile").textContent =
        data.results.length;
      showFeatured(data.results[0]);
      showLaunchCards(data.results.slice(1, 10));
    })
    .catch(() => {
      const fail = `<div class="col-span-full text-center py-12"><i class="fas fa-exclamation-triangle text-red-400 text-5xl mb-4"></i><p class="text-slate-400 text-lg">Failed to load launches data</p><p class="text-slate-500 text-sm mt-2">Please try again later</p></div>`;
      document.getElementById("featured-launch").innerHTML = fail;
      document.getElementById("launches-grid").innerHTML = fail;
    });
}

function showPlanet(planet) {
  const img = document.getElementById("planet-detail-image");
  img.src = IMAGES[planet.englishName.toLowerCase()];
  img.alt = planet.englishName;
  document.getElementById("planet-detail-name").textContent =
    planet.englishName;
  document.getElementById("planet-detail-description").textContent =
    planet.description;
  document.getElementById("planet-distance").textContent =
    (planet.semimajorAxis / 1000000).toFixed(1) + "M km";
  document.getElementById("planet-radius").textContent =
    planet.meanRadius.toFixed(0) + " km";
  document.getElementById("planet-mass").innerHTML =
    planet.mass.massValue +
    " × 10<sup>" +
    planet.mass.massExponent +
    "</sup> kg";
  document.getElementById("planet-density").textContent =
    planet.density.toFixed(2) + " g/cm³";
  document.getElementById("planet-orbital-period").textContent =
    planet.sideralOrbit.toFixed(2) + " days";
  document.getElementById("planet-rotation").textContent =
    planet.sideralRotation.toFixed(2) + " hours";
  document.getElementById("planet-moons").textContent = planet.moons
    ? planet.moons.length
    : 0;
  document.getElementById("planet-gravity").textContent =
    planet.gravity.toFixed(2) + " m/s²";
  document.getElementById("planet-discoverer").textContent = planet.discoveredBy
    ? planet.discoveredBy
    : "Known since antiquity";
  document.getElementById("planet-discovery-date").textContent =
    planet.discoveryDate ? planet.discoveryDate : "Ancient times";
  document.getElementById("planet-body-type").textContent = planet.bodyType
    ? planet.bodyType
    : "Planet";
  document.getElementById("planet-volume").innerHTML =
    planet.vol.volValue + " × 10<sup>" + planet.vol.volExponent + "</sup> km³";
  document.getElementById("planet-perihelion").textContent =
    (planet.perihelion / 1000000).toFixed(1) + "M km";
  document.getElementById("planet-aphelion").textContent =
    (planet.aphelion / 1000000).toFixed(1) + "M km";
  document.getElementById("planet-eccentricity").textContent =
    planet.eccentricity.toFixed(4);
  document.getElementById("planet-inclination").textContent =
    planet.inclination.toFixed(2) + "°";
  document.getElementById("planet-axial-tilt").textContent =
    planet.axialTilt.toFixed(2) + "°";
  document.getElementById("planet-temp").textContent = planet.avgTemp
    ? Math.round(planet.avgTemp - 273.15) + "°C"
    : "N/A";
  document.getElementById("planet-escape").textContent =
    (planet.escape / 1000).toFixed(2) + " km/s";
  document.getElementById("planet-facts").innerHTML = `
    <li class="flex items-start"><i class="fas fa-check text-green-400 mt-1 mr-2"></i><span class="text-slate-300">Mass: ${planet.mass.massValue} × 10^${planet.mass.massExponent} kg</span></li>
    <li class="flex items-start"><i class="fas fa-check text-green-400 mt-1 mr-2"></i><span class="text-slate-300">Surface gravity: ${planet.gravity.toFixed(2)} m/s²</span></li>
    <li class="flex items-start"><i class="fas fa-check text-green-400 mt-1 mr-2"></i><span class="text-slate-300">Density: ${planet.density.toFixed(2)} g/cm³</span></li>
    <li class="flex items-start"><i class="fas fa-check text-green-400 mt-1 mr-2"></i><span class="text-slate-300">Axial tilt: ${planet.axialTilt.toFixed(2)}°</span></li>`;
}

function loadPlanets() {
  fetch(PLANETS_URL)
    .then((res) => res.json())
    .then((data) => {
      planetsList = data.bodies.filter((p) => p.isPlanet === true);
      planetsList.sort((a, b) => a.semimajorAxis - b.semimajorAxis);
      let cards = "";
      planetsList.forEach((p) => {
        const name = p.englishName.toLowerCase();
        const au = (p.semimajorAxis / 149597870.7).toFixed(2);
        cards += `<div class="planet-card bg-slate-800/50 border border-slate-700 rounded-2xl p-4 transition-all cursor-pointer group" data-planet-id="${name}" style="--planet-color:${COLORS[name]}">
        <div class="relative mb-3 h-24 flex items-center justify-center"><img class="w-20 h-20 object-contain group-hover:scale-110 transition-transform" src="${IMAGES[name]}" alt="${p.englishName}" /></div>
        <h4 class="font-semibold text-center text-sm">${p.englishName}</h4><p class="text-xs text-slate-400 text-center">${au} AU</p></div>`;
      });
      document.getElementById("planets-grid").innerHTML = cards;
      document.querySelectorAll(".planet-card").forEach((card) => {
        card.addEventListener("click", () =>
          showPlanet(
            planetsList.find(
              (p) => p.englishName.toLowerCase() === card.dataset.planetId,
            ),
          ),
        );
        card.addEventListener(
          "mouseover",
          () => (card.style.borderColor = COLORS[card.dataset.planetId] + "80"),
        );
        card.addEventListener(
          "mouseout",
          () => (card.style.borderColor = "#334155"),
        );
      });

      const earth = planetsList.find((p) => p.englishName === "Earth");
      const earthMass =
        earth.mass.massValue * Math.pow(10, earth.mass.massExponent);
      let rows = "";
      planetsList.forEach((p) => {
        const name = p.englishName.toLowerCase();
        const au = (p.semimajorAxis / 149597870.7).toFixed(2);
        const mass =
          (p.mass.massValue * Math.pow(10, p.mass.massExponent)) / earthMass;
        const period =
          p.sideralOrbit > 365
            ? (p.sideralOrbit / 365.25).toFixed(1) + " years"
            : p.sideralOrbit.toFixed(0) + " days";
        const moons = p.moons ? p.moons.length : 0;
        let typeColor = "bg-orange-500/50 text-orange-200";
        if (p.type === "Gas Giant") {
          typeColor = "bg-purple-500/50 text-purple-200";
        }
        if (p.type === "Ice Giant") {
          typeColor = "bg-blue-500/50 text-blue-200";
        }
        rows += `<tr class="hover:bg-slate-800/30 transition-colors">
        <td class="px-4 md:px-6 py-3 md:py-4 sticky left-0 bg-slate-800 z-10"><div class="flex items-center space-x-2 md:space-x-3"><div class="w-6 h-6 md:w-8 md:h-8 rounded-full flex-shrink-0" style="background-color:${COLORS[name]}"></div><span class="font-semibold text-sm md:text-base whitespace-nowrap">${p.englishName}</span></div></td>
        <td class="px-4 md:px-6 py-3 md:py-4 text-slate-300 text-sm md:text-base whitespace-nowrap">${au}</td><td class="px-4 md:px-6 py-3 md:py-4 text-slate-300 text-sm md:text-base whitespace-nowrap">${Math.round(p.meanRadius * 2).toLocaleString("en-US")}</td>
        <td class="px-4 md:px-6 py-3 md:py-4 text-slate-300 text-sm md:text-base whitespace-nowrap">${mass.toFixed(3)}</td><td class="px-4 md:px-6 py-3 md:py-4 text-slate-300 text-sm md:text-base whitespace-nowrap">${period}</td>
        <td class="px-4 md:px-6 py-3 md:py-4 text-slate-300 text-sm md:text-base whitespace-nowrap">${moons}</td><td class="px-4 md:px-6 py-3 md:py-4 whitespace-nowrap"><span class="px-2 py-1 rounded text-xs ${typeColor}">${p.type}</span></td></tr>`;
      });
      document.getElementById("planet-comparison-tbody").innerHTML = rows;
      showPlanet(earth);
    })
    .catch(() => {
      document.getElementById("planets-grid").innerHTML =
        `<div class="col-span-full text-center py-8"><i class="fas fa-exclamation-triangle text-red-400 text-4xl mb-4"></i><p class="text-slate-400">Failed to load planets data. Please try again later.</p></div>`;
    });
}

function start() {
  const side = document.getElementById("sidebar");
  const overlay = document.createElement("div");
  overlay.className = "sidebar-overlay hidden";
  document.body.appendChild(overlay);
  function closeSidebar() {
    side.classList.remove("sidebar-open");
    overlay.classList.add("hidden");
  }
  document.getElementById("sidebar-toggle").addEventListener("click", () => {
    if (side.classList.contains("sidebar-open")) {
      closeSidebar();
    } else {
      side.classList.add("sidebar-open");
      overlay.classList.remove("hidden");
    }
  });
  overlay.addEventListener("click", closeSidebar);
  document.querySelectorAll(".nav-link").forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      showSection(link.dataset.section);
      closeSidebar();
    });
  });
  showSection("today-in-space");

  const input = document.getElementById("apod-date-input");
  const label = document.querySelector(".date-input-wrapper span");
  const now = new Date();
  const today =
    now.getFullYear() +
    "-" +
    (now.getMonth() + 1 < 10 ? "0" : "") +
    (now.getMonth() + 1) +
    "-" +
    (now.getDate() < 10 ? "0" : "") +
    now.getDate();
  const todayText =
    MONTHS[now.getMonth()] + " " + now.getDate() + ", " + now.getFullYear();
  input.max = today;
  input.value = today;
  label.textContent = todayText;
  input.addEventListener("change", () => {
    const picked = new Date(input.value + "T00:00:00");
    label.textContent =
      MONTHS[picked.getMonth()] +
      " " +
      picked.getDate() +
      ", " +
      picked.getFullYear();
  });
  document
    .getElementById("load-date-btn")
    .addEventListener("click", () => loadApod(input.value));
  document.getElementById("today-apod-btn").addEventListener("click", () => {
    input.value = today;
    label.textContent = todayText;
    loadApod();
  });

  loadApod();
  loadLaunches();
  loadPlanets();
}

window.addEventListener("load", start);
