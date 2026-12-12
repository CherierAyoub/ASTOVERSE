/* ASTRODETECTIVE – LaTeX layer (KaTeX).
   The challenge content stays plain text in the database seed and is rendered after phase unlock.
   This file turns the formulas in it into LaTeX when the page is drawn:
     - FORMULAS : exact "Formula:" strings from the field guides -> display equations
     - RULES    : inline expressions (Teff, log g, R*, MES = 7.6, 3.19σ, 1.4334e-12 ...) -> inline LaTeX
     - elements with data-tex="..." (index.html) are typeset directly; their text is the fallback
   If KaTeX did not load (offline), everything stays readable plain text. */
(function () {
  "use strict";
  const R = String.raw;
  const hasK = () => typeof window.katex === "object" && window.katex && typeof window.katex.render === "function";
  const OPS = { "=": "=", "<": "\\lt", ">": "\\gt", "~": "\\sim", "≈": "\\approx" };
  const escA = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

  /* ---- field-guide formulas: exact text from the phase API -> LaTeX ---- */
  const FORMULAS = {
    "BJD_TDB = TIME_BKJD + 2454833.0":
      R`\mathrm{BJD}_{\mathrm{TDB}} = t_{\mathrm{BKJD}} + 2454833.0`,
    "L / L_sun = (R* / R_sun)^2 * (Teff / 5772 K)^4":
      R`\frac{L}{L_\odot} = \left(\frac{R_\star}{R_\odot}\right)^{2}\left(\frac{T_{\mathrm{eff}}}{5772\ \mathrm{K}}\right)^{4}`,
    "Normalized Flux = Flux / Median(Baseline Flux)":
      R`F_{\mathrm{norm}} = \frac{F}{\operatorname{median}\left(F_{\mathrm{baseline}}\right)}`,
    "Compound flag = sum of active bit values (e.g. 32800 = 32768 + 32)":
      R`\text{Compound flag} = \sum_{i\,\in\,\text{active bits}} v_i \qquad (\text{e.g. } 32800 = 32768 + 32 = 2^{15} + 2^{5})`,
    "Depth (ppm) = ((F_baseline - F_in_transit) / F_baseline) * 1,000,000":
      R`\text{Depth}_{\mathrm{ppm}} = \frac{F_{\mathrm{baseline}} - F_{\text{in-transit}}}{F_{\mathrm{baseline}}} \times 1{,}000{,}000`,
    "P = (t_E - t_0) / E":
      R`P = \frac{t_E - t_0}{E}`,
    "phase = ((t - T0) / P) mod 1":
      R`\text{phase} = \left(\frac{t - T_0}{P}\right) \bmod 1`,
    "MES < Bootstrap Threshold (7.6 < 7.7) -> marginal pipeline significance":
      R`\mathrm{MES} \lt \text{Bootstrap Threshold}\ (7.6 \lt 7.7) \;\Rightarrow\; \text{marginal pipeline significance}`,
    "MES = 7.6 fails the Archive MES > 10 strict FPP reliability criterion.":
      R`\mathrm{MES} = 7.6 \;\text{fails the Archive}\; \mathrm{MES} \gt 10 \;\text{strict FPP reliability criterion.}`,
    "Significance = Offset / Uncertainty = 1.687 / 0.529 ≈ 3.19σ":
      R`\text{Significance} = \frac{\text{Offset}}{\text{Uncertainty}} = \frac{1.687}{0.529} \approx 3.19\,\sigma`,
    "Observation != Derived Model != Published Disposition":
      R`\text{Observation} \neq \text{Derived Model} \neq \text{Published Disposition}`
  };

  /* ---- inline expressions inside ordinary sentences (applied in this order) ---- */
  const RULES = [
    [/BJD_TDB/g, () => R`\mathrm{BJD}_{\mathrm{TDB}}`],
    [/t_calc\(E\) = T0 \+ E × P/g, () => R`t_{\mathrm{calc}}(E) = T_0 + E\,P`],
    [/Rp\/R\* ([≈=]) sqrt\(depth\)/g, m => R`R_p/R_\star ${OPS[m[1]]} \sqrt{\delta}`],
    [/Rp\/R\*/g, () => R`R_p/R_\star`],
    [/Teff = (\d+(?:\.\d+)?) ± (\d+(?:\.\d+)?) K/g, m => R`T_{\mathrm{eff}} = ${m[1]} \pm ${m[2]}\ \mathrm{K}`],
    [/\bTeff\b/g, () => R`T_{\mathrm{eff}}`],
    [/log10 cm\/s\^2/g, () => R`\log_{10}\,\mathrm{cm\,s^{-2}}`],
    [/log g (=|<|~) (\d+(?:\.\d+)?)(?:–(\d+(?:\.\d+)?))?/g,
      m => R`\log g ${OPS[m[1]]} ${m[2]}` + (m[3] ? R`\text{–}${m[3]}` : "")],
    [/\blog g\b/g, () => R`\log g`],
    [/R\* = (\d+(?:\.\d+)?) R_sun/g, m => R`R_\star = ${m[1]}\,R_\odot`],
    [/R_sun/g, () => R`R_\odot`],
    [/L_sun/g, () => R`L_\odot`],
    [/R\*/g, () => R`R_\star`],
    [/P = \(350\.0 - 100\.0\) \/ 2 = 125\.0 days/g, () => R`P = \frac{350.0 - 100.0}{2} = 125.0\ \mathrm{d}`],
    [/P = \(t_3 - t_0\) \/ 3/g, () => R`P = \frac{t_3 - t_0}{3}`],
    [/fractional depth = 50 \/ 100,000 = 0\.0005 = 500 ppm/g,
      () => R`\text{fractional depth} = \frac{50}{100{,}000} = 0.0005 = 500\ \mathrm{ppm}`],
    [/QUALITY = 160 decomposes to 128 \+ 32/g, () => R`\mathrm{QUALITY} = 160\ \text{decomposes to}\ 128 + 32`],
    [/32800 = 32768 \+ 32/g, () => R`32800 = 32768 + 32 = 2^{15} + 2^{5}`],
    [/\bP (≈|=) (\d+(?:\.\d+)?) d\b/g, m => R`P ${OPS[m[1]]} ${m[2]}\ \mathrm{d}`],
    [/\bT0 = (\d+(?:\.\d+)?) BKJD/g, m => R`T_0 = ${m[1]}\ \mathrm{BKJD}`],
    [/\bT0\b/g, () => R`T_0`],
    [/MES (=|<|>) (\d+(?:\.\d+)?)/g, m => R`\mathrm{MES} ${OPS[m[1]]} ${m[2]}`],
    [/(\d+\.\d+) < (\d+\.\d+)/g, m => R`${m[1]} \lt ${m[2]}`],
    [/(\d+(?:\.\d+)?)e-(\d+)/g, m => R`${m[1]}\times10^{-${m[2]}}`],
    [/10\^-6/g, () => R`10^{-6}`],
    [/(\d+(?:\.\d+)?)σ/g, m => R`${m[1]}\,\sigma`],
    [/\be-\/s/g, () => R`\mathrm{e^{-}/s}`]
  ];

  /* split a string into plain / math parts; math parts are never re-scanned by later rules */
  function typeset(text) {
    let parts = [{ t: String(text) }];
    for (const [re, fn] of RULES) {
      const out = [];
      for (const p of parts) {
        if (p.m !== undefined) { out.push(p); continue; }
        const s = p.t; let last = 0, m;
        re.lastIndex = 0;
        while ((m = re.exec(s))) {
          if (m.index > last) out.push({ t: s.slice(last, m.index) });
          out.push({ m: fn(m) });
          last = m.index + m[0].length;
          if (m[0].length === 0) re.lastIndex++;
        }
        if (last < s.length) out.push({ t: s.slice(last) });
      }
      parts = out;
    }
    return parts;
  }

  const opts = display => ({ throwOnError: false, displayMode: !!display, strict: "ignore" });
  function mathNode(tex) {
    const s = document.createElement("span");
    s.className = "mj";
    try { window.katex.render(tex, s, opts(false)); } catch (e) { s.textContent = tex; }
    return s;
  }

  const SKIP = "pre,code,textarea,option,select,script,style,.code,.katex,.mj,[data-tex]";
  function render(root) {
    if (!root || !hasK()) return;
    root.querySelectorAll("[data-tex]:not([data-done])").forEach(el => {
      try { window.katex.render(el.dataset.tex, el, opts(el.dataset.display === "1")); el.dataset.done = "1"; } catch (e) { /* keep fallback text */ }
    });
    const nodes = [];
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(n) {
        if (!n.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
        return n.parentElement && n.parentElement.closest(SKIP) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
      }
    });
    while (w.nextNode()) nodes.push(w.currentNode);
    nodes.forEach(n => {
      const parts = typeset(n.nodeValue);
      if (parts.every(p => p.m === undefined)) return;
      const frag = document.createDocumentFragment();
      parts.forEach(p => frag.append(p.m !== undefined ? mathNode(p.m) : document.createTextNode(p.t)));
      n.replaceWith(frag);
    });
  }

  /* set an element's content to one equation (plain text if KaTeX is missing) */
  function into(el, tex, plain, display) {
    if (hasK()) { try { window.katex.render(tex, el, opts(display)); return; } catch (e) { /* fall through */ } }
    el.textContent = plain;
  }

  /* HTML for a field-guide formula string: a display equation if we have its LaTeX, else the plain text */
  function html(plain) {
    const tex = FORMULAS[plain];
    return tex ? `<span class="fml" data-display="1" data-tex="${escA(tex)}">${escA(plain)}</span>` : escA(plain);
  }

  window.TEX = { render, into, html, typeset, FORMULAS, RULES };
})();
