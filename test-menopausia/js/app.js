// El camino: portada → nombre → etapa → 13 señales → puente → 13 síntomas raros → WhatsApp → resultado.
// Los textos viven en dados/tests.json; las cuentas, en calculo.js; la red, en envio.js.
import { esc, con, pon, mariposa } from './figuras.js';
import { resumen, senalesDe, suma, diaDelPrograma } from './calculo.js';
import { leer, guardar, borrar, sumarIntento } from './memoria.js';
import { VISTA, cargarPaises, paisInicial, evento, contexto, enviar } from './envio.js';
import { pintarResultado } from './resultado.js';

const app = document.getElementById('app');
let D, C = nuevo(), pantalla = 'cargando', passo = 0, salio = false, acabo = false;
const abrio = Date.now(), fono = { digitos: 0, valido: false };

function nuevo() { return { nombre: '', ultima: '', m: {}, r: {}, i: 0 }; }
const nombreCorto = (n) => { const x = (n || '').trim().split(/\s+/)[0] || ''; return x.charAt(0).toUpperCase() + x.slice(1); };

// ── El orden de las pantallas depende de la etapa: sin menstruación no se pregunta por ella
function camino() {
  const p = [{ k: 'ultima' }];
  senalesDe(D, C.ultima).forEach((q) => p.push({ k: 'senal', q }));
  p.push({ k: 'puente' });
  D.raros.lista.forEach((q) => p.push({ k: 'raro', q }));
  return p;
}

// ── Navegación: el botón «atrás» del celular vuelve una pregunta, no cierra el test
function mostrar(vista, guardarPaso = true) {
  if (guardarPaso) history.pushState({ vista, antes: pantalla }, '');
  pantalla = vista;
  const n = vista.startsWith('p:') ? +vista.slice(2) : -1;
  if (n >= 0) {
    const p = camino()[n];
    C.i = n; guardar({ curso: C });
    ({ ultima: pintarUltima, senal: pintarPregunta, raro: pintarPregunta, puente: pintarPuente }[p.k])(p, n);
  } else ({ portada: pintarPortada, nombre: pintarNombre, contacto: pintarContacto, resultado: verResultado }[vista])();
  scrollTo(0, 0);
  const foco = app.querySelector('h1');
  if (foco) { foco.setAttribute('tabindex', '-1'); foco.focus({ preventScroll: true }); }
}
addEventListener('popstate', (e) => {
  const v = (e.state && e.state.vista) || 'portada';
  mostrar(acabo && v !== 'resultado' ? 'portada' : v, false);
});
const seguir = (n) => (n + 1 < camino().length ? mostrar('p:' + (n + 1)) : terminar());

// ── Piezas
function riel(nombre, num, total) {
  return `<header class="riel"><button class="volver" type="button" aria-label="${esc(D.volver)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><p>${esc(nombre)}</p>${num ? `<p>${esc(pon(D.de, num, total))}</p>` : ''}</header>
    <div class="avance" role="progressbar" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${num}"><i style="--p:${num / total}"></i><b style="--p:${num / total}">${num || ''}</b></div>`;
}
const escala = (raro, actual) => `<div class="escala" role="group">${D.escala.map((o, n) => `<button type="button" class="opcion${actual === n ? ' elegida' : ''}" data-n="${n}"${actual === n ? ' aria-pressed="true"' : ''}>
    <i class="n${n}">${n}</i><span><strong>${esc(!n && raro ? o.t2 : o.t)}</strong>${o.d ? `: ${esc(o.d)}` : ''}</span></button>`).join('')}</div>`;
// Si retomó los tests a la mitad, la pregunta anterior no está en el historial: se abre directo.
function atras() {
  app.querySelector('.volver').onclick = () => {
    const n = pantalla.startsWith('p:') ? +pantalla.slice(2) : 0, previa = 'p:' + (n - 1);
    if (n > 0 && (history.state || {}).antes !== previa) { history.replaceState({ vista: previa, antes: 'portada' }, ''); mostrar(previa, false); } else history.back();
  };
}

// ── Pantallas
function pintarPortada() {
  const G = leer(), uno = G.intentos[0];
  if (uno && !VISTA) return pintarRegreso(G, uno);
  const P = D.portada;
  app.innerHTML = `<section class="portada"><div class="cima"><img class="rosa" src="img/rosa_abierta.webp" alt="" width="860" height="693">${mariposa('uno')}${mariposa('dos')}${mariposa('tres')}</div>
    <p class="libro"><span>Venciendo la</span><b>Menopausia</b><small>en 21 días de forma natural</small></p>
    <h1>${con(P.titulo)}</h1><ol class="tests">${P.tests.map((t) => `<li><i>${t.n}</i><span><strong>${esc(t.titulo)}</strong>${esc(t.texto)}</span></li>`).join('')}</ol>
    <p class="menor">${esc(P.nota)}</p><button class="boton" id="ir" type="button">${esc(P.boton)}</button></section>`;
  app.querySelector('#ir').onclick = () => {
    evento('start', 0);
    const g = leer().curso;      // si había dejado los tests a medias hoy, sigue donde quedó
    if (g && g.nombre && g.ultima && new Date(g.fecha).toDateString() === new Date().toDateString()) { C = g; mostrar('p:' + C.i); } else { C = nuevo(); mostrar('nombre'); }
  };
}

