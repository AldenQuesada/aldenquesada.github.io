// La pantalla del resultado: etapa, puntuación, intensidad, síntomas raros y día 1 contra día 21.
import { esc, con, pon, mariposa, curva, franjas } from './figuras.js';
import { resumen, mejoras, diaDelPrograma } from './calculo.js';

const fecha = (f) => new Date(f).toLocaleDateString('es', { day: 'numeric', month: 'long', year: 'numeric' });
const ficha = (n, D) => `<span class="nivel n${n}"><b>${n}</b>${esc(D.escala[n].corto)}</span>`;

function bloqueEtapa(D, R) {
  const e = D.etapas[R.etapa];
  return `<section class="bloque"><h2>${esc(D.resultado.etapa)}</h2><p class="etapa">${esc(e.nombre)}</p>
    ${e.t !== undefined ? curva(D.curva, e.t) : ''}
    <p>${con(e.texto)}${e.con_senales && R.nota > 3 ? ' ' + esc(e.con_senales) : ''}</p>${e.joven ? `<p class="menor">${esc(D.etapa_joven)}</p>` : ''}
    ${e.alerta ? `<p class="alerta">${con(e.alerta)}</p>` : ''}</section>`;
}

function bloqueNota(D, R) {
  const T = D.resultado;
  return `<section class="bloque"><h2>${esc(T.puntuacion)}</h2>
    <p class="nota"><b data-cuenta="${R.nota}">${R.nota}</b><span>${esc(T.de13)}</span></p>
    ${franjas(D, R.nota)}<h3>${esc(R.banda.titulo)}</h3><p>${esc(R.banda.texto)}</p></section>`;
}

function bloqueGrupos(D, R) {
  const T = D.resultado;
  const cima = `<section class="bloque"><h2>${esc(T.intensidad)}</h2><p class="nota"><b data-cuenta="${R.intensidad}">${R.intensidad}</b><span>${esc(T.de52)}</span></p>`;
  if (!R.nota) return `${cima}<p>${esc(T.grupos_cero)}</p></section>`;
  return `${cima}<h3>${esc(T.grupos)}</h3><p>${esc(T.grupos_texto)}</p><div class="barras">
    ${R.grupos.map((g) => {
      const nivel = Math.ceil(g.puntos / g.max * 4);
      return `<div class="barra${g === R.mayor ? ' es' : ''}"><div class="barra-t"><strong>${esc(g.nombre)}</strong><span>${esc(pon(T.senales_de, g.si, g.total))}</span></div>
        <div class="via"><i class="n${nivel}" style="--w:${Math.round(g.puntos / g.max * 100)}%"></i></div></div>`;
    }).join('')}</div>
    <div class="leyenda" aria-hidden="true">${[1, 2, 3, 4].map((n) => `<span><i class="n${n}"></i>${esc(D.escala[n].corto)}</span>`).join('')}</div></section>`;
}

function bloqueRaros(D, R) {
  const T = D.resultado, l = R.rarosMarcados;
  return `<section class="bloque"><h2>${esc(T.raros)}</h2>
    <p class="nota"><b data-cuenta="${R.raros}">${R.raros}</b><span>${esc(T.de52)}</span></p>
    ${l.length ? `<p>${esc(T.raros_texto)}</p><ul class="lista">${l.map((x) => `<li><span>${esc(x.q.nombre)}</span>${ficha(x.n, D)}</li>`).join('')}</ul>` : `<p>${esc(T.raros_cero)}</p>`}</section>`;
}

function bloqueCuidado(D, R) {
  const T = D.resultado;
  if (!R.cuidados.length) return '';
  return `<section class="bloque claro"><h2>${esc(T.cuidado)}</h2><p>${esc(T.cuidado_texto)}</p><ol class="cuidados">
    ${R.cuidados.map((c) => { const [cap, ...r] = c.libro.split('. '); return `<li><strong>${esc(c.nombres.join(' y '))}</strong><span><b>${esc(cap)}</b> ${esc(r.join('. '))}</span></li>`; }).join('')}</ol></section>`;
}

function bloqueDias(D, intentos, R) {
  const T = D.resultado, [uno, dos] = intentos;
  if (!dos) {
    return `<section class="bloque"><h2>${esc(T.guardado)}</h2><p>${esc(T.guardado_texto)}</p><p class="menor">${esc(T.anota)}</p>
      <div class="casillas"><div><span>${esc(D.senales.nombre)}</span><b>${R.nota}</b></div><div><span>${esc(D.raros.nombre)}</span><b>${R.raros}</b></div></div></section>`;
  }
  const A = resumen(D, uno), dia = diaDelPrograma(uno.fecha, dos.fecha), m = mejoras(D, uno, dos);
  const fila = (n, a, b, max) => `<div class="cambio"><strong>${esc(n)}</strong>
    <div class="cambio-v"><span><small>Día 1</small>${a}</span><i aria-hidden="true">→</i><span class="hoy"><small>Día ${dia}</small>${b}</span></div>
    <div class="via doble"><i class="antes" style="--w:${a / max * 100}%"></i><i class="ahora" style="--w:${b / max * 100}%"></i></div></div>`;
  return `<section class="bloque claro primero"><h2>${esc(pon(T.comparar, dia))}</h2>${peso(R) > peso(A) ? `<p>${esc(T.comparar_mas_texto)}</p>` : ''}
    ${fila(D.senales.nombre, A.nota, R.nota, 13)}${fila(T.comparar_intensidad, A.intensidad, R.intensidad, 52)}${fila(D.raros.nombre, A.raros, R.raros, 52)}
    ${m.length ? `<h3>${esc(T.cambios)}</h3><ul class="lista">${m.map((x) => `<li><span>${esc(x.q.nombre)}</span><span class="de-a">${ficha(x.a, D)}<i aria-hidden="true">→</i>${ficha(x.b, D)}</span></li>`).join('')}</ul>` : ''}</section>`;
}

