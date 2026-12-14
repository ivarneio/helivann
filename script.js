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
      // ... rest of the full script ...
    }
    function laeKuula() {
      fetch("bandcamp.json").then(r => r.json()).then(list => {
        const kast = document.getElementById("kuulaList");
        if (!kast || !Array.isArray(list)) return;
        kast.innerHTML = list.map(item => {
          return `<div class="kuula-item">${item.embed || ""}</div>`;
        }).join("");
      }).catch(() => {});
    }