function pintarRegreso(G, uno) {
  const T = D.regreso, dia = diaDelPrograma(uno.fecha, new Date()), toca = dia >= 21, R = resumen(D, uno), n = nombreCorto(G.nombre);
  const repetir = `<button class="boton${toca ? '' : ' linea'}" id="otra" type="button">${esc(toca ? T.boton_dia21 : T.boton_repetir)}</button>`;
  const ver = `<button class="boton${toca ? ' linea' : ''}" id="ver" type="button">${esc(T.boton_ver)}</button>`;
  app.innerHTML = `<section class="portada vuelve"><div class="cima"><img class="rosa" src="img/rosa_abierta.webp" alt="" width="860" height="693">${mariposa('uno')}${mariposa('dos')}${mariposa('tres')}</div>
    <h1>${con(pon(T.titulo, n))}</h1><p>${esc(T.texto)} ${esc(toca ? T.listo : dia > 1 ? pon(T.antes, dia) : T.hoy)}</p>
    <div class="casillas"><div><span>${esc(D.senales.nombre)}</span><b>${R.nota}</b></div><div><span>${esc(D.raros.nombre)}</span><b>${R.raros}</b></div></div>
    <div class="acciones">${toca ? repetir + ver : ver + repetir}</div><button class="enlace" id="borrar" type="button">${esc(pon(T.borrar, n))}</button></section>`;
  app.querySelector('#otra').onclick = repetirTests;
  app.querySelector('#ver').onclick = () => mostrar('resultado');
  app.querySelector('#borrar').onclick = () => { borrar(); C = nuevo(); acabo = false; pintarPortada(); };
}
function repetirTests() { C = nuevo(); C.nombre = leer().nombre; C.fecha = new Date().toISOString(); acabo = false; evento('start', 0); mostrar('p:0'); }

function pintarNombre() {
  const T = D.nombre;
  app.innerHTML = `<section class="hoja">${riel(D.senales.nombre, 0, 13)}<div class="arte"><img class="rosa" src="img/rosa_boton.webp" alt="" width="860" height="844">${mariposa('uno')}</div><form class="centro"><h1>${esc(T.titulo)}</h1>
    <label class="campo"><span class="oculto">${esc(T.campo)}</span><input id="nombre" type="text" autocomplete="given-name" autocapitalize="words" maxlength="60" placeholder="${esc(T.campo)}" value="${esc(C.nombre)}"></label>
    <button class="boton" disabled>${esc(T.boton)}</button></form></section>`;
  atras();
  const c = app.querySelector('#nombre'), b = app.querySelector('.boton'), ver = () => { b.disabled = c.value.trim().length < 2; };
  c.oninput = ver; ver(); setTimeout(() => c.focus(), 60);
  app.querySelector('form').onsubmit = (e) => { e.preventDefault(); if (b.disabled) return; C.nombre = c.value.trim(); C.fecha = new Date().toISOString(); evento('answer', 0, { pergunta: 'nome' }); mostrar('p:0'); };
}

function pintarUltima(p, n) {
  const T = D.ultima_regla;
  app.innerHTML = `<section class="hoja">${riel(D.senales.nombre, 0, 13)}<div class="arte"><img class="rosa" src="img/rosa_boton.webp" alt="" width="860" height="844"></div>
    <div class="cuerpo"><p class="rotulo">${esc(T.rotulo)}</p><h1>${con(T.titulo)}</h1><div class="escala">${T.opciones.map((o) => `<button type="button" class="opcion sola${C.ultima === o.v ? ' elegida' : ''}" data-v="${o.v}"><span>${esc(o.t)}</span></button>`).join('')}</div></div></section>`;
  atras();
  elegir((b) => {
    C.ultima = b.dataset.v;
    const aplican = senalesDe(D, C.ultima).map((q) => q.id);
    D.senales.sin_regla.forEach((id) => { if (!aplican.includes(id)) C.m[id] = 0; });
    evento('answer', 0, { pergunta: 'ultima_regla', valor: C.ultima }); seguir(n);
  });
}

