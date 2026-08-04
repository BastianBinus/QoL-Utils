function escapeHtml(text) {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function highlight(text) {
  if (!text) return '<span class="ssf-empty">(leer)</span>';
  return escapeHtml(text).replace(/ß/g, "<mark>ß</mark>");
}

export const scharfesSFinder = {
  id: "scharfes-s-finder",
  name: "Scharf-S-Finder",
  icon: "ß",
  description: 'Findet "ß" in Text und ersetzt es optional durch "ss".',
  mount(container) {
    container.innerHTML = `
      <h2>Scharf-S-Finder</h2>
      <p class="tool-desc">Findet alle "ß" in deinem Text und markiert sie. Auf Knopfdruck werden sie durch "ss" ersetzt (z. B. für Schweizer Rechtschreibung).</p>
      <div class="toolbar">
        <button data-action="paste">📋 Aus Zwischenablage einfügen</button>
        <button data-action="replace" class="primary">ß → ss ersetzen</button>
        <button data-action="copy">In Zwischenablage kopieren</button>
        <button data-action="clear">Zurücksetzen</button>
      </div>
      <textarea id="ssf-input" rows="8" placeholder="Text hier einfügen oder tippen…"></textarea>
      <div class="ssf-status" id="ssf-status">Keine „ß“ gefunden.</div>
      <h3>Vorschau</h3>
      <div class="ssf-preview" id="ssf-preview" aria-live="polite"></div>
    `;

    const textarea = container.querySelector("#ssf-input");
    const status = container.querySelector("#ssf-status");
    const preview = container.querySelector("#ssf-preview");

    function update() {
      const text = textarea.value;
      const count = (text.match(/ß/g) || []).length;
      status.textContent =
        count === 0
          ? "Keine „ß“ gefunden."
          : `${count} Vorkommen von „ß“ gefunden.`;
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
