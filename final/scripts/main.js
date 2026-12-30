import { updateFooter } from "./studio.mjs";

updateFooter();

const yearSpan = document.getElementById("year");
if (yearSpan) {
  yearSpan.textContent = new Date().getFullYear();
}

const menuButton = document.getElementById("menu-button");
const navMenu = document.getElementById("nav-menu");

if (menuButton && navMenu) {
  menuButton.addEventListener("click", () => {
    navMenu.classList.toggle("show");
  });
}

let practiceEntries = JSON.parse(localStorage.getItem("practiceEntries")) || [];

function saveEntries() {
  localStorage.setItem("practiceEntries", JSON.stringify(practiceEntries));
}

function addEntry(minutes, focus, notes) {
  const entry = {
    date: new Date().toISOString(),
    minutes: Number(minutes),
    focus,
    notes
  };
  practiceEntries.push(entry);
  saveEntries();
  renderEntries();
  renderWeeklyTotal();
}

function renderEntries() {
  const container = document.getElementById("practice-list");
  if (!container) return;

  container.textContent = "";

  if (practiceEntries.length === 0) {
    const empty = document.createElement("p");
    empty.textContent = "No practice entries yet.";
    container.appendChild(empty);
    return;
  }

  practiceEntries.forEach(entry => {
    const div = document.createElement("div");
    div.className = "practice-entry";

    const date = document.createElement("p");
    const dateStrong = document.createElement("strong");
    dateStrong.textContent = new Date(entry.date).toLocaleDateString();
    date.appendChild(dateStrong);

    const minutes = document.createElement("p");
    minutes.textContent = "Minutes: " + entry.minutes;

    const focus = document.createElement("p");
    focus.textContent = "Focus: " + entry.focus;

    const notes = document.createElement("p");
    notes.textContent = entry.notes;

    div.append(date, minutes, focus, notes);
    container.appendChild(div);
  });
}

function renderWeeklyTotal() {
  const totalEl = document.getElementById("weekly-total");
  if (!totalEl) return;

  const now = new Date();
  const weekStart = new Date(now);
  weekStart.setDate(now.getDate() - now.getDay());

  const total = practiceEntries
    .filter(e => new Date(e.date) >= weekStart)
    .reduce((sum, e) => sum + e.minutes, 0);

  totalEl.textContent = total + " minutes this week";
}

const form = document.getElementById("practice-form");
if (form) {
  form.addEventListener("submit", e => {
    e.preventDefault();
    const minutes = document.getElementById("minutes").value;
    const focus = document.getElementById("focus").value;
    const notes = document.getElementById("notes").value;
    addEntry(minutes, focus, notes);
    form.reset();
  });
}

renderEntries();
renderWeeklyTotal();
