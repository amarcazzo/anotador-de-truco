// How the game looks: table, counters, beans and pen. Stored apart from the game,
// so scoring can never affect them.

export const THEMES = ['verde', 'azul', 'bordo', 'madera', 'papel'];
export const DEFAULT_THEME = 'verde';
export const WOODS = ['roble', 'cedro', 'clasica'];
export const DEFAULT_WOOD = 'roble';
export const PENS = ['azul', 'negra'];
export const DEFAULT_PEN = 'azul';
export const COUNTERS = ['porotos', 'fosforos', 'fernet'];
export const BEANS = ['blanco', 'negro', 'colorado', 'overo'];
export const DEFAULT_BEANS = ['blanco', 'negro']; // Nosotros, Ellos

export const validTheme = (theme) => (THEMES.includes(theme) ? theme : DEFAULT_THEME);
export const validWood = (wood) => (WOODS.includes(wood) ? wood : DEFAULT_WOOD);
export const validPen = (pen) => (PENS.includes(pen) ? pen : DEFAULT_PEN);
export const validCounter = (counter) => (COUNTERS.includes(counter) ? counter : COUNTERS[0]);
export const validBean = (side) => (bean) => (BEANS.includes(bean) ? bean : DEFAULT_BEANS[side]);

// Each choice is a data attribute on <html> that the styles react to.
function choice(attribute, key, valid) {
  return {
    get: () => document.documentElement.dataset[attribute],
    load() {
      let saved = null;
      try { saved = localStorage.getItem(key); } catch { /* storage blocked */ }
      document.documentElement.dataset[attribute] = valid(saved);
    },
    set(value) {
      document.documentElement.dataset[attribute] = value;
      try { localStorage.setItem(key, value); } catch { /* not saved */ }
    },
  };
}

export const theme = choice('mesa', 'anotador-de-truco-mesa', validTheme);
export const wood = choice('madera', 'anotador-de-truco-madera', validWood);
export const pen = choice('lapicera', 'anotador-de-truco-lapicera', validPen);
export const counter = choice('tantos', 'anotador-de-truco-tantos', validCounter);
export const beans = [0, 1].map((side) =>
  choice(`porotos${side}`, `anotador-de-truco-porotos-${side}`, validBean(side)));

// What points are made of right now: paper is always written on.
export const piece = () => (theme.get() === 'papel' ? 'trazos' : counter.get());
