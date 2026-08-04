import { tools } from "./tools/index.js";
import { icons } from "./icons.js";

const main = document.getElementById("tool-main");
const versionBadge = document.getElementById("version-badge");
const VIEW_KEY = "qol-home-view";
const TILE_SPACING = 216;

versionBadge.textContent = `v0.${tools.length}`;

function getHomeView() {
  return localStorage.getItem(VIEW_KEY) === "sidescroll" ? "sidescroll" : "grid";
}

function setHomeView(view) {
  localStorage.setItem(VIEW_KEY, view);
}

function renderGrid(container) {
  const grid = document.createElement("div");
  grid.className = "tool-grid";

  for (const tool of tools) {
    const card = document.createElement("a");
    card.href = `#${tool.id}`;
    card.className = "tool-card";
    card.innerHTML = `
      <div class="tool-card-icon">${tool.icon}</div>
      <div class="tool-card-name">${tool.name}</div>
      <div class="tool-card-desc">${tool.description}</div>
    `;
    grid.appendChild(card);
  }

  container.appendChild(grid);
}

function renderSidescroll(container) {
  const stage = document.createElement("div");
  stage.className = "sidescroll-stage";

  const glow = document.createElement("div");
  glow.className = "ambient-glow";
  stage.appendChild(glow);

  const viewport = document.createElement("div");
  viewport.className = "sidescroll-viewport";
  stage.appendChild(viewport);

  const tileEls = [];
  const reflectEls = [];

  tools.forEach((tool) => {
    const tile = document.createElement("a");
    tile.href = `#${tool.id}`;
    tile.className = "sidescroll-tile";
    tile.innerHTML = `
      <div class="sidescroll-tile-icon">${tool.icon}</div>
      <div class="sidescroll-tile-name">${tool.name}</div>
      <div class="sidescroll-tile-desc">${tool.description}</div>
    `;
    viewport.appendChild(tile);
    tileEls.push(tile);

    const reflect = document.createElement("div");
    reflect.className = "sidescroll-reflect";
    reflect.innerHTML = `
      <div class="sidescroll-tile-icon">${tool.icon}</div>
      <div class="sidescroll-tile-name">${tool.name}</div>
    `;
    viewport.appendChild(reflect);
    reflectEls.push(reflect);
  });

  container.appendChild(stage);

  const hint = document.createElement("p");
  hint.className = "sidescroll-hint";
  hint.textContent = "← → ZUM BLÄTTERN · ENTER ZUM ÖFFNEN";
  container.appendChild(hint);

  const n = tools.length;
  let focusedIndex = 0;

  function layout() {
    tileEls.forEach((tile, i) => {
      const reflect = reflectEls[i];
      let signedDist = i - focusedIndex;
      if (signedDist > n / 2) signedDist -= n;
      if (signedDist < -n / 2) signedDist += n;
      const dist = Math.abs(signedDist);
      const focused = dist === 0;
      const scale = focused ? 1.16 : dist === 1 ? 0.9 : 0.76;
      const opacity = focused ? 1 : dist === 1 ? 0.72 : dist === 2 ? 0.36 : 0;
      const xOffset = signedDist * TILE_SPACING;

      tile.classList.toggle("focused", focused);
      tile.style.transform = `translate(calc(-50% + ${xOffset}px), -50%) scale(${scale})`;
      tile.style.opacity = String(opacity);
      tile.style.zIndex = String(focused ? 3 : 10 - dist);
      tile.style.pointerEvents = opacity < 0.05 ? "none" : "auto";

      reflect.classList.toggle("focused", focused);
      reflect.style.transform = `translateX(calc(-50% + ${xOffset}px)) scale(${scale}) scaleY(-1)`;
    });
  }

  layout();

  tileEls.forEach((tile, i) => {
    tile.addEventListener("click", (e) => {
      e.preventDefault();
      if (i === focusedIndex) {
        location.hash = `#${tools[i].id}`;
      } else {
        focusedIndex = i;
        layout();
      }
    });
  });

  let lastWheel = 0;
  function onWheel(e) {
    e.preventDefault();
    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (Math.abs(delta) < 12) return;
    const now = Date.now();
    if (now - lastWheel < 220) return;
    lastWheel = now;
    focusedIndex = (focusedIndex + (delta > 0 ? 1 : -1) + n) % n;
    layout();
  }

  function onKeydown(e) {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      focusedIndex = (focusedIndex + 1) % n;
      layout();
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      focusedIndex = (focusedIndex - 1 + n) % n;
      layout();
    } else if (e.key === "Enter") {
      e.preventDefault();
      location.hash = `#${tools[focusedIndex].id}`;
    }
  }

  viewport.addEventListener("wheel", onWheel, { passive: false });
  document.addEventListener("keydown", onKeydown);

  return () => {
    viewport.removeEventListener("wheel", onWheel);
    document.removeEventListener("keydown", onKeydown);
  };
}

function renderHome() {
  main.innerHTML = "";

  const view = getHomeView();
  main.classList.toggle("is-sidescroll", view === "sidescroll");

  const header = document.createElement("div");
  header.className = "home-header";
  header.innerHTML = `
    <h2 class="grid-heading">Alle Tools</h2>
    <div class="view-toggle" role="group" aria-label="Ansicht wählen">
      <button type="button" data-view="grid" class="view-toggle-btn">${icons.grid()}<span>Grid</span></button>
      <button type="button" data-view="sidescroll" class="view-toggle-btn">${icons.blades()}<span>Sidescroll</span></button>
    </div>
  `;
  main.appendChild(header);

  header.querySelectorAll(".view-toggle-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.view === view);
    btn.addEventListener("click", () => {
      if (btn.dataset.view === view) return;
      setHomeView(btn.dataset.view);
      render();
    });
  });

  const body = document.createElement("div");
  main.appendChild(body);

  return view === "sidescroll" ? renderSidescroll(body) : renderGrid(body);
}

function renderTool(tool) {
  main.innerHTML = "";
  main.classList.remove("is-sidescroll");

  const back = document.createElement("a");
  back.href = "#";
  back.className = "back-link";
  back.textContent = "← Alle Tools";
  main.appendChild(back);

  const section = document.createElement("section");
  section.className = "tool";
  main.appendChild(section);
  tool.mount(section);
}

let cleanupCurrentView = null;

function render() {
  if (cleanupCurrentView) {
    cleanupCurrentView();
    cleanupCurrentView = null;
  }

  const id = location.hash.replace("#", "");
  const tool = tools.find((t) => t.id === id);

  if (tool) {
    renderTool(tool);
  } else {
    cleanupCurrentView = renderHome() || null;
  }
}

window.addEventListener("hashchange", render);
render();
