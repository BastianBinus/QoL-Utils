import { tools } from "./tools/index.js";

const main = document.getElementById("tool-main");
const VIEW_KEY = "qol-home-view";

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
      <div class="tool-card-icon">${tool.icon ?? "🔧"}</div>
      <div class="tool-card-name">${tool.name}</div>
      <div class="tool-card-desc">${tool.description}</div>
    `;
    grid.appendChild(card);
  }

  container.appendChild(grid);
}

function renderSidescroll(container) {
  const wrap = document.createElement("div");
  wrap.className = "sidescroll-wrap";

  const track = document.createElement("div");
  track.className = "sidescroll-track";

  const tileEls = tools.map((tool, index) => {
    const tile = document.createElement("a");
    tile.href = `#${tool.id}`;
    tile.className = "sidescroll-tile";
    tile.dataset.index = String(index);
    tile.innerHTML = `
      <div class="sidescroll-icon">${tool.icon ?? "🔧"}</div>
      <div class="sidescroll-name">${tool.name}</div>
      <div class="sidescroll-desc">${tool.description}</div>
    `;
    track.appendChild(tile);
    return tile;
  });

  wrap.appendChild(track);
  container.appendChild(wrap);

  const hint = document.createElement("p");
  hint.className = "sidescroll-hint";
  hint.textContent = "← → zum Blättern, Enter zum Öffnen";
  container.appendChild(hint);

  let focusedIndex = 0;
  let rafId = null;

  function setFocused(index, { scroll = true } = {}) {
    focusedIndex = Math.max(0, Math.min(tileEls.length - 1, index));
    tileEls.forEach((tile, i) => tile.classList.toggle("focused", i === focusedIndex));
    if (scroll) {
      tileEls[focusedIndex].scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
    }
  }

  setFocused(0, { scroll: false });

  function onScroll() {
    if (rafId) return;
    rafId = requestAnimationFrame(() => {
      rafId = null;
      const trackRect = track.getBoundingClientRect();
      const center = trackRect.left + trackRect.width / 2;
      let closest = 0;
      let closestDist = Infinity;
      tileEls.forEach((tile, i) => {
        const rect = tile.getBoundingClientRect();
        const dist = Math.abs(rect.left + rect.width / 2 - center);
        if (dist < closestDist) {
          closestDist = dist;
          closest = i;
        }
      });
      if (closest !== focusedIndex) {
        setFocused(closest, { scroll: false });
      }
    });
  }

  function onKeydown(e) {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      setFocused(focusedIndex + 1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      setFocused(focusedIndex - 1);
    } else if (e.key === "Enter") {
      e.preventDefault();
      location.hash = `#${tools[focusedIndex].id}`;
    }
  }

  track.addEventListener("scroll", onScroll, { passive: true });
  document.addEventListener("keydown", onKeydown);

  return () => {
    track.removeEventListener("scroll", onScroll);
    document.removeEventListener("keydown", onKeydown);
  };
}

function renderHome() {
  main.innerHTML = "";

  const header = document.createElement("div");
  header.className = "home-header";
  header.innerHTML = `
    <h2 class="grid-heading">Alle Tools</h2>
    <div class="view-toggle" role="group" aria-label="Ansicht wählen">
      <button type="button" data-view="grid" class="view-toggle-btn">▦ Grid</button>
      <button type="button" data-view="sidescroll" class="view-toggle-btn">▭ Sidescroll</button>
    </div>
  `;
  main.appendChild(header);

  const view = getHomeView();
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
