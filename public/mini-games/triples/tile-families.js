// Edit swatches in TILE_COLORS and assign them to families below.
// Put animal images in public/assets/triples/animals/. Use '' for a solid tile.
// New families need a unique id and a tileColor from this palette. Keep existing ids for saved games.
const TILE_COLORS = {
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
  orange: "#e78129",
  olive: "#777d32",
  mint: "#a5e0bf",
  darkBrown: "#5c3a21",
  red: "#E92B20",

  black: "#2c2723",
  gray: "#a2a5b2",
  classicBlack: "#090a10",
  highlightBlack: "#000000",
};

const TRIPLES_ANIMAL_FAMILIES = [
  {
    id: "group-1",
    actor: "flamingo.webp",
    tileColor: TILE_COLORS.pink,
  },
  {
    id: "group-2",
    actor: "bluewhale.webp",
    tileColor: TILE_COLORS.cyan,
  },
  {
    id: "group-3",
    actor: "hippo.webp",
    tileColor: TILE_COLORS.plum,
  },
  {
    id: "group-4",
    actor: "praingmantis.webp",
    tileColor: TILE_COLORS.lime,
    canvasHighlight: TILE_COLORS.highlightBlack,
  },
  {
    id: "group-5",
    actor: "cheetah.webp",
    tileColor: TILE_COLORS.gold,
  },
  {
    id: "group-6",
    actor: "shark.webp",
    tileColor: TILE_COLORS.blue,
    canvasHighlight: TILE_COLORS.highlightBlack,
  },
  {
    id: "group-7",
    actor: "croco.webp",
    tileColor: TILE_COLORS.deepTeal,
    canvasHighlight: TILE_COLORS.highlightBlack,
  },
  {
    id: "group-8",
    actor: "jellyfish.webp",
    tileColor: TILE_COLORS.violet,
    canvasHighlight: TILE_COLORS.highlightBlack,
  },
  {
    id: "group-9",
    actor: "imperialpenguin.webp",
    tileColor: TILE_COLORS.navy,
  },
  {
    id: "group-10",
    actor: "fox.webp",
    tileColor: TILE_COLORS.coral,
  },
  {
    id: "group-11",
    actor: "polarbear.webp",
    tileColor: TILE_COLORS.white,
  },
  {
    id: "bald-eagle",
    actor: "americaneagle.webp",
    tileColor: TILE_COLORS.brown,
  },
  {
    id: "anaconda",
    actor: "anaconda.webp",
    tileColor: TILE_COLORS.olive,
  },
  {
    id: "ant",
    actor: "ant.webp",
    tileColor: TILE_COLORS.red,
  },
  {
    id: "bee",
    actor: "bee.webp",
    tileColor: TILE_COLORS.gold,
  },
  {
    id: "cobra",
    actor: "cobra.webp",
    tileColor: TILE_COLORS.gold,
  },
  {
    id: "hummingbird",
    actor: "colibri.webp",
    tileColor: TILE_COLORS.deepTeal,
  },
  {
    id: "dolphin",
    actor: "dolphin.webp",
    tileColor: TILE_COLORS.cyan,
  },
  {
    id: "grizzly",
    actor: "grizzly.webp",
    tileColor: TILE_COLORS.darkBrown,
  },
  {
    id: "iguana",
    actor: "iguana.webp",
    tileColor: TILE_COLORS.lime,
  },
  {
    id: "kangaroo",
    actor: "kangaroo.webp",
    tileColor: TILE_COLORS.coral,
  },
  {
    id: "lion",
    actor: "lion.webp",
    tileColor: TILE_COLORS.orange,
  },
  {
    id: "ostrich",
    actor: "ostrich.webp",
    tileColor: TILE_COLORS.navy,
  },
  {
    id: "panda",
    actor: "panda.webp",
    tileColor: TILE_COLORS.mint,
  },
  {
    id: "scorpion",
    actor: "scorpion.webp",
    tileColor: TILE_COLORS.plum,
  },
  {
    id: "galapagos-tortoise",
    actor: "turtlegalapagos.webp",
    tileColor: TILE_COLORS.deepTeal,
  },
  {
    id: "wolf",
    actor: "wolf.webp",
    tileColor: TILE_COLORS.navy,
  },
  {
    id: "african-buffalo",
    actor: "africanbuffalo.webp",
    tileColor: TILE_COLORS.mint,
  },
  {
    id: "bison",
    actor: "bison.webp",
    tileColor: TILE_COLORS.cyan,
  },
  {
    id: "bobcat",
    actor: "bobcat.webp",
    tileColor: TILE_COLORS.olive,
  },
  {
    id: "caiman",
    actor: "caiman.webp",
    tileColor: TILE_COLORS.lime,
  },
  {
    id: "chimpanzee",
    actor: "chimp.webp",
    tileColor: TILE_COLORS.pink,
  },
  {
    id: "cougar",
    actor: "cougar.webp",
    tileColor: TILE_COLORS.deepTeal,
  },
  {
    id: "gorilla",
    actor: "gorilla.webp",
    tileColor: TILE_COLORS.lime,
  },
  {
    id: "red-tailed-hawk",
    actor: "hawk.webp",
    tileColor: TILE_COLORS.blue,
  },
  {
    id: "spotted-hyena",
    actor: "hienna.webp",
    tileColor: TILE_COLORS.gold,
  },
  {
    id: "jaguar",
    actor: "jaguar.webp",
    tileColor: TILE_COLORS.coral,
  },
  {
    id: "orangutan",
    actor: "orangutan.webp",
    tileColor: TILE_COLORS.violet,
  },
  {
    id: "great-horned-owl",
    actor: "owl.webp",
    tileColor: TILE_COLORS.navy,
  },
  {
    id: "rhinoceros",
    actor: "rhino.webp",
    tileColor: TILE_COLORS.pink,
  },
  {
    id: "tarantula",
    actor: "tarantula.webp",
    tileColor: TILE_COLORS.orange,
  },
  {
    id: "tiger",
    actor: "tiger.webp",
    tileColor: TILE_COLORS.mint,
  },
  {
    id: "zebra",
    actor: "zebra.webp",
    tileColor: TILE_COLORS.plum,
  },
];

const TRIPLES_SPECIAL_TILES = {
  black: {
    color: TILE_COLORS.classicBlack,
    canvasColor: TILE_COLORS.black,
    actor: "",
  },
  fixed: {
    color: TILE_COLORS.gray,
    canvasColor: TILE_COLORS.gray,
    actor: "",
  },
};
