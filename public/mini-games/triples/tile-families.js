// Edit each family's actor filename, canvasColor, and facts below.
// Put animal images in public/assets/triples/animals/. Use '' for a solid tile.
// New families need a unique id and a six-digit tileColor. Keep existing ids for saved games.
const TILE_COLORS = {
  heart: "#B5D957",
  brain: "#88DFF2",
  lung: "#5E1742",
  liver: "#28A779",
  kidney: "#FFCE00",
  stomach: "#367DCE",
  pancreas: "#063D20",
  spleen: "#843AC7",
  skin: "#192C50",
  largeIntestine: "#FFF5E5",
  bladder: "#C92600",
};

const TRIPLES_ANIMAL_FAMILIES = [
  {
    id: "group-1",
    // https://nationalzoo.si.edu/animals/news/why-are-flamingos-pink-and-other-flamingo-facts
    facts: [
      "Flamingos get their pink feathers from pigments in algae and tiny shrimp.",
      "A flamingo turns its head upside down to strain food from water.",
      "Flamingos build mud mounds with a dip at the top for a single egg.",
    ],
    actor: "flamingo.png",
    canvasColor: "#ff8eb2",
    tileColor: TILE_COLORS.heart,
    colorBlockColor: "#a3ab58",
  },
  {
    id: "group-2",
    // https://www.fisheries.noaa.gov/species/blue-whale
    facts: [
      "The blue whale is the largest animal on Earth.",
      "Blue whales strain tiny, shrimp-like krill from seawater through baleen plates.",
      "In the right ocean conditions, a blue whale's call may travel up to 1,000 miles.",
    ],
    actor: "bluewhale.png",
    canvasColor: "#39bcd9",
    tileColor: TILE_COLORS.brain,
    colorBlockColor: "#9ac6c9",
  },
  {
    id: "group-3",
    // https://animals.sandiegozoo.org/animals/hippo
    facts: [
      "A hippo moves underwater by walking or pushing off the riverbed.",
      "An adult hippo can hold its breath for five minutes or more.",
      "A reddish skin secretion helps protect hippos from sunburn.",
    ],
    actor: "hippo.png",
    canvasColor: "#5e1742",
    tileColor: TILE_COLORS.lung,
    colorBlockColor: "#a17bb5",
  },
  {
    id: "group-4",
    // https://qrius.si.edu/taxonomy/term/11865
    // https://gardens.si.edu/exhibitions/traveling/habitat/where-do-insects-live/
    facts: [
      "A praying mantis can turn its head as far as 180 degrees to spot prey.",
      "Spines on a mantis?s front legs help it catch and hold prey.",
      "A praying mantis lays its eggs in a protective case called an ootheca.",
    ],
    actor: "praingmantis.png",
    canvasColor: "#8ecf45",
    tileColor: TILE_COLORS.liver,
    colorBlockColor: "#518454",
    canvasHighlight: "#000000",
  },
  {
    id: "group-5",
    // https://nationalzoo.si.edu/animals/cheetah
    facts: [
      "At full speed, a cheetah can cover about seven meters in a single stride.",
      "A cheetah swings its long tail to help it turn sharply at speed.",
      "Researchers can identify individual cheetahs by their unique spots and tail rings.",
    ],
    actor: "cheetah.png",
    canvasColor: "#fbba20",
    tileColor: TILE_COLORS.kidney,
    colorBlockColor: "#daa455",
  },
  {
    id: "group-6",
    // https://ocean.si.edu/ocean-life/sharks-rays/sharks
    facts: [
      "A shark?s skeleton is made of cartilage, the flexible material in your ears.",
      "A shark can replace thousands of teeth over its lifetime.",
      "Tiny pores on a shark?s head detect faint electric signals from nearby animals.",
    ],
    actor: "shark.png",
    canvasColor: "#267ddc",
    tileColor: TILE_COLORS.stomach,
    colorBlockColor: "#26938e",
    canvasHighlight: "#000000",
  },
  {
    id: "group-7",
    // https://animals.sandiegozoo.org/animals/crocodilian
    facts: [
      "A crocodile?s eyes sit high on its head so it can see while nearly submerged.",
      "Crocodiles grow replacement teeth as old ones wear out or break.",
      "A mother crocodile can carry her hatchlings to water in her mouth.",
    ],
    actor: "croco.png",
    canvasColor: "#008f78",
    tileColor: TILE_COLORS.pancreas,
    colorBlockColor: "#ae6542",
    canvasHighlight: "#000000",
  },
  {
    id: "group-8",
    // https://www.montereybayaquarium.org/animals-the-ocean/animals-a-to-z/jellies
    facts: [
      "A jellyfish has no brain or bones.",
      "A jellyfish?s body is more than 95 percent water.",
      "A jellyfish?s stinging cells can fire tiny barbs to catch prey.",
    ],
    actor: "jellyfish.png",
    canvasColor: "#9564d4",
    tileColor: TILE_COLORS.spleen,
    colorBlockColor: "#873b46",
    canvasHighlight: "#000000",
  },
  {
    id: "group-9",
    // https://legacy.bas.ac.uk/about_antarctica/wildlife/birds/penguins/emperor.php
    // https://legacy.bas.ac.uk/about_antarctica/wildlife/birds/penguins/index.php
    facts: [
      "A male emperor penguin keeps its egg warm on its feet under a fold of skin.",
      "Emperor penguins shuffle around in a huddle so each bird takes a turn at the cold edge.",
      "Scientists recorded a female emperor penguin diving deeper than 500 meters.",
    ],
    actor: "imperialpenguin.png",
    canvasColor: "#192c50",
    tileColor: TILE_COLORS.skin,
    colorBlockColor: "#4b649b",
  },
  {
    id: "group-10",
    // https://www.nps.gov/articles/red-fox.htm
    facts: [
      "A red fox can hear a mouse moving under snow and pounce on the sound.",
      "Red foxes can have red, silver, or black fur and still have a white tail tip.",
      "Red foxes raise their pups in underground dens that can have several entrances.",
    ],
    actor: "fox.png",
    canvasColor: "#f6635c",
    tileColor: TILE_COLORS.bladder,
    colorBlockColor: "#c62638",
  },
  {
    id: "group-11",
    // https://www.fws.gov/media/polar-bear
    // https://www.fws.gov/story/weathering-cold
    facts: [
      "Polar bear fur looks white, but the individual hairs are clear.",
      "Polar bears use their broad front paws like paddles when swimming.",
      "Polar bears hunt seals from Arctic sea ice.",
    ],
    actor: "polarbear.png",
    canvasColor: "#ffffff",
    tileColor: TILE_COLORS.largeIntestine,
    colorBlockColor: "#f0dcbd",
  },
];

const TRIPLES_SPECIAL_TILES = {
  black: {
    color: "#090a10",
    canvasColor: "#2c2723",
    colorBlockColor: "#111217",
    actor: "",
  },
  fixed: {
    color: "#a2a5b2",
    canvasColor: "#a2a5b2",
    colorBlockColor: "#b5a898",
    actor: "",
  },
};
