// The look of the table and the pen. Stored apart from the game, so scoring can never affect them.

export const THEMES = ['verde', 'azul', 'bordo', 'madera', 'papel'];
export const DEFAULT_THEME = 'verde';
export const PENS = ['azul', 'negra'];
export const DEFAULT_PEN = 'azul';

export const validTheme = (theme) => (THEMES.includes(theme) ? theme : DEFAULT_THEME);
export const validPen = (pen) => (PENS.includes(pen) ? pen : DEFAULT_PEN);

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
export const pen = choice('lapicera', 'anotador-de-truco-lapicera', validPen);
export const isPaper = () => theme.get() === 'papel';
