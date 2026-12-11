// IANA time zone : city name
const zones = {
  "Asia/Kolkata": "Bengaluru",
  "Europe/London": "London",
  "America/New_York": "New York",
  "Australia/Sydney": "Sydney",
  "Asia/Tokyo": "Tokyo",
  "Asia/Dubai": "Dubai",
  "Asia/Singapore": "Singapore",
  "Asia/Hong_Kong": "Hong Kong",
  "Europe/Paris": "Paris",
  "Europe/Moscow": "Moscow",
  "Africa/Cairo": "Cairo",
  "America/Los_Angeles": "Los Angeles",
  "America/Sao_Paulo": "Sao Paulo",
  "Pacific/Auckland": "Auckland"
};

const board = document.getElementById("board");
const list = document.getElementById("list");
const btn = document.getElementById("btn");
const meet = document.getElementById("meet");
const plan = document.getElementById("plan");

// the four office cities are always shown by default
let cities = JSON.parse(localStorage.getItem("cities")) || Object.keys(zones).slice(0, 4);

for (const zone in zones) list.add(new Option(zones[zone], zone));

// date, time and UTC offset of a moment in a time zone
function getTime(date, zone) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: zone, weekday: "short", day: "2-digit", month: "short", year: "numeric",
    hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23",
    timeZoneName: "longOffset"
  }).formatToParts(date);
  const t = {};
  parts.forEach(p => t[p.type] = p.value);
  return t;
}

// builds one card; withClock is true for the live board
function card(date, zone, withClock) {
  const t = getTime(date, zone);
  const working = t.hour >= 9 && t.hour < 18;
  const icon = t.hour >= 6 && t.hour < 18 ? "☀️" : "🌙";
  const hand = (name, angle) => `<i class="${name}" style="transform: rotate(${angle}deg)"></i>`;
  const clock = `<div class="clock">
    ${hand("hour", (t.hour % 12) * 30 + t.minute * 0.5)}
    ${hand("minute", t.minute * 6 + t.second * 0.1)}
    ${hand("second", t.second * 6)}
  </div>`;

  return `<div class="card ${working ? "work" : ""}">
    <h3>${zones[zone]} ${icon}</h3>
    ${withClock ? clock : ""}
    <h2>${t.hour}:${t.minute}${withClock ? ":" + t.second : ""}</h2>
    <p>${t.weekday}, ${t.day} ${t.month} ${t.year}</p>
    <p>UTC${t.timeZoneName.slice(3) || "+00:00"}</p>
    <p>${working ? "Working hours" : "Outside working hours"}</p>
  </div>`;
}

function showClocks() {
  const now = new Date();
  board.innerHTML = cities.map(zone => card(now, zone, true)).join("");
}

function showPlan() {
  // new Date() reads the input as the user's own local time
  const date = new Date(meet.value);
  plan.innerHTML = meet.value ? cities.map(zone => card(date, zone, false)).join("") : "";
}

btn.onclick = () => {
  const zone = list.value;
  if (cities.includes(zone)) cities = cities.filter(c => c !== zone);
  else if (cities.length < 8) cities.push(zone);
  else alert("You can show at most 8 cities");
  localStorage.setItem("cities", JSON.stringify(cities));
  showClocks();
  showPlan();
};

meet.oninput = showPlan;
showClocks();
setInterval(showClocks, 1000); // one timer for all cards
