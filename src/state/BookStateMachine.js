// Pure navigation state: no Three.js, no DOM. One transition at a time.
export const states = Object.freeze({
  closed: 'closed',
  opening: 'opening',
  open: 'open',
  turning: 'turning',
  closing: 'closing'
});

export function createBookState(leafCount, {onChange = () => {}} = {}) {
  let state = states.closed;
  let pageIndex = 0;
  let available = true;

  function set(next) {
    state = next;
    onChange(snapshot());
  }

  function snapshot() {
    return {state, pageIndex, leafCount, available};
  }

  function canToggle() {
    return available && pageIndex === 0 && (state === states.closed || state === states.open);
  }

  function canTurn(direction) {
    const target = pageIndex + direction;
    return available && state === states.open && target >= 0 && target <= leafCount;
  }

  return {
    snapshot,
    get state() { return state; },
    get pageIndex() { return pageIndex; },
    canToggle,
    canTurn,
    // Returns {opening} or null when the transition is not allowed.
    beginToggle() {
      if (!canToggle()) return null;
      const opening = state === states.closed;
      set(opening ? states.opening : states.closing);
      return {opening};
    },
    finishToggle() {
      if (state === states.opening) set(states.open);
      else if (state === states.closing) set(states.closed);
    },
    // Returns the leaf to animate, or null when the turn is not allowed.
    beginTurn(direction) {
      if (direction !== 1 && direction !== -1) return null;
      if (!canTurn(direction)) return null;
      const target = pageIndex + direction;
      const leafIndex = direction > 0 ? pageIndex : target;
      set(states.turning);
      return {direction, target, leafIndex};
    },
    finishTurn(target) {
      if (state !== states.turning) return;
      pageIndex = target;
      set(states.open);
    },
    setAvailable(value) {
      available = value;
      onChange(snapshot());
    },
    reset() {
      pageIndex = 0;
      set(states.closed);
    }
  };
}
