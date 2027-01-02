// Dibujos del libro llevados a la pantalla: la curva del estrógeno, las mariposas y la escala.
export const esc = (x) => String(x == null ? '' : x).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// *así* sale en cursiva roja y **así** en negrita, como en el libro
export const con = (x) => esc(x).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\*(.+?)\*/g, '<em>$1</em>');
export const pon = (frase, ...v) => v.reduce((t, x) => t.replace(/%[sd]/, () => x), frase);

export const mariposa = (clase) => `<span class="mariposa ${clase}" aria-hidden="true"><img src="img/mariposa.svg" alt="" width="120" height="120"></span>`;

// La misma serie del gráfico «El estrógeno no baja en línea recta» (Capítulo 11)
function serie() {
  const a = 0.26, b = 0.70, s = [];
  for (let i = 0; i <= 60; i++) { const t = a * i / 60; s.push([t, 0.62 + 0.18 * Math.sin(t / a * 6 * 2 * Math.PI)]); }
  [[.29, .86], [.32, .40], [.36, .95], [.39, .30], [.43, .70], [.46, .22], [.50, .90], [.53, .35], [.56, .62], [.59, .18], [.62, .55], [.65, .16], [.68, .30], [b, .14]].forEach((p) => s.push(p));
  for (let i = 1; i <= 30; i++) s.push([b + (1 - b) * i / 30, 0.13 + 0.012 * Math.sin(i * 1.7)]);
  return s;
}
const valorEn = (s, t) => {
  for (let i = 1; i < s.length; i++) if (s[i][0] >= t) {
    const [t0, v0] = s[i - 1], [t1, v1] = s[i];
    return v0 + (v1 - v0) * ((t - t0) / ((t1 - t0) || 1));
  }
  return s[s.length - 1][1];
};

export function curva(txt, t) {
  const W = 340, top = 34, alto = 92, x = (u) => 4 + (W - 8) * u, y = (v) => top + alto * (1 - v), s = serie();
  const fase = t < 0.26 ? 0 : t < 0.70 ? 1 : 2;
  const lim = [[0, .26], [.26, .70], [.70, 1]][fase];
  const linea = s.map((p, i) => (i ? 'L' : 'M') + x(p[0]).toFixed(1) + ' ' + y(p[1]).toFixed(1)).join('');
  const px = x(t), py = y(valorEn(s, t));
  const ancho = 84, bx = Math.min(Math.max(px - ancho / 2, 2), W - ancho - 2);
  const centros = [.13, .48, .85];
  return `<svg class="curva" viewBox="0 0 ${W} 164" role="img" aria-label="${esc(txt.titulo)}. ${esc(txt.aqui)}: ${esc(txt.fases[fase])}">
    <rect class="c-zona" x="${x(lim[0])}" y="${top}" width="${x(lim[1]) - x(lim[0])}" height="${alto}"/>
    <line class="c-eje" x1="4" x2="${W - 4}" y1="${top + alto}" y2="${top + alto}"/>
    <line class="c-ultima" x1="${x(.7)}" x2="${x(.7)}" y1="${top}" y2="${top + alto}"/>
    <path class="c-linea" d="${linea}" pathLength="1"/>
    ${txt.fases.map((f, i) => `<text class="c-fase${i === fase ? ' es' : ''}" x="${x(centros[i])}" y="${top + alto + 17}" text-anchor="middle">${esc(f)}</text>`).join('')}
    <text class="c-fase c-regla" x="${x(.7)}" y="${top + alto + 32}" text-anchor="middle">${esc(txt.ultima)}</text>
    <g class="c-aqui"><line x1="${px}" x2="${px}" y1="22" y2="${py}"/><rect x="${bx}" y="2" width="${ancho}" height="21" rx="2"/>
      <text x="${bx + ancho / 2}" y="16.5" text-anchor="middle">${esc(txt.aqui)}</text><circle class="c-onda" cx="${px}" cy="${py}" r="5"/><circle cx="${px}" cy="${py}" r="5"/></g>
  </svg>`;
}

// Las cuatro franjas de «Dónde estás hoy», con la nota marcada
export function franjas(D, nota) {
  return `<div class="franjas">${D.bandas.map((b, i) => {
    const aqui = nota >= b.de && nota <= b.a;
    return `<div class="franja f${i}${aqui ? ' es' : ''}" style="flex:${b.a - b.de + 1}"><b>${b.de} a ${b.a}</b><span>${esc(b.nombre)}</span></div>`;
  }).join('')}</div>`;
}
