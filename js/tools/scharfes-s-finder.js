import { icons } from "../icons.js";

function escapeHtml(text) {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function highlight(text) {
  if (!text) return '<span class="preview-empty">(leer)</span>';
  return escapeHtml(text).replace(/ß/g, "<mark>ß</mark>");
}

export const scharfesSFinder = {
  id: "scharfes-s-finder",
  name: "Scharf-S-Finder",
  icon: icons.search(),
  description: 'Findet "ß" in Text und markiert es.',
  mount(container) {
    container.innerHTML = `
      <h2>Scharf-S-Finder</h2>
      <p class="tool-desc">Findet alle „ß" in deinem Text und markiert sie. Auf Knopfdruck werden sie durch „ss" ersetzt (z. B. für Schweizer Rechtschreibung).</p>

      <div class="tool-columns">
        <div class="tool-col">
          <div class="mono-label">Eingabe</div>
          <textarea id="ssf-input" rows="9" placeholder="Text hier einfügen oder tippen…"></textarea>
        </div>
        <div class="tool-col">
          <div class="mono-label-row">
            <div class="mono-label">Live-Vorschau</div>
            <div class="status-badge" id="ssf-badge">0 Treffer</div>
          </div>
          <div class="preview-panel" id="ssf-preview" aria-live="polite"></div>
        </div>
      </div>

      <div class="toolbar">
        <button data-action="paste">${icons.paste()}<span>Aus Zwischenablage einfügen</span></button>
        <button data-action="replace" class="primary">${icons.swap()}<span>ß → ss ersetzen</span></button>
        <button data-action="copy">${icons.copy()}<span>In Zwischenablage kopieren</span></button>
        <button data-action="clear">${icons.reset()}<span>Zurücksetzen</span></button>
      </div>
      <div class="ssf-status" id="ssf-status"></div>
    `;

    const textarea = container.querySelector("#ssf-input");
    const badge = container.querySelector("#ssf-badge");
    const status = container.querySelector("#ssf-status");
    const preview = container.querySelector("#ssf-preview");

    function update() {
      const text = textarea.value;
      const count = (text.match(/ß/g) || []).length;
      badge.textContent = `${count} Treffer`;
      status.textContent = count === 0 ? `Keine „ß" gefunden.` : `${count} Vorkommen von „ß" gefunden.`;
      preview.innerHTML = highlight(text);
    }

    textarea.addEventListener("input", update);

    container.querySelector('[data-action="paste"]').addEventListener("click", async () => {
      try {
        textarea.value = await navigator.clipboard.readText();
        update();
        textarea.focus();
      } catch {
        status.textContent = "Zwischenablage konnte nicht gelesen werden (Berechtigung fehlt?).";
      }
    });

    container.querySelector('[data-action="replace"]').addEventListener("click", () => {
      textarea.value = textarea.value.replaceAll("ß", "ss");
      update();
    });

    container.querySelector('[data-action="copy"]').addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(textarea.value);
        status.textContent = "In Zwischenablage kopiert ✓";
      } catch {
        status.textContent = "Kopieren fehlgeschlagen (Berechtigung fehlt?).";
      }
    });

    container.querySelector('[data-action="clear"]').addEventListener("click", () => {
      textarea.value = "";
      update();
      textarea.focus();
    });

    update();
  },
};
