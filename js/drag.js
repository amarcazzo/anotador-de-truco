// Pointer-based dragging, because HTML drag and drop does not work reliably on touch.
// It knows nothing about scoring: it reports taps and where points come from and go.

const THRESHOLD = 12;

export function enableDrag(board, { ghost, onTap, onPileTap, onDrop }) {
  let gesture = null;

  const sideAt = (x, y) => {
    // The ticket hangs over both sides: what counts is the side under it.
    const el = document.elementsFromPoint(x, y).find((hit) => !hit.closest('.entrada'))?.closest('.lado');
    return el ? Number(el.dataset.side) : null;
  };

  const moveGhost = ({ clientX, clientY }) => {
    gesture.ghost.style.translate = `${clientX}px ${clientY}px`;
    const over = sideAt(clientX, clientY);
    if (over === gesture.over) return;
    gesture.over = over;
    gesture.ghost.innerHTML = ghost(gesture.from, over);
    board.querySelectorAll('.lado').forEach((el, side) => el.classList.toggle('destino', side === over));
  };

  const start = (event) => {
    gesture.dragging = true;
    const { from } = gesture;
    if (from === null) return;
    gesture.ghost = document.createElement('div');
    gesture.ghost.className = 'fantasma';
    document.body.append(gesture.ghost);
    if (from !== 'pila') {
      board.classList.add('quitando');
      board.querySelector(`.lado[data-side="${from}"]`).classList.add('levantado');
    }
    moveGhost(event);
  };

  const finish = () => {
    const done = gesture;
    gesture = null;
    done.ghost?.remove();
    board.classList.remove('quitando');
    board.querySelectorAll('.lado').forEach((el) => el.classList.remove('destino', 'levantado'));
    return done;
  };

  board.addEventListener('pointerdown', (event) => {
    if (gesture || event.button !== 0 || event.target.closest('button')) return;
    const side = event.target.closest('.lado');
    const pile = event.target.closest('.pila');
    if (!side && !pile) return;
    let from = null;
    if (pile) from = 'pila';
    else if (event.target.closest('.grupo')) from = Number(side.dataset.side);
    gesture = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      tapped: pile ? 'pila' : Number(side.dataset.side),
      from,
      dragging: false,
      ghost: null,
    };
    board.setPointerCapture(event.pointerId);
  });

  board.addEventListener('pointermove', (event) => {
    if (event.pointerId !== gesture?.id) return;
    if (gesture.dragging) {
      if (gesture.ghost) moveGhost(event);
    } else if (Math.hypot(event.clientX - gesture.x, event.clientY - gesture.y) > THRESHOLD) {
      start(event);
    }
  });

  board.addEventListener('pointerup', (event) => {
    if (event.pointerId !== gesture?.id) return;
    const to = sideAt(event.clientX, event.clientY);
    const { dragging, from, tapped } = finish();
    if (dragging) {
      if (from !== null) onDrop(from, to);
    } else if (tapped === 'pila') onPileTap();
    else onTap(tapped);
  });

  for (const type of ['pointercancel', 'lostpointercapture']) {
    board.addEventListener(type, (event) => {
      if (event.pointerId === gesture?.id) finish();
    });
  }
}
