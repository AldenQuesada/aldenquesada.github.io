// Todo lo que sale por la red: países, eventos y respuestas. Usa el mismo modelo `menopausia`
// del banco y las mismas funciones del motor de /test-diabetes/, así las estadísticas siguen juntas.
// Nada de aquí puede frenar a la lectora: si la red falla, el resultado se muestra igual.
const CFG = window.QUIZ_CONFIG || {};
const url = new URLSearchParams(location.search);

export const VISTA = url.get('ver');          // ?ver=… enseña un resultado de ejemplo: no envía nada
const SLUG = 'menopausia';
const sesion = (crypto.randomUUID && crypto.randomUUID()) || String(Date.now()) + Math.random().toString(16).slice(2);
const fbclid = url.get('fbclid');
const utm = {
  source: url.get('utm_source') || 'libro', medium: url.get('utm_medium') || 'qrcode',
  campaign: url.get('utm_campaign') || null, content: url.get('utm_content') || null, term: url.get('utm_term') || null
};

// ?interno=1 marca este navegador como nuestro (la misma marca de los otros tests)
let interno = false;
try {
  if (url.get('interno') === '0') localStorage.removeItem('insonia_interno');
  else if (url.get('interno') !== null) localStorage.setItem('insonia_interno', '1');
  interno = localStorage.getItem('insonia_interno') === '1';
} catch (e) { /* sin almacenamiento */ }

const cab = () => ({ apikey: CFG.anon, Authorization: 'Bearer ' + CFG.anon, 'Content-Type': 'application/json' });
const traer = (camino) => fetch(CFG.url + '/rest/v1/' + camino, { headers: cab() }).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); });

let quiz = null;
const listo = VISTA !== null ? Promise.resolve(null)
  : traer('quiz_templates?select=id,ddi_padrao&slug=eq.' + SLUG + '&active=eq.true').then((l) => (quiz = l[0] || null)).catch(() => null);

let paises = null;
export function cargarPaises() {
  if (!paises) {
    paises = traer('paises?select=codigo,nome,ddi,bandeira,min_digitos,max_digitos,digitos_exatos&ativo=eq.true&order=ordem&limit=300')
      .then((l) => (Array.isArray(l) ? l : [])).catch(() => { paises = null; return []; });
  }
  return paises;
}
export const paisInicial = () => (quiz && quiz.ddi_padrao) || 'MX';

export function evento(tipo, passo, extra, cerrando) {
  if (VISTA !== null) return;
  const metadata = Object.assign({}, extra, interno ? { interno: true } : {});
  const mandar = () => {
    if (!quiz) return;
    fetch(CFG.url + '/rest/v1/quiz_events', {
      method: 'POST', keepalive: !!cerrando, headers: Object.assign(cab(), { Prefer: 'return=minimal' }),
      body: JSON.stringify({ quiz_id: quiz.id, session_id: sesion, tipo, passo: passo || 0, metadata })
    }).catch(() => {});
  };
  // Al cerrar no se puede esperar una promesa: se manda ya o se pierde.
  if (cerrando) mandar(); else listo.then(mandar);
}

export function contexto() {
  const ua = navigator.userAgent || '';
  return {
    utm, fbclid: !!fbclid, ref: (document.referrer || '').slice(0, 120), movel: /Mobi|Android|iPhone|iPod/i.test(ua),
    app: /Instagram/i.test(ua) ? 'instagram' : /FBAN|FBAV/i.test(ua) ? 'facebook' : /TikTok/i.test(ua) ? 'tiktok' : '',
    largura: window.innerWidth, idioma_nav: (navigator.language || '').slice(0, 5), ms_carga: Math.round(performance.now())
  };
}

// Devuelve true si el banco confirmó. Ocho segundos como máximo.
export async function enviar(persona, respuestas) {
  if (VISTA !== null) return true;
  const corte = new AbortController();
  const reloj = setTimeout(() => corte.abort(), 8000);
  try {
    const r = await fetch(CFG.url + '/rest/v1/rpc/submit_quiz', {
      method: 'POST', headers: cab(), signal: corte.signal,
      body: JSON.stringify({
        p_slug: SLUG, p_answers: respuestas, p_nome: persona.nombre, p_whatsapp: persona.fone, p_sexo: 'f',
        p_pais: persona.pais || null, p_fbclid: fbclid, p_session_id: sesion, p_utm: utm
      })
    });
    const j = await r.json();
    return !!(j && j.ok);
  } catch (e) { return false; } finally { clearTimeout(reloj); }
}
