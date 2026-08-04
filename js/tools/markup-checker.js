import { icons } from "../icons.js";

function escapeHtml(text) {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function detectFormat(text) {
  const trimmed = text.trim();
  return trimmed.startsWith("{") || trimmed.startsWith("[") ? "json" : "yaml";
}

function stripJsonStrings(line) {
  return line.replace(/"(\\.|[^"\\])*"/g, '""');
}

function netBracketDelta(line) {
  const stripped = stripJsonStrings(line);
  let delta = 0;
  for (const ch of stripped) {
    if (ch === "{" || ch === "[") delta++;
    else if (ch === "}" || ch === "]") delta--;
  }
  return delta;
}

function jsonErrorLine(message, text) {
  const match = message.match(/position (\d+)/);
  if (!match) return null;
  const pos = Number(match[1]);
  return text.slice(0, pos).split("\n").length;
}

function checkJsonIndentation(text, indentSize = 2) {
  const issues = [];
  const lines = text.split("\n");
  let depth = 0;

  lines.forEach((rawLine, idx) => {
    const lineNo = idx + 1;
    const trimmed = rawLine.trim();
    if (trimmed === "") return;

    const leading = rawLine.match(/^[ \t]*/)[0];
    const startsWithCloser = /^[}\]]/.test(trimmed);
    const expectedDepth = startsWithCloser ? Math.max(depth - 1, 0) : depth;

    if (leading.includes("\t")) {
      issues.push({ line: lineNo, message: `Zeile ${lineNo}: Tabs statt Leerzeichen zur Einrückung.` });
    } else {
      const expectedSpaces = expectedDepth * indentSize;
      if (leading.length !== expectedSpaces) {
        issues.push({
          line: lineNo,
          message: `Zeile ${lineNo}: ${leading.length} Leerzeichen eingerückt, erwartet ${expectedSpaces}.`,
        });
      }
    }

    depth = Math.max(depth + netBracketDelta(trimmed), 0);
  });

  return issues;
}

function checkJson(text) {
  try {
    JSON.parse(text);
  } catch (err) {
    const line = jsonErrorLine(err.message, text);
    return {
      valid: false,
      issues: [{ line, message: line ? `Zeile ${line}: ${err.message}` : err.message }],
    };
  }
  return { valid: true, issues: checkJsonIndentation(text) };
}

function checkYaml(text) {
  const issues = [];
  const lines = text.split("\n");
  const indentStack = [0];
  let unit = null;

  lines.forEach((rawLine, idx) => {
    const lineNo = idx + 1;
    const trimmed = rawLine.trim();
    if (trimmed === "" || trimmed.startsWith("#")) return;

    const leading = rawLine.match(/^[ \t]*/)[0];
    if (leading.includes("\t")) {
      issues.push({ line: lineNo, message: `Zeile ${lineNo}: Tabs sind in YAML nicht erlaubt.` });
      return;
    }

    if (/[ \t]+$/.test(rawLine)) {
      issues.push({ line: lineNo, message: `Zeile ${lineNo}: Leerzeichen am Zeilenende.` });
    }

    const indent = leading.length;
    const top = indentStack[indentStack.length - 1];

    if (indent > top) {
      const step = indent - top;
      if (unit === null) {
        unit = step;
      } else if (step % unit !== 0) {
        issues.push({
          line: lineNo,
          message: `Zeile ${lineNo}: Einrückungsschritt von ${step} Leerzeichen passt nicht zum bisherigen ${unit}er-Muster.`,
        });
      }
      indentStack.push(indent);
    } else if (indent < top) {
      while (indentStack.length > 1 && indent < indentStack[indentStack.length - 1]) {
        indentStack.pop();
      }
      if (indentStack[indentStack.length - 1] !== indent) {
        issues.push({ line: lineNo, message: `Zeile ${lineNo}: Einrückung (${indent}) passt zu keiner vorherigen Ebene.` });
        indentStack.push(indent);
      }
    }
  });

  return issues;
}

