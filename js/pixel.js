/* Meta Pixel de todas as paginas do site. O ID mora no banco
   (quiz_templates.schema.rastreio.meta_pixel, o mesmo modelo que o quiz e a
   pagina de venda leem): trocar o pixel e UMA linha no banco, sem mexer aqui.
   Sem ID no banco, nada e carregado. So manda a visita (PageView), nunca dado
   de saude. Depende de js/medicao-config.js (window.MEDICAO). */
(function () {
  var c = window.MEDICAO;
  // O pixel e so de Vivir con Salud: a vitrine diz de qual pagina le o ID.
  var pagina = (window.VITRINE && window.VITRINE.pixelQuizId) || (c && c.quizId);
  if (!c || !c.url || !c.anon || !pagina || window.fbq) return;
  fetch(c.url + '/rest/v1/quiz_templates?select=rastreio:schema->rastreio&id=eq.' + pagina, {
    headers: { apikey: c.anon, Authorization: 'Bearer ' + c.anon }
  }).then(function (r) { return r.ok ? r.json() : []; }).then(function (l) {
    var id = l && l[0] && l[0].rastreio && l[0].rastreio.meta_pixel;
    if (!id || window.fbq) return;
    /* eslint-disable */
    !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
    n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
    n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
    t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}
    (window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
    /* eslint-enable */
    window.fbq('init', String(id));
    window.fbq('track', 'PageView');
  }).catch(function () {});
})();
