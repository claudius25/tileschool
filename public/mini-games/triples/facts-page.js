const factRosters = {
  animals: TRIPLES_ANIMAL_FAMILIES,
  cars: TRIPLES_CAR_FAMILIES,
  fruit: TRIPLES_FRUIT_FAMILIES,
};
const legacyAnimalNames = [
  'Flamingo', 'Blue Whale', 'Hippo', 'Praying Mantis', 'Cheetah', 'Shark',
  'Crocodile', 'Jellyfish', 'Emperor Penguin', 'Red Fox', 'Polar Bear',
];
const themeButtons = document.querySelectorAll('[data-theme]');
const search = document.querySelector('#facts-search');
const cards = document.querySelector('#fact-cards');
const empty = document.querySelector('#facts-empty');
let theme = 'animals';
let entries = [];

function filterFacts() {
  const query = search.value.trim().toLowerCase();
  let visible = 0;
  for (const { card, text } of entries) {
    card.hidden = !text.includes(query);
    if (!card.hidden) visible++;
  }
  empty.hidden = visible > 0;
}

function selectFactTheme(nextTheme) {
  theme = nextTheme;
  for (const button of themeButtons) {
    button.setAttribute('aria-pressed', String(button.dataset.theme === theme));
  }
  entries = factRosters[theme].map(family => {
    const { id, actor, name, maker, model, tileColor } = family;
    const animalName = legacyAnimalNames[Number(id.replace('group-', '')) - 1] ??
      id.replaceAll('-', ' ').replace(/\b[a-z]/g, letter => letter.toUpperCase());
    const title = theme === 'animals' ? animalName : name ?? `${maker} ${model}`;
    const card = document.createElement('details');
    const summary = document.createElement('summary');
    const image = document.createElement('img');
    image.src = `../../assets/triples/${theme}/${actor}`;
    image.alt = '';
    image.loading = 'lazy';
    image.style.backgroundColor = tileColor;
    summary.append(image, title);
    card.append(summary);
    for (const fact of TRIPLES_FACTS[theme][id]) {
      const paragraph = document.createElement('p');
      paragraph.append(formatFact(fact));
      card.append(paragraph);
    }
    return { card, text: card.textContent.toLowerCase() };
  });
  cards.replaceChildren(...entries.map(({ card }) => card));
  filterFacts();
}

for (const button of themeButtons) {
  button.addEventListener('click', () => selectFactTheme(button.dataset.theme));
}
search.addEventListener('input', filterFacts);
document.querySelector('#facts-home').addEventListener('click', event => {
  if (window.parent === window) return;
  event.preventDefault();
  window.parent.postMessage('tileschool:facts-home', '*');
});
selectFactTheme(theme);
