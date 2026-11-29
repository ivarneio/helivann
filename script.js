let T = {};
    let lang = localStorage.getItem("keel") || "et";
    let rowsCache = [];
    let seaded = { telefon: "", facebook: "", instagram: "", bandcamp: "" };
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
      document.querySelectorAll(".langs button").forEach(b => {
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

    document.querySelectorAll(".langs button").forEach(b => {
      b.addEventListener("click", () => {
        lang = b.dataset.lang;
        localStorage.setItem("keel", lang);
        apply();
        if (document.getElementById("raamat")?.classList.contains("sees") && window.avaRaamat) window.avaRaamat();
      });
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
      jalusPadi(id === "kontakt");
      sulgeTeised(id).then(() => {
        if (el.tagName === "DETAILS") {
          el.open = false;
          el.classList.remove("avatud");
        }
        if (id === "kontakt") keriJalusNaha();
        else keriPaiste(el);
        kuiKeriLopp(() => {
          if (el.tagName === "DETAILS") {
            el.open = true;
            requestAnimationFrame(() => {
              requestAnimationFrame(() => el.classList.add("avatud"));
            });
          }
          if (id === "kontakt") keriJalusNaha();
          else keriPaiste(el);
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
        const vasak = Math.floor(Math.random() * (vastus + 1));
        if (tehe) tehe.textContent = vasak + " + " + (vastus - vasak) + " = ?";
      } else {
        const parem = Math.floor(Math.random() * 4);
        if (tehe) tehe.textContent = (vastus + parem) + " − " + parem + " = ?";
      }
      soelVastus = vastus;
    }
    let soovSaadetud = false;
    function peidaSoovSisu() {
      const soel = document.getElementById("soel");
      const vorm = document.getElementById("soovVorm");
      const ootab = document.getElementById("soovOotab");
      const tulem = document.getElementById("soovTulem");
      if (soel) soel.classList.add("peidus");
      if (vorm) vorm.classList.add("peidus");
      if (ootab) { ootab.classList.add("peidus"); ootab.classList.remove("sees"); }
      if (tulem) tulem.classList.add("peidus");
    }
    function naitaSoovOotus() {
      peidaSoovSisu();
      const ootab = document.getElementById("soovOotab");
      if (ootab) { ootab.classList.remove("peidus"); ootab.classList.add("sees"); }
    }
    function naitaSoovTeavitus() {
      peidaSoovSisu();
      const tulem = document.getElementById("soovTulem");
      const pack = T[lang] || T.et || {};
      if (!tulem) return;
      let viimane = {};
      try { viimane = JSON.parse(sessionStorage.getItem("soovViimane") || "{}"); } catch (e) {}
      const pea = pack.soov_teel_pealkiri || pack.soov_teel || "TEAVITUS SAADETUD";
      const kaks = String(pack.soov_teel_kinnitus || "")
        .split("{{yritus}}").join(viimane.yritus || "");
      const kolm = String(pack.soov_teel_meelde || "")
        .split("{{email}}").join(viimane.email || "");
      let html = "<p class='soov-pealkiri'></p>";
      if (kaks) html += "<p class='soov-lause'></p>";
      if (kolm) html += "<p class='soov-lause'></p>";
      tulem.innerHTML = html;
      tulem.querySelector(".soov-pealkiri").textContent = pea;
      const laused = tulem.querySelectorAll(".soov-lause");
      if (laused[0] && kaks) laused[0].textContent = kaks;
      if (laused[1] && kolm) laused[1].textContent = kolm;
      tulem.classList.remove("peidus");
    }
    (function puhastaPärastSaatmist() {
      const q = new URLSearchParams(location.search);
      if (q.get("saadetud") !== "1") return;
      soovSaadetud = true;
      const vorm = document.getElementById("soovVorm");
      if (vorm) vorm.reset();
      naitaSoovTeavitus();
      history.replaceState({}, "", location.pathname + (location.hash || ""));
    })();
    function yritusId(e, i) { return e.id || ("U" + String(i + 1).padStart(3, "0")); }
    function tulevased() {
      const tana = new Date();
      const tanaStr = tana.getFullYear() + "-" + String(tana.getMonth()+1).padStart(2,"0") + "-" + String(tana.getDate()).padStart(2,"0");
      return rowsCache.filter(e => (e.kuupaev || "") >= tanaStr).slice().sort((a, b) => (a.kuupaev || "").localeCompare(b.kuupaev || ""));
    }
    function taidaSoovValik() {
      const sel = document.getElementById("soovYritus");
      if (!sel) return;
      const soon = tulevased();
      sel.innerHTML = soon.map((e, i) => {
        const id = yritusId(e, i);
        const nimi = (formaat(e.kuupaev) + " · " + (e.kellaaeg || "") + " · " + (e.koht || "")).trim();
        return "<option value='" + id + "' data-euro='" + (e.euro || "") + "'>" + nimi + "</option>";
      }).join("");
      uuendaEuro();
      const vorm = document.getElementById("soovVorm");
      if (vorm) vorm.removeAttribute("action");
      const voti = document.getElementById("soovVoti");
      if (voti) voti.value = seaded.soov_voti || "kahevahel-soov";
      const tagasi = document.getElementById("soovTagasi");
      if (tagasi) tagasi.value = "https://ivar.neio.ee/soundbath/";
    }
    function uuendaEuro() {
      const sel = document.getElementById("soovYritus");
      const el = document.getElementById("soovEuro");
      if (!sel || !el) return;
      const pack = T[lang] || T.et || {};
      const opt = sel.selectedOptions[0];
      const euro = opt ? opt.getAttribute("data-euro") : "";
      el.textContent = euro ? ((pack.soov_euro || "Selle õhtu energiavahetus:") + " " + euro + " €") : "";
    }
    function naitaSoovVorm() {
      document.getElementById("soel").classList.add("peidus");
      document.getElementById("soovVorm").classList.remove("peidus");
    }
    function naitaSoovSoel() {
      if (soovSaadetud) { naitaSoovTeavitus(); return; }
      if (soelOk) naitaSoovVorm();
      else {
        peidaSoovSisu();
        document.getElementById("soel").classList.remove("peidus");
        uusTehe();
      }
    }
    function avaSoov() {
      const tulekul = document.getElementById("tulekul");
      const soov = document.getElementById("soov");
      if (tulekul) {
        tulekul.open = true;
        requestAnimationFrame(() => tulekul.classList.add("avatud"));
      }
      if (soov) soov.classList.remove("peidus");
      naitaSoovSoel();
      const siht = document.getElementById("soovTulem") && !document.getElementById("soovTulem").classList.contains("peidus")
        ? document.getElementById("soovTulem")
        : (document.getElementById("soovVorm") && !document.getElementById("soovVorm").classList.contains("peidus")
          ? document.getElementById("soovVorm")
          : document.getElementById("soel"));
      setTimeout(() => {
        if (!siht) return;
        const foot = document.querySelector("footer");
        const vari = foot ? foot.getBoundingClientRect().height + 12 : 70;
        const y = siht.getBoundingClientRect().top + window.scrollY - 80;
        window.scrollTo({ top: Math.max(0, y), behavior: "smooth" });
      }, 280);
    }
    (function () {
      const q = new URLSearchParams(location.search);
      if (q.get("saadetud") === "1") {
        soovSaadetud = true;
        const vorm = document.getElementById("soovVorm");
        if (vorm) vorm.reset();
        sessionStorage.removeItem("soovInimene");
        naitaSoovTeavitus();
        history.replaceState({}, "", location.pathname + location.hash);
      }
    })();
    const jalg = document.getElementById("jalgSoov");
    if (jalg) {
      jalg.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        avaSoov();
      });
    }
    document.getElementById("soelEdasi").addEventListener("click", () => {
      const pack = T[lang] || T.et || {};
      const val = document.querySelector("input[name=soelValik]:checked");
      if (!val || Number(val.value) !== soelVastus) {
        alert(pack.soel_vale || "Proovi veel.");
        return;
      }
      soelOk = true;
      naitaSoovVorm();
    });
    document.getElementById("soovYritus").addEventListener("change", uuendaEuro);
    document.getElementById("soovVorm").addEventListener("submit", (e) => {
      e.preventDefault();
      const keelVali = document.getElementById("soovKeel");
      if (keelVali) keelVali.value = lang;
      const pack = T[lang] || T.et || {};
      const f = e.target;
      const nupp = f.querySelector(".saada");
      const tulem = document.getElementById("soovTulem");
      if (!f.nimi.value.trim() || !f.email.value.trim() || !f.telefon.value.trim()) {
        alert(pack.soov_kohustus || "Nimi, email ja telefon on vaja.");
        return;
      }
      const url = (seaded && seaded.soov_url) || f.action;
      if (!url) {
        alert("Vorm ei ole veel ühendatud.");
        return;
      }
      const fd = new FormData(f);
      fd.set("ajax", "1");
      fd.set("keel", lang);
      if (nupp) nupp.disabled = true;
      naitaSoovOotus();
      const sel = document.getElementById("soovYritus");
      const yritusTekst = sel && sel.selectedOptions[0] ? sel.selectedOptions[0].textContent.trim() : "";
      const emailTekst = (f.email.value || "").trim();
      try {
        sessionStorage.setItem("soovViimane", JSON.stringify({ yritus: yritusTekst, email: emailTekst }));
      } catch (err) {}
      fetch(url, { method: "POST", body: fd, mode: "no-cors" })
        .then(function () {
          f.reset();
          soelOk = false;
          soovSaadetud = true;
          naitaSoovTeavitus();
        })
        .catch(function () {
          document.getElementById("soovVorm").classList.remove("peidus");
          document.getElementById("soovOotab").classList.add("peidus");
          document.getElementById("soovOotab").classList.remove("sees");
          if (tulem) {
            tulem.textContent = pack.soov_viga || "Ei läinud läbi. Proovi uuesti või kirjuta kahevahel@neio.ee";
            tulem.style.color = "#8b2e2e";
            tulem.classList.remove("peidus");
          }
        })
        .finally(function () {
          if (nupp) nupp.disabled = false;
        });
    });

    function laeTabeliNimekiri(url) {
      return new Promise(function (resolve, reject) {
        if (!url) { reject(); return; }
        const baas = url.split("?")[0];
        const cb = "kvList" + Date.now();
        const t = setTimeout(function () {
          cleanup();
          reject();
        }, 15000);
        function cleanup() {
          clearTimeout(t);
          try { delete window[cb]; } catch (e) {}
          if (s && s.parentNode) s.parentNode.removeChild(s);
        }
        window[cb] = function (data) {
          cleanup();
          resolve(Array.isArray(data) ? data : []);
        };
        const s = document.createElement("script");
        s.src = baas + "?list=1&callback=" + cb;
        s.onerror = function () { cleanup(); reject(); };
        document.head.appendChild(s);
      });
    }

    Promise.all([
      fetch("tekstid.json", { cache: "no-store" }).then(r => r.json()),
      fetch("seaded.json", { cache: "no-store" }).then(r => r.json()).catch(() => ({})),
      fetch("sisu.json", { cache: "no-store" }).then(r => r.json()).catch(() => ({ et: {}, en: {} })),
      fetch("pildid.json", { cache: "no-store" }).then(r => r.json()).catch(() => [])
    ]).then(([tekstid, s, sisuFail, pildid]) => {
      T = tekstid;
      seaded = Object.assign(seaded, s);
      sisu = sisuFail;
      ehitaGalerii(pildid);
      const url = seaded.soov_url || "";
      return laeTabeliNimekiri(url).catch(function () { return []; });
    }).then((rows) => {
      rowsCache = Array.isArray(rows) ? rows : [];
      apply();
    }).catch(() => {
      document.getElementById("jargmine").textContent = "Listi ei saanud laadida.";
    });