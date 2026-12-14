let T = {};
    let lang = localStorage.getItem("keel") || "et";
    let rowsCache = [];
    let seaded = { telefon: "", facebook: "", instagram: "", bandcamp: "", youtube: "" };
    let sisu = { et: {}, en: {} };

    function formaat(d) {
      const [y, m, day] = d.split("-");
      return day + "." + m + "." + y;
    }
    function apply() {
      const pack = Object.assign({}, T[lang] || T.et, sisu[lang] || sisu.et || {});
      document.documentElement.lang = lang;
      const keelVali = document.getElementById("soovKeel");
      if (keelVali) keelVali.value = lang;
      document.querySelectorAll("[data-i]").forEach(el => {
        const k = el.getAttribute("data-i");
        if (pack[k]) el.textContent = pack[k];
      });
      const LIPUD = { et: "🇪🇪", ru: "🇷🇺", tr: "🇹🇷", en: "🇬🇧" };
      const LÜHID = { et: "ET", ru: "RU", tr: "TR", en: "EN" };
      const praegu = document.getElementById("langPraegu");
      if (praegu) {
        const lipp = praegu.querySelector(".lipp");
        const lüh = praegu.querySelector(".lüh");
        if (lipp) lipp.textContent = LIPUD[lang] || "";
        if (lüh) lüh.textContent = LÜHID[lang] || lang.toUpperCase();
      }
      document.querySelectorAll("#langDrop button").forEach(b => {
        b.classList.toggle("on", b.dataset.lang === lang);
      });
      const telEl = document.querySelector("[data-i='telefon']");
      if (telEl) {
        const nr = (seaded.telefon || "").trim();
        telEl.textContent = pack.telefon + (nr ? ": " + nr : "");
        if (nr) {
          telEl.innerHTML = pack.telefon + ": <a href='tel:" + nr.replace(/\s/g, "") + "'>" + nr + "</a>";
        }
      }
      const fb = document.getElementById("link-fb");
      const ig = document.getElementById("link-ig");
      if (fb) fb.href = seaded.facebook || "#";
      if (ig) ig.href = seaded.instagram || "#";
      const bc = document.getElementById("link-bc");
      if (bc) bc.href = seaded.bandcamp || "#";
      const yt = document.getElementById("link-yt");
      if (yt) yt.href = seaded.youtube || "#";
      const toeks = document.getElementById("toeksNupp");
      if (toeks) toeks.href = seaded.bandcamp || "#";
      const kast = document.getElementById("huvitavSisu");
      if (kast) {
        const p = sisu[lang] || sisu.et || {};
        const read = ({et:"Ava artikkel",ru:"Открыть статью",tr:"Yazıyı aç",en:"Open article"})[lang] || "Open article";
        let html = "";
        for (let n = 1; n <= 3; n++) {
          const txt = p["huvitav_" + n] || "";
          const url = p["huvitav_" + n + "_url"] || "";
          if (!txt) continue;
          html += "<p>" + txt + "</p>";
          if (url) html += "<p><a href='" + url + "' target='_blank' rel='noopener'>" + read + "</a></p>";
        }
        kast.innerHTML = html;
      }
      renderList();
      taidaSoovValik();
    }
    function kohtHtml(e) {
      const nimi = e.koht || "";
      const url = e.kaart || "";
      if (!nimi) return "";
      if (!url) return nimi;
      return "<a class='kaart' href='" + url.replace(/'/g, "%27") + "' target='_blank' rel='noopener'>" + nimi + "</a>";
    }
    function renderList() {
      const pack = (T[lang] || T.et);
      const nextBox = document.getElementById("jargmine");
      const list = document.getElementById("list");
      const tana = new Date();
      const tanaStr = tana.getFullYear() + "-" + String(tana.getMonth()+1).padStart(2,"0") + "-" + String(tana.getDate()).padStart(2,"0");
      const soon = rowsCache.filter(e => (e.kuupaev || "") >= tanaStr).slice().sort((a, b) => a.kuupaev.localeCompare(b.kuupaev));
      if (!soon.length) {
        nextBox.innerHTML = "<span class='empty'>" + pack.tyhi + "</span>";
        list.innerHTML = "";
        return;
      }
      const n = soon[0];
      nextBox.innerHTML =
        "<div class='when'>" + formaat(n.kuupaev) + " · " + n.kellaaeg + "</div>" +
        "<div class='where'>" + kohtHtml(n) + (n.tais ? " · " + pack.tais : "") + "</div>";
      list.innerHTML = soon.slice(1, 4).map(e =>
        "<li><strong>" + formaat(e.kuupaev) + " · " + e.kellaaeg + "</strong><br>" +
        kohtHtml(e) +
        (e.markus ? "<br><span>" + e.markus + "</span>" : "") +
        (e.tais ? " <span class='tais'>" + pack.tais + "</span>" : "") +
        "</li>"
      ).join("");
    }

    document.querySelectorAll("#langDrop button").forEach(b => {
      b.addEventListener("click", (e) => {
        e.stopPropagation();
        if (!b.dataset.lang) return;
        lang = b.dataset.lang;
        localStorage.setItem("keel", lang);
        const drop = document.getElementById("langDrop");
        if (drop) drop.hidden = true;
        const praegu = document.getElementById("langPraegu");
        if (praegu) praegu.setAttribute("aria-expanded", "false");
        apply();
      });
    });
    function laeKuula() {
      fetch("bandcamp.json").then(r => r.json()).then(list => {
        const kast = document.getElementById("kuulaList");
        if (!kast || !Array.isArray(list)) return;
        kast.innerHTML = list.map(item => {
          return `<div class="kuula-item">${item.embed || ""}</div>`;
        }).join("");
      }).catch(() => {});
    }
