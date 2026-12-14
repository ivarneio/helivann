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
        if (document.getElementById("raamat")?.classList.contains("sees") && window.avaRaamat) window.avaRaamat();
      });
    });
    const langPraegu = document.getElementById("langPraegu");
    const langDrop = document.getElementById("langDrop");
    if (langPraegu && langDrop) {
      langPraegu.addEventListener("click", (e) => {
        e.stopPropagation();
        const avatud = !langDrop.hidden;
        langDrop.hidden = avatud;
        langPraegu.setAttribute("aria-expanded", String(!avatud));
      });
    }
    document.addEventListener("click", () => {
      if (langDrop) langDrop.hidden = true;
      if (langPraegu) langPraegu.setAttribute("aria-expanded", "false");
    });


    function kuiKeriLopp(cb) {
      let t;
      const valmis = () => {
        window.removeEventListener("scroll", onScroll);
        cb();
      };
      const onScroll = () => {
        clearTimeout(t);
        t = setTimeout(valmis, 140);
      };
      window.addEventListener("scroll", onScroll, { passive: true });
      t = setTimeout(valmis, 900);
    }

    function sulgeTeised(id) {
      return new Promise(resolve => {
        const teised = [...document.querySelectorAll("details.acc")].filter(
          d => d.id !== id && (d.open || d.classList.contains("avatud"))
        );
        if (!teised.length) {
          resolve();
          return;
        }
        teised.forEach(d => d.classList.remove("avatud"));
        setTimeout(() => {
          teised.forEach(d => { d.open = false; });
          resolve();
        }, 850);
      });
    }

    function keriPaiste(el) {
      const riba = document.querySelector(".riba");
      const vari = (riba ? riba.getBoundingClientRect().height : 64) + 10;
      const y = el.getBoundingClientRect().top + window.scrollY - vari;
      window.scrollTo({ top: Math.max(0, y), behavior: "smooth" });
    }

    function jalusPadi(on) {
      const w = document.querySelector(".wrap");
      if (!w) return;
      if (window.matchMedia("(max-width: 820px)").matches) {
        w.style.paddingBottom = on ? "2rem" : "";
      } else {
        w.style.paddingBottom = "";
      }
    }

    function keriJalusNaha() {
      const foot = document.querySelector("footer");
      if (!foot) return;
      const y = foot.getBoundingClientRect().bottom + window.scrollY - window.innerHeight + 6;
      window.scrollTo({ top: Math.max(0, y), behavior: "smooth" });
    }

    function avaKoht(id) {
      const el = document.getElementById(id);
      if (!el) return;
      jalusPadi(false);
      sulgeTeised(id).then(() => {
        if (el.tagName === "DETAILS") {
          el.open = false;
          el.classList.remove("avatud");
        }
        keriPaiste(el);
        kuiKeriLopp(() => {
          if (el.tagName === "DETAILS") {
            el.open = true;
            requestAnimationFrame(() => {
              requestAnimationFrame(() => el.classList.add("avatud"));
            });
          }
          keriPaiste(el);
          if (id === "pildid" && window.avaaGalerii) window.avaaGalerii(0);
        });
      });
    }

    document.querySelectorAll("details.acc > summary").forEach(s => {
      s.addEventListener("click", (e) => {
        const link = e.target.closest("a.kaart");
        if (link) {
          e.preventDefault();
          e.stopPropagation();
          window.open(link.href, "_blank", "noopener");
          return;
        }
        if (e.target.closest("#osalenNupp")) return;
        if (e.target.closest("#toeksNupp")) return;
        e.preventDefault();
        const d = s.parentElement;
        if (d.open || d.classList.contains("avatud")) {
          d.classList.remove("avatud");
          setTimeout(() => { d.open = false; }, 850);
        } else {
          avaKoht(d.id);
        }
      });
    });
    const osalenNupp = document.getElementById("osalenNupp");
    if (osalenNupp) {
      osalenNupp.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        avaKoht("tulekul");
        setTimeout(() => {
          const soov = document.getElementById("soov");
          if (soov) soov.classList.remove("peidus");
          if (typeof naitaSoovSoel === "function") naitaSoovSoel();
        }, 500);
      });
    }

    document.getElementById("logo").addEventListener("click", (e) => {
      e.preventDefault();
      history.replaceState(null, "", "./");
      jalusPadi(false);
      sulgeTeised("").then(() => {
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    });

    const riba = document.querySelector(".riba");
    const menuNupp = document.getElementById("menuNupp");
    if (menuNupp && riba) {
      menuNupp.addEventListener("click", () => riba.classList.toggle("lahti"));
    }
    document.querySelectorAll("nav.toc a").forEach(a => {
      a.addEventListener("click", (e) => {
        const id = (a.getAttribute("href") || "").replace("#", "");
        if (!id) return;
        e.preventDefault();
        if (riba) riba.classList.remove("lahti");
        history.replaceState(null, "", "#" + id);
        avaKoht(id);
      });
    });

    if (location.hash) {
      avaKoht(location.hash.replace("#", ""));
    }

    function ehitaGalerii(nimed) {
      const kast = document.getElementById("galerii");
      if (!kast) return;
      const failid = (nimed || []).map(n => (typeof n === "string") ? n : (n.fail || "")).filter(Boolean);
      window._galFailid = failid;
      kast.innerHTML = failid.length ? '<img src="pildid/' + failid[0] + '" alt="">' : "";
      galeriiVaade(failid);
      raamatToo();
    }

    function galeriiVaade(failid) {
      const kast = document.getElementById("vaade");
      const suur = document.getElementById("vaadePilt");
      const riba = document.getElementById("vaadeRiba");
      if (!kast || !suur || !riba) return;
      riba.innerHTML = "";
      const kaaned = (failid && failid.length ? failid : (window._galFailid || [])).map(f => ({ src: "pildid/" + f }));
      const uks = document.querySelector(".gallery img");
      if (uks) uks.onclick = () => naitaStart(0);
      if (!kaaned.length) return;
      function naitaStart(n) { if (window.avaaGalerii) window.avaaGalerii(n); }
      let i = 0;
      let taimer = null;

      function seiska() {
        if (taimer) { clearInterval(taimer); taimer = null; }
      }
      function kaivita() {
        seiska();
        if (kaaned.length < 2) return;
        taimer = setInterval(() => naita(i + 1, false), 2200);
      }

      kaaned.forEach((img, n) => {
        const th = document.createElement("img");
        th.src = img.src;
        th.alt = "";
        th.addEventListener("click", () => naita(n));
        riba.appendChild(th);
      });
      const uksPilt = document.querySelector(".gallery img");
      if (uksPilt) uksPilt.onclick = () => naita(0);

      function naita(n, restart) {
        i = (n + kaaned.length) % kaaned.length;
        suur.classList.remove("nahtav");
        setTimeout(() => {
          suur.src = kaaned[i].src;
          suur.classList.add("nahtav");
        }, 200);
        riba.querySelectorAll("img").forEach((th, k) => th.classList.toggle("aktiivne", k === i));
        kast.classList.add("sees");
        document.body.style.overflow = "hidden";
        if (restart !== false) kaivita();
      }
      function sulge() {
        seiska();
        kast.classList.remove("sees");
        document.body.style.overflow = "";
      }

      document.getElementById("vaadeSulge").onclick = sulge;
      kast.onclick = (e) => { if (e.target === kast || e.target === suur) sulge(); };
      document.addEventListener("keydown", (e) => {
        if (!kast.classList.contains("sees")) return;
        if (e.key === "Escape") sulge();
        if (e.key === "ArrowRight") naita(i + 1);
        if (e.key === "ArrowLeft") naita(i - 1);
      });

      window.avaaGalerii = function (n) { naita(n == null ? 0 : n); };
    }


    function raamatToo() {
      const kast = document.getElementById("raamat");
      const peal = document.getElementById("raamatPeal");
      const all = document.getElementById("raamatAll");
      const lava = document.getElementById("raamatLava");
      const nV = document.getElementById("raamatVasak");
      const nP = document.getElementById("raamatParem");
      if (!kast || !peal || !all || !lava) return;
      let lehed = [];
      let i = 0;
      let poore = false;
      let touchX = null;

      function loigud(tekst) {
        return String(tekst || "")
          .replace(/\r/g, "")
          .split(/\n+/)
          .map(s => s.trim())
          .filter(Boolean);
      }
      function laused(tekst) {
        return loigud(tekst);
      }
      function kirjuta(el, jupid) {
        el.innerHTML = "";
        const list = Array.isArray(jupid) ? jupid : [jupid];
        list.forEach(s => {
          const p = document.createElement("p");
          p.textContent = String(s || "").replace(/\s+/g, " ").trim();
          if (p.textContent) el.appendChild(p);
        });
      }
      function lehekuljesta(tekst) {
        const list = laused(tekst);
        const w = peal.clientWidth;
        const h = peal.clientHeight;
        if (!list.length || w < 40 || h < 40) return [tekst || ""];
        const mood = document.createElement("div");
        mood.className = "raamat-paber";
        mood.style.position = "absolute";
        mood.style.left = "-9999px";
        mood.style.top = "0";
        mood.style.width = w + "px";
        mood.style.height = h + "px";
        mood.style.visibility = "hidden";
        lava.appendChild(mood);
        const pages = [];
        let praegu = [];
        function proovi(jupid) {
          kirjuta(mood, jupid);
          return mood.scrollHeight - mood.clientHeight;
        }
        const varu = 6;
        list.forEach(lause => {
          const katse = praegu.concat([lause]);
          const yli = proovi(katse);
          if (yli <= varu) {
            praegu = katse;
            return;
          }
          if (praegu.length) {
            pages.push(praegu);
            praegu = [];
          }
          const yliYks = proovi([lause]);
          if (yliYks <= varu) {
            praegu = [lause];
            return;
          }
          const sonad = lause.split(/\s+/);
          let jupp = [];
          sonad.forEach(s => {
            const proov = jupp.concat([s]);
            if (proovi([proov.join(" ")]) <= varu || !jupp.length) {
              jupp = proov;
            } else {
              pages.push([jupp.join(" ")]);
              jupp = [s];
            }
          });
          if (jupp.length) praegu = [jupp.join(" ")];
        });
        if (praegu.length) pages.push(praegu);
        mood.remove();
        return pages.length ? pages : [list];
      }
      function naitaLeht(el, n) {
        const jupid = lehed[n] || [];
        if (Array.isArray(jupid)) kirjuta(el, jupid);
        else {
          el.innerHTML = "";
          const p = document.createElement("p");
          p.textContent = jupid;
          el.appendChild(p);
        }
      }
      function nooled() {
        nV.disabled = i <= 0;
        nP.disabled = i >= lehed.length - 1;
        const v = document.getElementById("raamatVihje");
        if (!v) return;
        v.classList.toggle("otsas", i >= lehed.length - 1);
        v.classList.toggle("algus", i <= 0);
      }
      function valmis() {
        naitaLeht(peal, i);
        nooled();
      }
      function keera(suund) {
        if (poore) return;
        const j = i + suund;
        if (j < 0 || j >= lehed.length) return;
        poore = true;
        naitaLeht(all, j);
        peal.classList.remove("edasi", "tagasi");
        void peal.offsetWidth;
        const klass = suund > 0 ? "edasi" : "tagasi";
        let valmisPoore = false;
        const lopeta = () => {
          if (valmisPoore) return;
          valmisPoore = true;
          peal.removeEventListener("animationend", lopeta);
          i = j;
          naitaLeht(peal, i);
          peal.classList.remove("edasi", "tagasi");
          peal.style.transform = "";
          poore = false;
          nooled();
        };
        peal.addEventListener("animationend", lopeta);
        setTimeout(() => peal.classList.add(klass), 80);
        setTimeout(lopeta, 1400);
      }
      function ava() {
        const tekst = (sisu[lang] && sisu[lang].mis_veel) || (sisu.et && sisu.et.mis_veel) || "";
        kast.classList.add("sees");
        kast.setAttribute("aria-hidden", "false");
        document.body.style.overflow = "hidden";
        i = 0;
        peal.classList.remove("edasi", "tagasi");
        peal.style.transform = "";
        lehed = [laused(tekst)];
        valmis();
        setTimeout(() => {
          const leitud = lehekuljesta(tekst);
          lehed = leitud && leitud.length ? leitud : [laused(tekst)];
          if (i >= lehed.length) i = 0;
          valmis();
        }, 120);
      }
      function sulge() {
        kast.classList.remove("sees");
        kast.setAttribute("aria-hidden", "true");
        document.body.style.overflow = "";
        peal.classList.remove("edasi", "tagasi");
        poore = false;
      }
      nV.onclick = (e) => { e.stopPropagation(); keera(-1); };
      nP.onclick = (e) => { e.stopPropagation(); keera(1); };
      document.getElementById("raamatSulge").onclick = sulge;
      kast.addEventListener("click", (e) => { if (e.target === kast) sulge(); });
      lava.addEventListener("touchstart", (e) => {
        touchX = e.changedTouches[0].clientX;
      }, { passive: true });
      lava.addEventListener("touchend", (e) => {
        if (touchX == null) return;
        const dx = e.changedTouches[0].clientX - touchX;
        touchX = null;
        if (Math.abs(dx) < 40) return;
        keera(dx < 0 ? -1 : 1);
      }, { passive: true });
      document.addEventListener("keydown", (e) => {
        if (!kast.classList.contains("sees")) return;
        if (e.key === "Escape") sulge();
        if (e.key === "ArrowRight") keera(1);
        if (e.key === "ArrowLeft") keera(-1);
      });
      const sum = document.querySelector('[data-i="veel_pikemalt"]');
      if (sum) {
        sum.addEventListener("click", (e) => {
          e.preventDefault();
          e.stopPropagation();
          const det = sum.closest("details");
          if (det) det.open = false;
          ava();
        });
      }
      window.avaRaamat = ava;
      window.sulgeRaamat = sulge;
    }


    let soelOk = false;
    let soelVastus = 3;
    function uusTehe() {
      const vastus = 1 + Math.floor(Math.random() * 4);
      const tehe = document.getElementById("soelTehe");
      document.querySelectorAll("input[name=soelValik]").forEach(x => { x.checked = false; });
      if (Math.random() < 0.5) {
        const a = 1 + Math.floor(Math.random() * 5);
        const b = vastus + a;
        tehe.textContent = b + " - " + a;
      } else {
        const a = 1 + Math.floor(Math.random() * 4);
        const b = Math.max(1, vastus - a);
        tehe.textContent = a + " + " + b;
      }
      soelVastus = vastus;
    }
    function naitaSoovSoel() {
      soelOk = false;
      const soel = document.getElementById("soel");
      const vorm = document.getElementById("soovVorm");
      if (soel) soel.classList.remove("peidus");
      if (vorm) vorm.classList.add("peidus");
      uusTehe();
    }
    function taidaSoovValik() {
      const sel = document.getElementById("soovYritus");
      const euro = document.getElementById("soovEuro");
      if (!sel) return;
      const tana = new Date();
      const tanaStr = tana.getFullYear() + "-" + String(tana.getMonth()+1).padStart(2,"0") + "-" + String(tana.getDate()).padStart(2,"0");
      const soon = rowsCache.filter(e => (e.kuupaev || "") >= tanaStr).slice().sort((a, b) => a.kuupaev.localeCompare(b.kuupaev));
      const eelmine = sel.value;
      sel.innerHTML = "";
      soon.forEach(e => {
        const o = document.createElement("option");
        o.value = e.voti || e.kuupaev;
        o.textContent = formaat(e.kuupaev) + " · " + (e.kellaaeg || "") + (e.koht ? " · " + e.koht : "");
        o.dataset.euro = e.euro || "";
        sel.appendChild(o);
      });
      if (eelmine) sel.value = eelmine;
      if (euro) {
        const valitud = sel.options[sel.selectedIndex];
        euro.textContent = valitud && valitud.dataset.euro ? "Energiavahetus: " + valitud.dataset.euro + " €" : "";
      }
    }
    const soovYritus = document.getElementById("soovYritus");
    if (soovYritus) {
      soovYritus.addEventListener("change", taidaSoovValik);
    }
    const soelEdasi = document.getElementById("soelEdasi");
    if (soelEdasi) {
      soelEdasi.addEventListener("click", () => {
        const valik = document.querySelector("input[name=soelValik]:checked");
        if (!valik || Number(valik.value) !== soelVastus) {
          uusTehe();
          return;
        }
        soelOk = true;
        const soel = document.getElementById("soel");
        const vorm = document.getElementById("soovVorm");
        if (soel) soel.classList.add("peidus");
        if (vorm) vorm.classList.remove("peidus");
      });
    }

    const soovVorm = document.getElementById("soovVorm");
    if (soovVorm) {
      soovVorm.addEventListener("submit", async (e) => {
        e.preventDefault();
        if (!soelOk) return;
        const ootab = document.getElementById("soovOotab");
        const tulem = document.getElementById("soovTulem");
        const nupp = soovVorm.querySelector("button[type=submit]");
        if (ootab) ootab.classList.add("sees");
        if (tulem) { tulem.classList.add("peidus"); tulem.textContent = ""; }
        if (nupp) nupp.disabled = true;
        try {
          const data = new FormData(soovVorm);
          const url = seaded.soov_url;
          const voti = seaded.soov_voti;
          if (!url || !voti) throw new Error("Puudub");
          data.set("voti", voti);
          data.set("tagasi", location.href.split("#")[0]);
          data.set("keel", lang);
          const res = await fetch(url, { method: "POST", body: data });
          const json = await res.json();
          if (tulem) {
            tulem.innerHTML = "";
            const pealkiri = document.createElement("p");
            pealkiri.className = "soov-pealkiri";
            pealkiri.textContent = json.pealkiri || "";
            tulem.appendChild(pealkiri);
            (json.laused || []).forEach(s => {
              const p = document.createElement("p");
              p.className = "soov-lause";
              p.textContent = s;
              tulem.appendChild(p);
            });
            tulem.classList.remove("peidus");
          }
          soovVorm.classList.add("peidus");
        } catch (err) {
          if (tulem) {
            tulem.textContent = "Midagi läks valesti. Proovi uuesti või kirjuta otse.";
            tulem.classList.remove("peidus");
          }
        } finally {
          if (ootab) ootab.classList.remove("sees");
          if (nupp) nupp.disabled = false;
        }
      });
    }

    Promise.all([
      fetch("tekstid.json").then(r => r.json()),
      fetch("seaded.json").then(r => r.json()).catch(() => ({})),
      fetch("sisu.json").then(r => r.json()).catch(() => ({}))
    ]).then(([tekstid, s, sis]) => {
      T = tekstid;
      seaded = Object.assign(seaded, s || {});
      sisu = sis || {};
      apply();
      const tagasi = document.getElementById("soovTagasi");
      if (tagasi) tagasi.value = location.href.split("#")[0];
      return fetch("list.json").then(r => r.json()).catch(() => []);
    }).then(rows => {
      rowsCache = rows || [];
      renderList();
      taidaSoovValik();
      return fetch("pildid.json").then(r => r.json()).catch(() => []);
    }).then(pildid => {
      ehitaGalerii(pildid || []);
      laeKuula();
    }).catch(() => {
      apply();
      laeKuula();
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
