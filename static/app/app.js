// AGROmind PWA — local-first garden registry (W01).
// Data lives on the device (IndexedDB). Mirrors agents/garden.mlog deterministic engine:
// age = currentYear - planted_year (floor 0); nitrogen = age*30, cap 360, floor 0.
// No secrets, no trackers. Cloud sync with session→tenant binding is naryad W01-002.
"use strict";

const DB_NAME = "agromind";
const DB_VER = 1;
const YEAR = new Date().getFullYear();

let NORMS = null;
async function loadNorms() {
  try {
    const res = await fetch("/static/norms.json", { headers: { Accept: "application/json" } });
    NORMS = await res.json();
  } catch (e) { NORMS = null; }
}
function ageBand(age) {
  if (age < 1) return "none";
  if (age <= 3) return "young";
  if (age <= 7) return "juvenile";
  if (age <= 15) return "mature";
  return "old";
}
// Mirrors agents/garden.mlog DoseFor (data-driven). Falls back to age*30 floor offline.
function doseFor(species, age, training, soil) {
  const band = ageBand(age);
  if (band === "none") return 0;
  if (!NORMS) { return age > 12 ? 360 : age * 30; }
  const sp = NORMS.species[species] || NORMS.species["default"];
  const base = sp[band];
  const tm = (NORMS.training_modifier[training] != null) ? NORMS.training_modifier[training] : 1.0;
  const sm = (NORMS.soil_modifier[soil] != null) ? NORMS.soil_modifier[soil] : 1.0;
  return Math.round(base * tm * sm);
}
function nitrogen(age) {
  if (age < 1) return 0;
  if (age > 12) return 360;
  return age * 30;
}
function plantAge(plantedYear) {
  const a = YEAR - Number(plantedYear);
  return a < 0 ? 0 : a;
}

function openDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VER);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains("plants")) db.createObjectStore("plants", { keyPath: "id", autoIncrement: true });
      if (!db.objectStoreNames.contains("events")) db.createObjectStore("events", { keyPath: "id", autoIncrement: true });
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function tx(db, store, mode, fn) {
  return new Promise((resolve, reject) => {
    const t = db.transaction(store, mode);
    const s = t.objectStore(store);
    const out = fn(s);
    t.oncomplete = () => resolve(out && out.result !== undefined ? out.result : out);
    t.onerror = () => reject(t.error);
  });
}

async function allPlants(db) {
  return new Promise((resolve, reject) => {
    const t = db.transaction("plants", "readonly");
    const req = t.objectStore("plants").getAll();
    req.onsuccess = () => resolve(req.result || []);
    req.onerror = () => reject(req.error);
  });
}
async function allEvents(db) {
  return new Promise((resolve, reject) => {
    const t = db.transaction("events", "readonly");
    const req = t.objectStore("events").getAll();
    req.onsuccess = () => resolve(req.result || []);
    req.onerror = () => reject(req.error);
  });
}

function el(tag, attrs, text) {
  const n = document.createElement(tag);
  for (const k in attrs) n.setAttribute(k, attrs[k]);
  if (text !== undefined) n.textContent = text;
  return n;
}

async function render(db) {
  const plants = await allPlants(db);
  const list = document.getElementById("plants");
  list.textContent = "";
  document.getElementById("count").textContent = String(plants.length);
  document.getElementById("empty").style.display = plants.length ? "none" : "block";
  for (const p of plants) {
    const age = plantAge(p.planted_year);
    const n = doseFor(p.species, age, p.training, "loam");
    const li = el("li", { class: "plant" });
    const head = el("div", { class: "plant-head" });
    head.appendChild(el("strong", {}, p.species + " «" + p.variety + "»"));
    head.appendChild(el("span", { class: "badge" }, "возраст " + age + " лет"));
    li.appendChild(head);
    const meta = el("div", { class: "plant-meta" });
    meta.appendChild(el("span", {}, "подвой: " + (p.rootstock || "—")));
    meta.appendChild(el("span", {}, "формировка: " + p.training));
    meta.appendChild(el("span", { class: "dose" }, "азот весной: " + n + " г"));
    li.appendChild(meta);
    const del = el("button", { class: "link-danger", type: "button", "aria-label": "Удалить " + p.species }, "Удалить");
    del.addEventListener("click", async () => {
      if (!confirm("Удалить «" + p.species + " " + p.variety + "» из сада?")) return;
      await tx(db, "plants", "readwrite", (s) => s.delete(p.id));
      await tx(db, "events", "readwrite", (s) => s.add({ kind: "plant_removed", payload: p.species + " " + p.variety, year: YEAR, at: Date.now() }));
      await render(db);
    });
    li.appendChild(del);
    list.appendChild(li);
  }
}

