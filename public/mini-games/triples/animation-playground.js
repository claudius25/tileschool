const stage = document.querySelector('#stage');
const heading = document.querySelector('#outcome');
const pause = document.querySelector('#pause');
const previews = document.querySelectorAll('[data-preview]');
const weather = document.querySelector('.weather');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

function setPaused(paused) {
  stage.toggleAttribute('data-paused', paused);
  pause.textContent = paused ? 'Play' : 'Pause';
}

function setPreview(outcome) {
  stage.dataset.outcome = outcome;
  heading.textContent = outcome === 'win' ? 'YOU WON' : 'YOU LOSE';
  for (const button of previews) {
    button.setAttribute('aria-pressed', String(button.dataset.preview === outcome));
  }
  renderWeather(weather, outcome);
}

for (const button of previews) {
  button.addEventListener('click', () => setPreview(button.dataset.preview));
}
pause.addEventListener('click', () => setPaused(!stage.hasAttribute('data-paused')));
reducedMotion.addEventListener('change', event => setPaused(event.matches));
setPaused(reducedMotion.matches);
setPreview('win');