function pintarPregunta(p, n) {
  const raro = p.k === 'raro', T = raro ? D.raros : D.senales, q = p.q, num = T.lista.indexOf(q) + 1, donde = raro ? C.r : C.m;
  // la rosa del libro se abre a medida que ella avanza
  const arte = raro
    ? `<div class="arte"><img class="rosa" src="img/${num < 6 ? 'rosa_boton' : 'rosa_abierta'}.webp" alt="" width="860" height="760">${num > 3 ? mariposa('uno') : ''}${num > 8 ? mariposa('dos') : ''}</div>`
    : `<div class="foto"><img src="img/foto_${q.id}.webp" alt="" style="object-position:${q.foco}"></div>`;
  app.innerHTML = `<section class="hoja${raro ? ' raro' : ''}">${riel(T.nombre, num, 13)}${arte}
    <div class="cuerpo"><h1>${raro ? esc(q.nombre) : con(q.pregunta)}</h1><p class="apoyo">${esc(raro ? T.pregunta : q.apoyo)}</p>${escala(raro, donde[q.id])}</div></section>`;
  atras();
  const sig = camino()[n + 1];
  if (sig && sig.k === 'senal') new Image().src = `img/foto_${sig.q.id}.webp`;
  passo = raro ? 13 : num - 1;
  elegir((b) => {
    donde[q.id] = +b.dataset.n;
    if (!raro) evento('answer', passo, { pergunta: q.id, valor: donde[q.id] ? 'si' : 'no', nivel: donde[q.id] });
    else if (num === 13) evento('answer', 13, { pergunta: 'raros', valor: suma(C.r, D.raros.lista.map((x) => x.id)) });
    seguir(n);
  });
}

// Un toque contesta y avanza. El segundo toque sobre la misma pantalla no cuenta.
function elegir(alTocar) {
  let usado = false;
  app.querySelectorAll('.opcion').forEach((b) => { b.onclick = () => {
    if (usado) return; usado = true;
    app.querySelectorAll('.opcion').forEach((x) => x.classList.toggle('elegida', x === b));
    setTimeout(() => alTocar(b), 190);
  }; });
}

function pintarPuente(p, n) {
  const T = D.puente;
  app.innerHTML = `<section class="hoja">${riel(D.raros.nombre, 0, 13)}<div class="arte alta"><img class="rosa" src="img/rosa_boton.webp" alt="" width="860" height="844">${mariposa('uno')}</div>
    <div class="cuerpo"><p class="rotulo">${esc(T.rotulo)}</p><h1>${con(T.titulo)}</h1><p>${esc(T.texto)}</p><button class="boton" id="ir" type="button">${esc(T.boton)}</button></div></section>`;
  atras(); cargarPaises();
  app.querySelector('#ir').onclick = () => seguir(n);
}

// ── Final: quien ya dejó su número no lo escribe otra vez
function terminar() {
  const G = leer();
  if (G.fone) return cerrar({ nombre: C.nombre, pais: G.pais, fone: G.fone });
  cargarPaises().then((l) => (l.length ? mostrar('contacto') : cerrar({ nombre: C.nombre, pais: '', fone: '' })));
}

function pintarContacto() {
  const T = D.contacto;
  app.innerHTML = `<section class="hoja">${riel(D.raros.nombre, 13, 13)}<form class="centro"><p class="rotulo">${esc(T.rotulo)}</p><h1>${con(T.titulo)}</h1><p>${esc(T.texto)}</p>
    <div class="fono"><select id="pais" aria-label="${esc(T.pais)}"></select><input id="fone" type="tel" inputmode="numeric" autocomplete="tel-national" aria-label="${esc(T.campo)}" placeholder="${esc(T.campo)}"></div>
    <p class="aviso" id="aviso" role="status"></p><button class="boton" disabled>${esc(T.boton)}</button><p class="menor">${esc(T.privado)}</p></form></section>`;
  atras(); passo = 13; evento('contact', 13);
  const sel = app.querySelector('#pais'), fon = app.querySelector('#fone'), b = app.querySelector('.boton'), av = app.querySelector('#aviso');
  cargarPaises().then((l) => {
    const inicial = paisInicial();
    sel.innerHTML = l.map((p) => `<option value="${esc(p.codigo)}"${p.codigo === inicial ? ' selected' : ''}>${esc(p.bandeira)}  +${esc(p.ddi)}</option>`).join('');
    const pais = () => l.find((p) => p.codigo === sel.value);
    const ver = () => {
      const p = pais(), n = fon.value.replace(/\D/g, '').length, ok = !!p && n >= p.min_digitos && n <= p.max_digitos;
      fono.digitos = n; fono.valido = ok; b.disabled = !ok;
      av.textContent = n > 0 && !ok && p && p.digitos_exatos ? (p.min_digitos === p.max_digitos ? pon(T.digitos_uno, p.nome, p.min_digitos) : pon(T.digitos_dos, p.nome, p.min_digitos, p.max_digitos)) : '';
    };
    fon.oninput = ver; sel.onchange = () => { ver(); fon.focus(); }; ver(); setTimeout(() => fon.focus(), 60);
    app.querySelector('form').onsubmit = (e) => { e.preventDefault(); if (b.disabled) return; b.disabled = true; b.textContent = T.enviando; cerrar({ nombre: C.nombre, pais: sel.value, fone: fon.value }); };
  });
}

