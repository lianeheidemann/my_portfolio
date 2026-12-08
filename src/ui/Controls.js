import { states } from '../state/BookStateMachine.js';

// HTML controls (accessible alternative to clicking the 3D album).
export function createControls(container, {onToggle, onPrevious, onNext}) {
  const control = button('portfolio-control', onToggle);
  const nav = document.createElement('div');
  nav.className = 'portfolio-nav';
  const previous = button('portfolio-nav__button', onPrevious, 'Voltar');
  const next = button('portfolio-nav__button', onNext, 'Avançar');
  const counter = document.createElement('span');
  counter.className = 'portfolio-nav__counter';
  counter.setAttribute('aria-live', 'polite');
  nav.append(previous, counter, next);
  container.append(nav, control);

  function sync({state, pageIndex, leafCount, available}) {
    const open = state === states.open;
    control.textContent = state === states.closed ? 'Abrir portfólio' : open ? 'Fechar portfólio' : 'Aguarde…';
    control.disabled = !available || (state !== states.closed && (!open || pageIndex !== 0));
    control.setAttribute('aria-expanded', String(open));
    nav.hidden = !(open || state === states.turning);
    previous.disabled = !available || !open || pageIndex === 0;
    next.disabled = !available || !open || pageIndex === leafCount;
    counter.textContent = pageIndex + ' / ' + leafCount;
  }

  return {
    sync,
    focusToggle() { control.focus({preventScroll: true}); }
  };
}

function button(className, onClick, text = '') {
  const element = document.createElement('button');
  element.type = 'button';
  element.className = className;
  element.textContent = text;
  element.addEventListener('click', onClick);
  return element;
}
