// Shared motion, expressions, and particles for the game and animation playground.
const animationStyles = document.createElement('style');
animationStyles.textContent = `
.black-tile-effect .tile-flip, .black-tile-effect .black-tile { width: 100%; height: 100%; }

.black-tile-effect .black-tile {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 10%;
  border-radius: 20%;
  background: #2c2723;
  box-shadow: inset 0 -7px rgb(0 0 0 / 22%);
}

.black-tile-effect .eye {
  position: relative;
  width: 23%;
  height: 11%;
  border: var(--result-eye-border, 3px) solid #fff;
  border-bottom: 0;
  border-radius: 100% 100% 0 0;
}

.black-tile-effect[data-outcome='lose'] .eye {
  height: 12%;
  margin-top: 24%;
  border: 0;
  border-radius: 45% 45% 65% 65%;
  background: radial-gradient(ellipse at 50% 85%, #2c2723 0 23%, transparent 25%) #fff;
}

.black-tile-effect[data-outcome='lose'] .eye::before {
  content: '';
  position: absolute;
  inset: -6px 10% auto;
  height: 2px;
  border-radius: 50%;
  background: #fff;
  transform: rotate(-24deg);
}

.black-tile-effect[data-outcome='lose'] .eye:last-child::before { transform: rotate(24deg); }

.black-tile-effect[data-outcome='lose'] .eye::after {
  content: '';
  position: absolute;
  top: 85%;
  left: 50%;
  width: 28%;
  aspect-ratio: 1;
  border-radius: 65% 0 65% 65%;
  background: #a4d8ff;
  opacity: 0;
}

.black-tile-effect .weather { position: absolute; inset: 0; pointer-events: none; }
.black-tile-effect .particle {
  position: absolute;
  top: -18px;
  left: var(--left);
  width: var(--size);
  height: calc(var(--size) * .65);
  border-radius: 2px;
  background: var(--color);
}

.black-tile-effect[data-outcome='lose'] .particle {
  width: 2px;
  height: calc(var(--size) * 2.5);
  border-radius: 100%;
  background: #42638c;
  opacity: .6;
}

.black-tile-effect[data-outcome='win'] .tile-motion { animation: hop 1.2s infinite; }
.black-tile-effect[data-outcome='win'] .tile-flip { animation: flip 4.8s linear infinite; }
.black-tile-effect[data-outcome='win'] .shadow { animation: hop-shadow 1.2s infinite; }
.black-tile-effect[data-outcome='lose'] .tile-motion { animation: sob 1.65s ease-in-out infinite; }

.black-tile-effect[data-outcome='lose'] .eye::after { animation: tear 1.65s linear infinite; }
.black-tile-effect[data-outcome='lose'] .eye:last-child::after { animation-delay: 180ms; }

.black-tile-effect .particle { animation: confetti var(--duration) linear var(--delay) infinite; }
.black-tile-effect[data-outcome='lose'] .particle { animation-name: rain; }

.black-tile-effect[data-paused] *, .black-tile-effect[data-paused] *::after { animation-play-state: paused; }

.game-result-effect {
  --result-eye-border: clamp(1px, .4vw, 3px);
  position: fixed;
  inset: 0;
  z-index: 20;
  overflow: hidden;
  pointer-events: none;
}

.game-result-effect .tile-motion {
  position: absolute;
  z-index: 1;
  perspective: 320px;
  transform-origin: center bottom;
}

.game-result-effect .black-tile { box-shadow: inset 0 -3px rgb(0 0 0 / 22%); }
.result-tile-source { visibility: hidden; }

@media (prefers-reduced-motion: reduce) {
  .game-result-effect *,
  .game-result-effect *::after { animation: none !important; }
  .game-result-effect .weather { display: none; }
}

@keyframes hop {
  0%, 100% { transform: translateY(0) scaleY(1); }
  13% { transform: translateY(0) scaleY(.78); animation-timing-function: ease-out; }
  25% { transform: translateY(-34px) scaleY(1.16); animation-timing-function: ease-out; }
  44% { transform: translateY(-67px) scaleY(.99); animation-timing-function: ease-in; }
  66% { transform: translateY(0) scaleY(1.12); }
  73% { transform: translateY(0) scaleY(.81); }
  86% { transform: translateY(0) scaleY(1); }
}

@keyframes flip {
  0%, 78% { transform: rotateY(0turn); }
  91%, 100% { transform: rotateY(1turn); }
}

@keyframes hop-shadow {
  0%, 66%, 100% { transform: scale(1); opacity: .25; }
  44% { transform: scale(.65); opacity: .10; }
}

@keyframes sob {
  0%, 100% { transform: scaleY(.91); }
  15% { transform: translateY(-2px) scaleY(.98); }
  21% { transform: translateX(-2px) rotate(-1deg) scaleY(.86); }
  27% { transform: translateX(2px) rotate(1deg) scaleY(.94); }
  34% { transform: translateX(-1px) scaleY(.88); }
  42% { transform: translateY(-1px) scaleY(.96); }
  49% { transform: translateX(1px) rotate(1deg) scaleY(.88); }
  56%, 78% { transform: scaleY(.89); }
}

@keyframes tear {
  0%, 12% { transform: translate(-50%, 0) rotate(-45deg) scale(.5); opacity: 0; }
  22% { transform: translate(-50%, 1px) rotate(-45deg); opacity: 1; }
  42% { transform: translate(-40%, 16px) rotate(-45deg); opacity: .8; }
  60%, 100% { transform: translate(-25%, 32px) rotate(-45deg); opacity: 0; }
}

@keyframes confetti {
  to { transform: translate(var(--drift), 72dvh) rotate(var(--turn)); }
}

@keyframes rain {
  from { transform: rotate(11deg); }
  to { transform: translate(-45px, 72dvh) rotate(11deg); }
}
`;
document.head.append(animationStyles);

const colors = ['#d34166', '#eab63b', '#399bc2', '#4d9870', '#8e66bd'];

function renderWeather(weather, outcome) {
  const rain = outcome === 'lose';
  weather.replaceChildren(...Array.from({ length: rain ? 42 : 54 }, (_, index) => {
    const piece = document.createElement('i');
    const duration = rain ? .7 + Math.random() : 2.3 + Math.random() * 2.5;
    piece.className = 'particle';
    piece.style.setProperty('--left', `${Math.random() * (rain ? 112 : 100)}%`);
    piece.style.setProperty('--size', `${5 + Math.random() * 7}px`);
    piece.style.setProperty('--color', colors[index % colors.length]);
    piece.style.setProperty('--duration', `${duration}s`);
    piece.style.setProperty('--delay', `${-Math.random() * duration}s`);
    piece.style.setProperty('--drift', `${Math.random() * 120 - 60}px`);
    piece.style.setProperty('--turn', `${Math.random() * 2 - 1}turn`);
    return piece;
  }));
}

function createBlackTileResultEffect(outcome) {
  const layer = document.createElement('div');
  layer.className = 'black-tile-effect game-result-effect';
  layer.dataset.outcome = outcome;
  layer.setAttribute('aria-hidden', 'true');
  layer.innerHTML = '<div class="tile-motion"><div class="tile-flip"><div class="black-tile"><i class="eye"></i><i class="eye"></i></div></div></div><div class="weather"></div>';
  renderWeather(layer.querySelector('.weather'), outcome);
  return layer;
}
