// Edit swatches in TILE_COLORS and assign them to families below.
// Put animal images in public/assets/triples/animals/. Use '' for a solid tile.
// New families need a unique id and a tileColor from this palette. Keep existing ids for saved games.
const TILE_COLORS = {
  // Base colors used by the original playgrounds.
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

  // Shared swatches for the main game and Board Editor.
  pink: "#ff8eb2",
  cyan: "#39bcd9",
  plum: "#5e1742",
  lime: "#8ecf45",
  gold: "#fbba20",
  blue: "#267ddc",
  deepTeal: "#008f78",
  violet: "#9564d4",
  navy: "#192c50",
  coral: "#f6635c",
  white: "#ffffff",
  brown: "#9b5b3e",
  black: "#2c2723",
  gray: "#a2a5b2",
  classicBlack: "#090a10",
  highlightBlack: "#000000",

  colorBlocks: {
    pink: "#a3ab58",
    cyan: "#9ac6c9",
    plum: "#a17bb5",
    lime: "#518454",
    gold: "#daa455",
    blue: "#26938e",
    deepTeal: "#ae6542",
    violet: "#873b46",
    navy: "#4b649b",
    coral: "#c62638",
    white: "#f0dcbd",
    black: "#111217",
    gray: "#b5a898",
  },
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
    canvasColor: TILE_COLORS.pink,
    tileColor: TILE_COLORS.heart,
    colorBlockColor: TILE_COLORS.colorBlocks.pink,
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
    canvasColor: TILE_COLORS.cyan,
    tileColor: TILE_COLORS.brain,
    colorBlockColor: TILE_COLORS.colorBlocks.cyan,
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
    canvasColor: TILE_COLORS.plum,
    tileColor: TILE_COLORS.lung,
    colorBlockColor: TILE_COLORS.colorBlocks.plum,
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
    canvasColor: TILE_COLORS.lime,
    tileColor: TILE_COLORS.liver,
    colorBlockColor: TILE_COLORS.colorBlocks.lime,
    canvasHighlight: TILE_COLORS.highlightBlack,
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
    canvasColor: TILE_COLORS.gold,
    tileColor: TILE_COLORS.kidney,
    colorBlockColor: TILE_COLORS.colorBlocks.gold,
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
    canvasColor: TILE_COLORS.blue,
    tileColor: TILE_COLORS.stomach,
    colorBlockColor: TILE_COLORS.colorBlocks.blue,
    canvasHighlight: TILE_COLORS.highlightBlack,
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
    canvasColor: TILE_COLORS.deepTeal,
    tileColor: TILE_COLORS.pancreas,
    colorBlockColor: TILE_COLORS.colorBlocks.deepTeal,
    canvasHighlight: TILE_COLORS.highlightBlack,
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
    canvasColor: TILE_COLORS.violet,
    tileColor: TILE_COLORS.spleen,
    colorBlockColor: TILE_COLORS.colorBlocks.violet,
    canvasHighlight: TILE_COLORS.highlightBlack,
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
    canvasColor: TILE_COLORS.navy,
    tileColor: TILE_COLORS.skin,
    colorBlockColor: TILE_COLORS.colorBlocks.navy,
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
    canvasColor: TILE_COLORS.coral,
    tileColor: TILE_COLORS.bladder,
    colorBlockColor: TILE_COLORS.colorBlocks.coral,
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
    canvasColor: TILE_COLORS.white,
    tileColor: TILE_COLORS.largeIntestine,
    colorBlockColor: TILE_COLORS.colorBlocks.white,
  },
  {
    id: "bald-eagle",
    // https://www.fws.gov/eagle-fun-facts-for-educators
    facts: [
      "A bald eagle grows its white head and tail feathers at about four or five years old.",
      "Bald eagles may return to the same nest year after year, adding more sticks each season.",
      "A bald eagle can have a wingspan of about two meters or more.",
    ],
    actor: "americaneagle.png",
    tileColor: TILE_COLORS.brown,
    colorBlockColor: TILE_COLORS.brown,
  },
  {
    id: "anaconda",
    // https://nationalzoo.si.edu/animals/green-anaconda
    facts: [
      "A green anaconda can see and breathe with most of its body underwater.",
      "Green anacondas are among the largest snakes in the world.",
      "A green anaconda gives birth to live young and can have 20 to 40 at once.",
    ],
    actor: "anaconda.png",
    tileColor: TILE_COLORS.lime,
    colorBlockColor: TILE_COLORS.colorBlocks.lime,
  },
  {
    id: "ant",
    // https://stri.si.edu/story/blind-spots
    // https://biogenomics.si.edu/research/research-action/mutual-attraction-evolution-agriculture-ants
    facts: [
      "Leafcutter ants use their antennae to follow chemical trails left by other ants.",
      "Leafcutter ants bring leaves underground to feed the fungus they grow for food.",
      "When a young leafcutter queen starts a colony, she takes a bit of fungus with her.",
    ],
    actor: "ant.png",
    tileColor: TILE_COLORS.coral,
    colorBlockColor: TILE_COLORS.colorBlocks.coral,
  },
  {
    id: "bee",
    // https://www.si.edu/object/10-incredible-facts-about-honeybees%3Ayt_3cfNbbrXOAc
    // https://www.fsa.usda.gov/Internet/FSA_File/pollinator_activity_book.pdf#page=6
    facts: [
      "A honeybee uses a waggle dance to tell its hive mates how far and where to fly for food.",
      "Worker honeybees carry pollen in baskets on their hind legs.",
      "Honeybees build six-sided wax cells to store food and raise their young.",
    ],
    actor: "bee.png",
    tileColor: TILE_COLORS.gold,
    colorBlockColor: TILE_COLORS.colorBlocks.gold,
  },
  {
    id: "cobra",
    // https://nationalzoo.si.edu/animals/king-cobra
    facts: [
      "A king cobra spreads the ribs in its neck to open its hood.",
      "King cobras often hunt other snakes.",
      "A female king cobra builds a nest and guards her eggs.",
    ],
    actor: "cobra.png",
    tileColor: TILE_COLORS.gold,
    colorBlockColor: TILE_COLORS.colorBlocks.gold,
  },
  {
    id: "hummingbird",
    // https://www.allaboutbirds.org/guide/Ruby-Throated_Hummingbird/
    // https://www.allaboutbirds.org/guide/Ruby-throated_Hummingbird/lifehistory
    facts: [
      "A hummingbird can hover, fly sideways, and even fly backward.",
      "A ruby-throated hummingbird beats its wings about 53 times a second.",
      "Ruby-throated hummingbirds use spider silk to hold their tiny nests together.",
    ],
    actor: "colibri.png",
    tileColor: TILE_COLORS.deepTeal,
    colorBlockColor: TILE_COLORS.colorBlocks.deepTeal,
  },
  {
    id: "dolphin",
    // https://www.fisheries.noaa.gov/species/common-bottlenose-dolphin
    facts: [
      "Bottlenose dolphins use echoes from their clicks to locate prey.",
      "Bottlenose dolphins can work together to herd fish into a tight group.",
      "A bottlenose dolphin often swallows a fish headfirst so the spines do not snag.",
    ],
    actor: "dolphin.png",
    tileColor: TILE_COLORS.cyan,
    colorBlockColor: TILE_COLORS.colorBlocks.cyan,
  },
  {
    id: "grizzly",
    // https://www.nps.gov/noca/learn/nature/grizzly-bears.htm
    // https://www.nps.gov/teachers/classrooms/it-s-not-easy-being-grizz.htm
    facts: [
      "A grizzly bear?s shoulder hump is made of muscles that help it dig.",
      "The pale tips on some grizzlies? fur give them their grizzled look.",
      "Grizzly bears can turn over rocks while looking for insects to eat.",
    ],
    actor: "grizzly.png",
    tileColor: TILE_COLORS.brown,
    colorBlockColor: TILE_COLORS.brown,
  },
  {
    id: "iguana",
    // https://animals.sandiegozoo.org/animals/iguana
    facts: [
      "Green iguanas spend much of their time high in rainforest trees.",
      "Gal?pagos marine iguanas are strong swimmers.",
      "A green iguana can grow to about two meters long, including its tail.",
    ],
    actor: "iguana.png",
    tileColor: TILE_COLORS.lime,
    colorBlockColor: TILE_COLORS.colorBlocks.lime,
  },
  {
    id: "kangaroo",
    // https://animals.sandiegozoo.org/animals/kangaroo-and-wallaby
    facts: [
      "A baby kangaroo is called a joey and grows in its mother?s pouch.",
      "A kangaroo?s muscular tail helps it balance and turn as it hops.",
      "A kangaroo can use its tail for support when it rests.",
    ],
    actor: "kangaroo.png",
    tileColor: TILE_COLORS.coral,
    colorBlockColor: TILE_COLORS.colorBlocks.coral,
  },
  {
    id: "lion",
    // https://nationalzoo.si.edu/animals/news/do-lions-actually-purr-and-other-questions-answered
    facts: [
      "On the open savanna, a lion?s roar can carry more than eight kilometers.",
      "Lions in a pride can take on different roles while hunting together.",
      "A pride can split into smaller groups that stay in touch by roaring.",
    ],
    actor: "lion.png",
    tileColor: TILE_COLORS.gold,
    colorBlockColor: TILE_COLORS.colorBlocks.gold,
  },
  {
    id: "ostrich",
    // https://nationalzoo.si.edu/animals/ostrich
    facts: [
      "An ostrich can sprint at almost 70 kilometers per hour.",
      "An ostrich has the largest eyes of any bird, about five centimeters across.",
      "An average ostrich egg weighs about as much as two dozen chicken eggs.",
    ],
    actor: "ostrich.png",
    tileColor: TILE_COLORS.navy,
    colorBlockColor: TILE_COLORS.colorBlocks.navy,
  },
  {
    id: "panda",
    // https://nationalzoo.si.edu/animals/giant-panda
    facts: [
      "A giant panda grips bamboo using an enlarged wrist bone that works like a thumb.",
      "Newborn giant pandas are pink, nearly hairless, and unable to see.",
      "A giant panda?s diet is made up almost entirely of bamboo.",
    ],
    actor: "panda.png",
    tileColor: TILE_COLORS.white,
    colorBlockColor: TILE_COLORS.colorBlocks.white,
  },
  {
    id: "scorpion",
    // https://animals.sandiegozoo.org/animals/scorpion
    // https://entomology.mgcafe.uky.edu/content/emperor-scorpion
    facts: [
      "A scorpion?s outer shell glows blue-green under ultraviolet light.",
      "Newborn scorpions ride on their mother?s back.",
      "Some scorpions hold each other?s pincers during a courtship dance.",
    ],
    actor: "scorpion.png",
    tileColor: TILE_COLORS.plum,
    colorBlockColor: TILE_COLORS.colorBlocks.plum,
  },
  {
    id: "galapagos-tortoise",
    // https://animals.sandiegozoo.org/animals/galapagos-giant-tortoise?campaign=affiliatesection
    // https://impact.galapagos.org/
    facts: [
      "A saddle-shaped shell lets some Gal?pagos tortoises reach higher plants.",
      "Gal?pagos giant tortoises spread seeds as they graze and travel.",
      "A Gal?pagos giant tortoise takes about 20 to 25 years to reach maturity.",
    ],
    actor: "turtlegalapagos.png",
    tileColor: TILE_COLORS.deepTeal,
    colorBlockColor: TILE_COLORS.colorBlocks.deepTeal,
  },
  {
    id: "wolf",
    // https://www.nps.gov/articles/life-of-a-wolf.htm
    // https://home.nps.gov/yell/learn/nature/wolf.htm
    facts: [
      "A wild wolf pack is usually a family made up of parents and their offspring.",
      "A wolf can howl to help separated pack members find one another.",
      "Wolf packs leave scent marks to signal their territory to other wolves.",
    ],
    actor: "wolf.png",
    tileColor: TILE_COLORS.navy,
    colorBlockColor: TILE_COLORS.colorBlocks.navy,
  },
];

const TRIPLES_SPECIAL_TILES = {
  black: {
    color: TILE_COLORS.classicBlack,
    canvasColor: TILE_COLORS.black,
    colorBlockColor: TILE_COLORS.colorBlocks.black,
    actor: "",
  },
  fixed: {
    color: TILE_COLORS.gray,
    canvasColor: TILE_COLORS.gray,
    colorBlockColor: TILE_COLORS.colorBlocks.gray,
    actor: "",
  },
};