async function addPlant(db, data) {
  await tx(db, "plants", "readwrite", (s) => s.add(data));
  await tx(db, "events", "readwrite", (s) => s.add({ kind: "plant_added", payload: data.species + " " + data.variety, year: Number(data.planted_year), at: Date.now() }));
}

async function rollover(db) {
  const plants = await allPlants(db);
  let total = 0;
  for (const p of plants) total += doseFor(p.species, plantAge(p.planted_year), p.training, "loam");
  const payload = { year: YEAR, plants: plants.length, total_nitrogen_g: total };
  await tx(db, "events", "readwrite", (s) => s.add({ kind: "annual_rollover", payload: JSON.stringify(payload), year: YEAR, at: Date.now() }));
  document.getElementById("summary").textContent =
    "Пересчёт на " + YEAR + " год: растений " + plants.length + ", суммарный азот " + total + " г. Записано в журнал.";
}

async function exportData(db) {
  const plants = await allPlants(db);
  const events = await allEvents(db);
  const dump = { app: "AGROmind", version: 1, exported_at: new Date().toISOString(), year: YEAR, plants, events };
  const blob = new Blob([JSON.stringify(dump, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = el("a", { href: url, download: "agromind-export.json" });
  document.body.appendChild(a); a.click(); a.remove();
  URL.revokeObjectURL(url);
}

async function deleteAll(db) {
  if (!confirm("Удалить ВСЕ данные сада и журнал с этого устройства? Это необратимо.")) return;
  await tx(db, "plants", "readwrite", (s) => s.clear());
  await tx(db, "events", "readwrite", (s) => s.clear());
  document.getElementById("summary").textContent = "Все данные удалены с устройства.";
  await render(db);
}

async function loadAssistant() {
  const box = document.getElementById("assistant");
  try {
    const res = await fetch("/api/cards?id=spring-nitrogen", { headers: { Accept: "application/json" } });
    const card = await res.json();
    box.textContent = "";
    box.appendChild(el("strong", {}, card.title));
    box.appendChild(el("p", {}, "Запрос к помощнику: «" + card.query + "»"));
    box.appendChild(el("p", { class: "muted" }, "Калькулятор: доза по таблице норм (культура × возраст × формировка × грунт). Работает без AI."));
  } catch (e) {
    box.textContent = "Карточка недоступна офлайн — калькулятор возраста и азота выше работает всегда.";
  }
}

function netStatus() {
  const n = document.getElementById("net");
  const online = navigator.onLine;
  n.textContent = online ? "онлайн" : "офлайн — данные на устройстве";
  n.className = "net " + (online ? "on" : "off");
}

async function main() {
  document.getElementById("year").textContent = String(YEAR);
  netStatus();
  window.addEventListener("online", netStatus);
  window.addEventListener("offline", netStatus);

  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("/app/sw.js", { scope: "/app/" }).catch(() => {});
  }

  const db = await openDB();
  await loadNorms();
  await render(db);
  loadAssistant();

  document.getElementById("add-form").addEventListener("submit", async (ev) => {
    ev.preventDefault();
    const f = ev.target;
    const data = {
      species: f.species.value.trim(),
      variety: f.variety.value.trim(),
      rootstock: f.rootstock.value.trim(),
      planted_year: Number(f.planted_year.value),
      training: f.training.value
    };
    if (!data.species || !data.variety || !data.planted_year) return;
    await addPlant(db, data);
    f.reset();
    f.species.focus();
    await render(db);
  });
  document.getElementById("rollover").addEventListener("click", () => rollover(db));
  document.getElementById("export").addEventListener("click", () => exportData(db));
  document.getElementById("delete").addEventListener("click", () => deleteAll(db));
}

main().catch((e) => {
  document.getElementById("summary").textContent = "Ошибка инициализации хранилища: " + e.message;
});
