/* Цей файл не потрібно змінювати. Він бере дані з nalashtuvannya.js
   і підставляє їх на сторінки сайту. */
(function () {
  var N = window.NALASHTUVANNYA || {};
  var MISYATSI = ["січня","лютого","березня","квітня","травня","червня","липня","серпня","вересня","жовтня","листопада","грудня"];

  function each(sel, fn) { Array.prototype.forEach.call(document.querySelectorAll(sel), fn); }
  function hide(el) { if (el) el.style.display = "none"; }

  var tsina = Number(N.tsina) || 0;
  var stara = Number(N.staraTsina) || 0;

  // Кінець знижки — кінець вказаного дня за київським часом
  var kinets = null, dataTekst = "";
  if (N.kinetsZnyzhky) {
    var p = String(N.kinetsZnyzhky).split("-");
    if (p.length === 3) {
      kinets = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2], 21, 59, 59)); // 23:59:59 за Києвом (взимку)
      dataTekst = (+p[2]) + " " + MISYATSI[+p[1] - 1];
    }
  }
  var znyzhkaDiye = stara > tsina && (!kinets || Date.now() < kinets.getTime());
  var tsinaZaraz = znyzhkaDiye ? tsina : (stara > tsina ? stara : tsina);

  var dani = {
    tsina: tsinaZaraz,
    staraTsina: stara,
    znyzhka: stara > 0 ? Math.round((1 - tsina / stara) * 100) : 0,
    ekonomiya: stara - tsina,
    dataZnyzhky: dataTekst,
    dostup: N.dostup || "",
    dostupVelyka: N.dostup ? N.dostup.charAt(0).toUpperCase() + N.dostup.slice(1) : "",
    aparat: N.aparat || "",
    fop: N.fop || "",
    rnokpp: N.rnokpp || "",
    adresaFop: N.adresaFop || "",
    email: N.email || "",
    instagram: N.instagram || "",
    telefonDlyaTekstu: N.telefonDlyaTekstu || "",
    dataDokumentiv: N.dataDokumentiv || "",
    sayt: location.hostname || ""
  };

  each("[data-s]", function (el) {
    var k = el.getAttribute("data-s");
    if (k in dani) el.textContent = dani[k];
  });

  // Показувати блок лише якщо значення заповнене
  each("[data-show-if]", function (el) {
    if (!dani[el.getAttribute("data-show-if")]) hide(el);
  });

  var poleTsina = document.getElementById("pole-tsina");
  if (poleTsina) poleTsina.value = tsinaZaraz + " грн";

  // Якщо знижки немає або вона закінчилась — ховаємо все про знижку
  if (!znyzhkaDiye) {
    each('[data-s="staraTsina"], [data-s="znyzhka"]', function (el) {
      hide(el.closest("[data-znyzhka]") || el);
    });
    each('[data-s="ekonomiya"], [data-s="dataZnyzhky"]', function (el) { hide(el.closest("p") || el); });
    hide(document.getElementById("taimer"));
  }

  // Посилання
  var tel = (N.telefon || "").replace(/\s/g, "");
  var links = {
    instagram: N.instagram ? "https://instagram.com/" + N.instagram : "",
    tgchat: tel ? "https://t.me/" + tel : "",
    viber: tel ? "viber://chat?number=" + encodeURIComponent(tel) : "",
    kanal: N.telegramKanal || "",
    // Кнопки «Купити»: ведуть на оплату WayForPay; поки посилання немає — у Telegram до Світлани
    oplata: N.posylannyaNaOplatu || (tel ? "https://t.me/" + tel : ""),
    email: N.email ? "mailto:" + N.email : ""
  };
  each("[data-link]", function (el) {
    var href = links[el.getAttribute("data-link")];
    if (href) el.setAttribute("href", href); else hide(el);
  });

  // Таймер
  var t = document.getElementById("taimer");
  if (t && znyzhkaDiye && kinets) {
    var d = t.querySelector("[data-t=d]"), h = t.querySelector("[data-t=h]"),
        m = t.querySelector("[data-t=m]"), s = t.querySelector("[data-t=s]");
    var tick = function () {
      var left = Math.max(0, kinets.getTime() - Date.now());
      var sec = Math.floor(left / 1000);
      d.textContent = Math.floor(sec / 86400);
      h.textContent = String(Math.floor(sec % 86400 / 3600)).padStart(2, "0");
      m.textContent = String(Math.floor(sec % 3600 / 60)).padStart(2, "0");
      s.textContent = String(sec % 60).padStart(2, "0");
      if (left <= 0) location.reload();
    };
    tick(); setInterval(tick, 1000);
  }

  // Карусель відгуків: активна крапка
  var kar = document.getElementById("karusel"), kr = document.getElementById("krapky");
  if (kar && kr) {
    kar.addEventListener("scroll", function () {
      var items = kar.children, w = items[0] ? items[0].offsetWidth + 12 : 1;
      var i = Math.round(kar.scrollLeft / w);
      Array.prototype.forEach.call(kr.children, function (dot, j) {
        dot.style.width = j === i ? "18px" : "6px";
        dot.style.background = j === i ? "#E3C99A" : "rgba(255,255,255,.35)";
      });
    }, { passive: true });
  }

  // Нижня кнопка «Купити» ховається, коли видно форму
  var bar = document.getElementById("nyzhnya-knopka"), forma = document.getElementById("zamovlennya");
  if (bar && forma && "IntersectionObserver" in window) {
    new IntersectionObserver(function (e) {
      bar.style.transform = e[0].isIntersecting ? "translateY(120%)" : "none";
    }).observe(forma);
  }

  // Сторінка «Переходимо до оплати»
  var oplata = document.getElementById("oplata-status");
  if (oplata) {
    if (N.posylannyaNaOplatu) {
      setTimeout(function () { location.replace(N.posylannyaNaOplatu); }, 900);
    } else {
      oplata.textContent = "Дякуємо, заявку отримано! Ми зв'яжемося з вами найближчим часом і надішлемо посилання на оплату.";
    }
  }
})();