export const markupChecker = {
  id: "markup-checker",
  name: "Markup-Checker",
  icon: icons.braces(),
  description: "Prüft und validiert Einrückung von JSON und YAML.",
  mount(container) {
    container.innerHTML = `
      <h2>Markup-Checker</h2>
      <p class="tool-desc">Prüft JSON auf gültige Syntax und YAML/JSON auf konsistente Einrückung – mit Zeilennummern für jeden Treffer.</p>

      <div class="format-toggle" role="group" aria-label="Format wählen">
        <button type="button" data-format="auto" class="format-btn active">Auto</button>
        <button type="button" data-format="json" class="format-btn">JSON</button>
        <button type="button" data-format="yaml" class="format-btn">YAML</button>
      </div>

      <div class="tool-columns">
        <div class="tool-col">
          <div class="mono-label">Eingabe</div>
          <textarea id="mc-input" rows="12" placeholder="JSON- oder YAML-Text hier einfügen oder tippen…"></textarea>
        </div>
        <div class="tool-col">
          <div class="mono-label-row">
            <div class="mono-label">Prüfergebnis</div>
            <div class="status-badge" id="mc-badge">–</div>
          </div>
          <div class="preview-panel" id="mc-result"></div>
        </div>
      </div>

      <div class="toolbar">
        <button data-action="paste">${icons.paste()}<span>Aus Zwischenablage einfügen</span></button>
        <button data-action="format" class="primary">${icons.indent()}<span>Formatieren</span></button>
        <button data-action="copy">${icons.copy()}<span>In Zwischenablage kopieren</span></button>
        <button data-action="clear">${icons.reset()}<span>Zurücksetzen</span></button>
      </div>
      <div class="ssf-status" id="mc-status"></div>
    `;

    const textarea = container.querySelector("#mc-input");
    const badge = container.querySelector("#mc-badge");
    const status = container.querySelector("#mc-status");
    const result = container.querySelector("#mc-result");
    const formatBtn = container.querySelector('[data-action="format"]');
    const formatButtons = [...container.querySelectorAll(".format-btn")];

    let formatOverride = null;

    function effectiveFormat(text) {
      return formatOverride ?? detectFormat(text);
    }

    function renderIssues(issues) {
      if (issues.length === 0) return "";
      const items = issues
        .slice()
        .sort((a, b) => (a.line ?? 0) - (b.line ?? 0))
        .map((issue) => `<li>${escapeHtml(issue.message)}</li>`)
        .join("");
      return `<ul class="issue-list">${items}</ul>`;
    }

    function update() {
      const text = textarea.value;
      formatButtons.forEach((btn) => {
        btn.classList.toggle("active", (formatOverride ?? "auto") === btn.dataset.format);
      });

      if (text.trim() === "") {
        badge.textContent = "–";
        badge.classList.remove("success", "danger");
        result.innerHTML = '<span class="preview-empty">(leer)</span>';
        status.textContent = "";
        formatBtn.disabled = true;
        return;
      }

      const format = effectiveFormat(text);
      const source = format === "auto" ? "manuell" : "automatisch erkannt";
      let issues;
      let canFormat = false;

      if (format === "json") {
        const check = checkJson(text);
        issues = check.issues;
        canFormat = check.valid;
      } else {
        issues = checkYaml(text);
      }

      badge.classList.remove("success", "danger");
      if (issues.length === 0) {
        badge.textContent = "✓ Gültig";
        badge.classList.add("success");
        result.innerHTML =
          format === "json"
            ? `<pre style="margin:0; font:inherit;">${escapeHtml(JSON.stringify(JSON.parse(text), null, 2))}</pre>`
            : '<span class="preview-empty">✓ Einrückung sieht konsistent aus.</span>';
      } else {
        badge.textContent = `${issues.length} ${issues.length === 1 ? "Problem" : "Probleme"}`;
        badge.classList.add("danger");
        result.innerHTML = renderIssues(issues);
      }

      const formatLabel = format === "json" ? "JSON" : "YAML";
      status.textContent = `Format: ${formatLabel} (${formatOverride ? "manuell gewählt" : "automatisch erkannt"}) · ${issues.length} ${issues.length === 1 ? "Problem" : "Probleme"}`;

      formatBtn.disabled = !canFormat;
      formatBtn.title = format === "yaml" ? "YAML kann nicht automatisch neu formatiert werden." : "";
    }

    textarea.addEventListener("input", update);

    formatButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        formatOverride = btn.dataset.format === "auto" ? null : btn.dataset.format;
        update();
      });
    });

    container.querySelector('[data-action="paste"]').addEventListener("click", async () => {
      try {
        textarea.value = await navigator.clipboard.readText();
        update();
        textarea.focus();
      } catch {
        status.textContent = "Zwischenablage konnte nicht gelesen werden (Berechtigung fehlt?).";
      }
    });

    formatBtn.addEventListener("click", () => {
      try {
        textarea.value = JSON.stringify(JSON.parse(textarea.value), null, 2);
        update();
      } catch {
        /* Formatieren ist nur für gültiges JSON aktiv. */
      }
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
      formatOverride = null;
      update();
      textarea.focus();
    });

    update();
  },
};