function bloqueRespuestas(D, it) {
  const tabla = (n, lista, v) => `<table><caption>${esc(n)}</caption><tbody>${lista.map((q, i) => `<tr><td>${i + 1}. ${esc(q.nombre)}</td><td>${ficha(v[q.id] || 0, D)}</td></tr>`).join('')}</tbody></table>`;
  return `<details class="respuestas"><summary>${esc(D.resultado.respuestas)}</summary>${tabla(D.senales.nombre, D.senales.lista, it.m)}${tabla(D.raros.nombre, D.raros.lista, it.r)}</details>`;
}

// En el día 21 lo primero que lee es cómo cambió; en el día 1, qué dice su puntuación.
const peso = (R) => R.intensidad + R.raros;
function titular(D, intentos, R) {
  if (intentos.length < 2) return R.banda.frase;
  const a = peso(resumen(D, intentos[0])), b = peso(R), T = D.resultado;
  return b < a ? T.comparar_mejor : b > a ? T.comparar_mas : T.comparar_igual;
}

// El texto que ella manda a quien quiera desde su propio WhatsApp
export function textoWhatsApp(D, nombre, it, R) {
  const e = D.etapas[R.etapa];
  const fuertes = R.rarosMarcados.concat(D.senales.lista.map((q, i) => ({ q, i, n: it.m[q.id] || 0 })).filter((x) => x.n))
    .filter((x) => x.n >= 3).sort((a, b) => b.n - a.n).slice(0, 6);
  return [`*Mis tests de la menopausia* · ${fecha(it.fecha)}`, nombre, '',
    `*Etapa:* ${e.corto || e.nombre}`, `*Puntuación:* ${R.nota} de 13`, `*Intensidad:* ${R.intensidad} de 52`, `*Síntomas raros:* ${R.raros} de 52`,
    ...(fuertes.length ? ['', '*Lo que más me pesa:*', ...fuertes.map((x) => `• ${x.q.nombre} (${D.escala[x.n].corto.toLowerCase()})`)] : []),
    '', D.aviso].join('\n');
}

export function pintarResultado(caja, D, nombre, intentos, alRepetir) {
  const it = intentos[intentos.length - 1], R = resumen(D, it), T = D.resultado;
  const wa = 'https://wa.me/?text=' + encodeURIComponent(textoWhatsApp(D, nombre, it, R));
  caja.innerHTML = `<article class="resultado">
    <header class="cima"><img class="rosa" src="img/rosa_abierta.webp" alt="" width="860" height="693">${mariposa('uno')}${mariposa('dos')}${mariposa('tres')}
      <p class="rotulo">${esc(T.rotulo)} · ${esc(fecha(it.fecha))}</p><h1 tabindex="-1">${con(pon(titular(D, intentos, R), nombre))}</h1></header>
    ${intentos.length > 1 ? bloqueDias(D, intentos, R) : ''}
    ${bloqueEtapa(D, R)}${bloqueNota(D, R)}${bloqueGrupos(D, R)}${bloqueRaros(D, R)}${bloqueCuidado(D, R)}
    ${intentos.length > 1 ? '' : bloqueDias(D, intentos, R)}
    <section class="bloque espera"><h2>${esc(T.espera)}</h2><p>${esc(T.espera_texto)}</p></section>
    ${bloqueRespuestas(D, it)}
    <div class="acciones"><a class="boton" href="${wa}" target="_blank" rel="noopener">${esc(T.whatsapp)}</a><button class="boton linea" id="pdf" type="button">${esc(T.pdf)}</button></div>
    <button class="enlace" id="repetir" type="button">${esc(T.repetir)}</button>
    <footer><p>${esc(D.aviso)}</p><p class="firma">${esc(D.firma)}</p></footer></article>`;
  const det = caja.querySelector('details');
  caja.querySelector('#pdf').onclick = () => { det.open = true; window.print(); };
  caja.querySelector('#repetir').onclick = alRepetir;
  animar(caja);
  return R;
}

// Las cifras y las barras crecen cuando entran en pantalla; sin movimiento si ella lo pidió así.
function animar(caja) {
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window);
  const bl = caja.querySelectorAll('.bloque');
  if (quieto) { bl.forEach((b) => b.classList.add('visto')); return; }
  const ojo = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    ojo.unobserve(e.target); e.target.classList.add('visto');
    e.target.querySelectorAll('[data-cuenta]').forEach((n) => {
      const fin = +n.dataset.cuenta, t0 = performance.now();
      const paso = (t) => { const k = Math.min(1, (t - t0) / 900); n.textContent = Math.round(fin * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(paso); };
      requestAnimationFrame(paso);
    });
  }), { rootMargin: '0px 0px -18% 0px' });
  bl.forEach((b) => ojo.observe(b));
}
