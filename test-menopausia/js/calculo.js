// Cuentas de los dos tests. Solo funciones puras: sin pantalla, sin red.
// La nota 0 a 13 es la MISMA del libro: cada señal con intensidad 1 o más vale un Sí.

export const suma = (o, ids) => ids.reduce((t, id) => t + (o[id] || 0), 0);
export const contarSi = (o, ids) => ids.filter((id) => (o[id] || 0) > 0).length;

// Señales que aplican: sin menstruación posible no se pregunta por ella y cuenta como No.
export function senalesDe(D, ultima) {
  const fuera = ultima === 'doce' || ultima === 'sin_utero' ? D.senales.sin_regla : [];
  return D.senales.lista.filter((q) => !fuera.includes(q.id));
}

// Etapa: el criterio del Capítulo 11 (doce meses consecutivos sin sangrado).
export function etapa(ultima, m) {
  if (ultima === 'doce') return 'post';
  if (ultima === 'sin_utero') return 'sin_utero';
  if (ultima === 'hormonas') return 'hormonas';
  if (ultima === 'meses') return 'peri_tardia';
  if (m.m01 > 0) return 'peri';
  return m.m03 > 0 ? 'peri_sofocos' : 'regular';
}

// La franja sale de la nota; su texto se ajusta a la etapa para que las dos lecturas nunca se contradigan
// («comenzó la transición» no le sirve a quien ya pasó doce meses sin menstruar).
export function banda(D, nota, et) {
  const b = D.bandas.find((x) => nota >= x.de && nota <= x.a), grupo = ['post', 'sin_utero', 'hormonas'].includes(et) ? 'fuera' : et;
  return Object.assign({}, b, (b.segun || {})[grupo]);
}

export function resumen(D, intento) {
  const { ultima, m, r } = intento;
  const idsM = D.senales.lista.map((q) => q.id);
  const idsR = D.raros.lista.map((q) => q.id);
  const aplican = senalesDe(D, ultima).map((q) => q.id);
  const nota = contarSi(m, idsM), et = etapa(ultima, m);
  const grupos = D.senales.grupos.map((g) => {
    const ids = g.ids.filter((id) => aplican.includes(id));
    return { nombre: g.nombre, total: ids.length, si: contarSi(m, ids), puntos: suma(m, ids), max: ids.length * 4 };
  }).filter((g) => g.total > 0);
  const mayor = grupos.reduce((a, g) => (g.puntos > 0 && (!a || g.puntos / g.max > a.puntos / a.max) ? g : a), null);
  return {
    etapa: et, nota, banda: banda(D, nota, et), grupos, mayor,
    intensidad: suma(m, idsM), raros: suma(r, idsR),
    rarosMarcados: ordenar(D.raros.lista, r),
    cuidados: cuidados(D, m, r)
  };
}

// De la más fuerte a la más leve; a igual fuerza, el orden del libro.
export function ordenar(lista, valores) {
  return lista.map((q, i) => ({ q, i, n: valores[q.id] || 0 }))
    .filter((x) => x.n > 0)
    .sort((a, b) => b.n - a.n || a.i - b.i);
}

// Lo que más pesa y TIENE página en el libro; un mismo destino aparece una sola vez.
export function cuidados(D, m, r, tope = 5) {
  const todo = ordenar(D.senales.lista, m).concat(ordenar(D.raros.lista, r))
    .filter((x) => x.q.libro).sort((a, b) => b.n - a.n);
  const salida = [];
  for (const x of todo) {
    const igual = salida.find((y) => y.libro === x.q.libro);
    if (igual) { igual.nombres.push(x.q.nombre); continue; }
    if (salida.length < tope) salida.push({ libro: x.q.libro, nombres: [x.q.nombre], n: x.n });
  }
  return salida;
}

// Los síntomas que más cambiaron entre el primer intento y el último (hacia menos).
export function mejoras(D, antes, ahora, tope = 3) {
  const todo = D.senales.lista.map((q) => ({ q, a: antes.m[q.id] || 0, b: ahora.m[q.id] || 0 }))
    .concat(D.raros.lista.map((q) => ({ q, a: antes.r[q.id] || 0, b: ahora.r[q.id] || 0 })));
  return todo.filter((x) => x.b < x.a).sort((x, y) => (y.a - y.b) - (x.a - x.b) || y.a - x.a).slice(0, tope);
}

// Día del programa contado por fecha de calendario: el primer test es el día 1.
export function diaDelPrograma(desde, hasta) {
  const d = (f) => { const x = new Date(f); return Date.UTC(x.getFullYear(), x.getMonth(), x.getDate()); };
  return Math.max(1, Math.round((d(hasta) - d(desde)) / 86400000) + 1);
}
