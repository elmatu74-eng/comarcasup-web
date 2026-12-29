/* Próximas fechas — Comarca SUP
   Lee el mismo listado que Difusiones Superas (una sola fuente) y arma las
   tarjetas dentro de <div id="lista-fechas">. Oculta solas las fechas pasadas. */
(function () {
  /* Fechas propias destacadas: se ocultan solas al día siguiente de data-hasta */
  var h0 = new Date(); h0.setHours(0, 0, 0, 0);
  Array.prototype.forEach.call(document.querySelectorAll('[data-hasta]'), function (n) {
    var p = n.getAttribute('data-hasta').split('-');
    if (new Date(+p[0], +p[1] - 1, +p[2]) < h0) n.hidden = true;
  });
})();
(function () {
  var FUENTE = 'https://difusionessuperas.netlify.app/';
  var cont = document.getElementById('lista-fechas');
  if (!cont) return;
  var hoy = new Date(); hoy.setHours(0, 0, 0, 0);
  var MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

  function el(tag, cls, texto) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (texto != null) n.textContent = texto;
    return n;
  }
  function fecha(s) { var p = String(s).split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function caja(e) {
    if (e.caja) return e.caja;
    var d = fecha(e.desde), h = fecha(e.hasta || e.desde);
    if (+d === +h) return { grande: ('0' + d.getDate()).slice(-2), chica: MESES[d.getMonth()], tipo: 'dia' };
    if (d.getMonth() === h.getMonth()) return { grande: d.getDate() + '–' + h.getDate(), chica: MESES[d.getMonth()], tipo: 'rango' };
    return { grande: d.getDate() + '/' + (d.getMonth() + 1) + '–' + h.getDate() + '/' + (h.getMonth() + 1), chica: String(h.getFullYear()), tipo: 'rango' };
  }
  function tarjeta(e) {
    var a = el('article', 'ev-card');
    var c = caja(e);
    var box = el('div', 'ev-date' + (c.tipo !== 'dia' ? ' ev-date--wide' : ''));
    box.appendChild(el('b', null, c.grande));
    box.appendChild(el('small', null, c.chica));
    a.appendChild(box);
    var txt = el('div', 'ev-txt');
    txt.appendChild(el('h3', null, e.titulo));
    if (e.lugar) txt.appendChild(el('p', 'ev-lugar', e.lugar));
    if (e.categorias && e.categorias.length) {
      txt.appendChild(el('p', 'ev-cats', e.categorias.map(function (k) { return k.nombre; }).join(' · ')));
    }
    if (e.organiza) txt.appendChild(el('p', 'ev-org', 'Organiza: ' + e.organiza));
    if (e.link && /^https:\/\//.test(e.link)) {
      var l = el('a', 'ev-link', 'Más info');
      l.href = e.link; l.target = '_blank'; l.rel = 'noopener';
      txt.appendChild(l);
    }
    a.appendChild(txt);
    return a;
  }
  /* Las fechas que ya están como tarjeta destacada (data-evento-id visible) no se repiten en la lista */
  var destacados = {};
  Array.prototype.forEach.call(document.querySelectorAll('[data-evento-id]'), function (n) {
    if (!n.hidden) destacados[n.getAttribute('data-evento-id')] = true;
  });
  fetch(FUENTE + 'eventos.json', { cache: 'no-cache' })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (data) {
      var lista = (data.eventos || [])
        .filter(function (e) { return fecha(e.hasta || e.desde) >= hoy && !destacados[e.id]; })
        .sort(function (x, y) { return x.desde < y.desde ? -1 : x.desde > y.desde ? 1 : 0; });
      cont.textContent = '';
      if (!lista.length) { cont.appendChild(el('p', 'ev-vacio', 'Pronto sumamos nuevas fechas.')); return; }
      lista.forEach(function (e) { cont.appendChild(tarjeta(e)); });
    })
    .catch(function () {
      cont.textContent = '';
      cont.appendChild(el('p', 'ev-vacio', 'No pudimos cargar las fechas. Mirá @comarca_sup en Instagram.'));
    });
})();