// Lo que se guarda: Sí o No por señal (la nota del banco es la del libro) más la intensidad
function respuestas(it, dia) {
  const R = resumen(D, it), o = {};
  D.senales.lista.forEach((q) => { o[q.id] = it.m[q.id] ? 'si' : 'no'; });
  return Object.assign(o, { ultima_regla: it.ultima, etapa: R.etapa, intensidad: it.m, intensidad_total: R.intensidad, raros: it.r, raros_total: R.raros, dia });
}

async function cerrar(persona) {
  if (acabo) return; acabo = true;
  const it = { fecha: new Date().toISOString(), ultima: C.ultima, m: C.m, r: C.r }, uno = leer().intentos[0];
  const envio = { persona, respuestas: respuestas(it, uno ? diaDelPrograma(uno.fecha, it.fecha) : 1) };
  sumarIntento(it); guardar({ nombre: persona.nombre, pais: persona.pais, fone: persona.fone });
  const ok = await enviar(envio.persona, envio.respuestas);
  // Si la red falló, el resultado sale igual y el envío queda para la próxima visita.
  if (!ok) { guardar({ pendiente: envio }); evento('erro', 13, { motivo: 'submit', pais: persona.pais }); }
  mostrar('resultado');
}
async function reenviar() {
  const p = leer().pendiente; if (!p) return;
  guardar({ pendiente: null });
  if (!(await enviar(p.persona, p.respuestas))) guardar({ pendiente: p });
}

function verResultado() {
  const G = leer(); acabo = true;
  pintarResultado(app, D, nombreCorto(G.nombre), G.intentos, repetirTests);
}

// ── Ejemplos para revisar el resultado sin responder nada: ?ver=peri | post | regular | utero | comparar
function ejemplo(cual) {
  const ms = D.senales.lista.map((q) => q.id), rs = D.raros.lista.map((q) => q.id), arma = (ids, v) => Object.fromEntries(ids.map((id, i) => [id, v[i]]));
  const E = {
    peri: ['reciente', [2, 0, 4, 3, 4, 2, 1, 0, 0, 2, 0, 0, 3], [0, 0, 2, 1, 0, 3, 2, 0, 3, 4, 2, 0, 1]],
    post: ['doce', [0, 0, 3, 2, 4, 3, 4, 3, 2, 3, 2, 3, 4], [3, 1, 0, 2, 1, 4, 0, 3, 2, 4, 3, 0, 2]],
    regular: ['reciente', [0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0], Array(13).fill(0)],
    utero: ['sin_utero', [0, 0, 3, 2, 2, 1, 0, 0, 0, 2, 0, 1, 0], [0, 0, 0, 0, 2, 1, 0, 0, 1, 0, 0, 0, 0]]
  };
  const un = (k, dias) => ({ fecha: new Date(Date.now() - dias * 864e5).toISOString(), ultima: E[k][0], m: arma(ms, E[k][1]), r: arma(rs, E[k][2]) });
  if (cual !== 'comparar') return [un(E[cual] ? cual : 'peri', 0)];
  const hoy = un('peri', 0); hoy.m = arma(ms, [1, 0, 2, 1, 1, 1, 0, 0, 0, 1, 0, 0, 2]); hoy.r = arma(rs, [0, 0, 1, 0, 0, 1, 1, 0, 1, 2, 1, 0, 1]);
  return [un('peri', 20), hoy];
}

// ── Salida: en qué pantalla se fue quien no terminó
function salir() {
  if (salio || acabo || !D || VISTA) return; salio = true;
  evento('abandon', passo, Object.assign({ tela: pantalla, segundos: Math.round((Date.now() - abrio) / 1000) }, pantalla === 'contacto' ? { digitos: fono.digitos, fone_valido: fono.valido } : {}), true);
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') salir(); });
addEventListener('pagehide', salir);

fetch('dados/tests.json').then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }).then((j) => {
  D = j;
  if (VISTA !== null) { pintarResultado(app, D, 'María', ejemplo(VISTA), () => location.assign('./')); return; }
  history.replaceState({ vista: 'portada' }, '');
  mostrar('portada', false);
  evento('page_view', 0, contexto());
  reenviar();
}).catch(() => { app.innerHTML = '<section class="hoja"><div class="centro"><h1>No pude cargar los tests</h1><p>Revisa la conexión y recarga la página en unos instantes.</p></div></section>'; });
