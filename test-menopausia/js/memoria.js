// Lo que queda guardado en el celular de la lectora: su día 1, su último intento y lo que
// va respondiendo, para que cerrar la página no le borre el camino.
const CLAVE = 'menopausia_tests';
const VACIO = { nombre: '', pais: '', fone: '', intentos: [], curso: null, pendiente: null };

export function leer() {
  try { return Object.assign({}, VACIO, JSON.parse(localStorage.getItem(CLAVE) || '{}')); }
  catch (e) { return Object.assign({}, VACIO); }
}
export function guardar(cambios) {
  const todo = Object.assign(leer(), cambios);
  try { localStorage.setItem(CLAVE, JSON.stringify(todo)); } catch (e) { /* navegación privada */ }
  return todo;
}
export function borrar() {
  try { localStorage.removeItem(CLAVE); } catch (e) { /* nada que borrar */ }
}
// El día 1 no se toca nunca; de ahí en adelante queda solo el intento más reciente.
export function sumarIntento(intento) {
  const { intentos } = leer();
  return guardar({ intentos: intentos.length ? [intentos[0], intento] : [intento], curso: null });
}
