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
    actor: "flamingo.svg",
    tileColor: TILE_COLORS.pink,
  },
  {
    id: "group-2",
    actor: "bluewhale.svg",
    tileColor: TILE_COLORS.cyan,
  },
  {
    id: "group-3",
    actor: "hippo.svg",
    tileColor: TILE_COLORS.plum,
  },
  {
    id: "group-4",
    actor: "praingmantis.svg",
    tileColor: TILE_COLORS.lime,
    canvasHighlight: TILE_COLORS.highlightBlack,
  },
  {
    id: "group-5",
    actor: "cheetah.svg",
    tileColor: TILE_COLORS.gold,
  },
  {
    id: "group-6",
    actor: "shark.svg",
    tileColor: TILE_COLORS.blue,
    canvasHighlight: TILE_COLORS.highlightBlack,
  },
  {
    id: "group-7",
    actor: "croco.svg",
    tileColor: TILE_COLORS.deepTeal,
    canvasHighlight: TILE_COLORS.highlightBlack,
  },
  {
    id: "group-8",
    actor: "jellyfish.svg",
    tileColor: TILE_COLORS.violet,
    canvasHighlight: TILE_COLORS.highlightBlack,
  },
  {
    id: "group-9",
    actor: "imperialpenguin.svg",
    tileColor: TILE_COLORS.navy,
  },
  {
    id: "group-10",
    actor: "fox.svg",
    tileColor: TILE_COLORS.coral,
  },
  {
    id: "group-11",
    actor: "polarbear.svg",
    tileColor: TILE_COLORS.white,
  },
  {
    id: "bald-eagle",
    actor: "americaneagle.svg",
    tileColor: TILE_COLORS.brown,
  },
  {
    id: "anaconda",
    actor: "anaconda.svg",
    tileColor: TILE_COLORS.olive,
  },
  {
    id: "ant",
    actor: "ant.svg",
    tileColor: TILE_COLORS.red,
  },
  {
    id: "bee",
    actor: "bee.svg",
    tileColor: TILE_COLORS.gold,
  },
  {
    id: "cobra",
    actor: "cobra.svg",
    tileColor: TILE_COLORS.gold,
  },
  {
    id: "hummingbird",
    actor: "colibri.svg",
    tileColor: TILE_COLORS.deepTeal,
  },
  {
    id: "dolphin",
    actor: "dolphin.svg",
    tileColor: TILE_COLORS.cyan,
  },
  {
    id: "grizzly",
    actor: "grizzly.svg",
    tileColor: TILE_COLORS.darkBrown,
  },
  {
    id: "iguana",
    actor: "iguana.svg",
    tileColor: TILE_COLORS.lime,
  },
  {
    id: "kangaroo",
    actor: "kangaroo.svg",
    tileColor: TILE_COLORS.coral,
  },
  {
    id: "lion",
    actor: "lion.svg",
    tileColor: TILE_COLORS.orange,
  },
  {
    id: "ostrich",
    actor: "ostrich.svg",
    tileColor: TILE_COLORS.navy,
  },
  {
    id: "panda",
    actor: "panda.svg",
    tileColor: TILE_COLORS.mint,
  },
  {
    id: "scorpion",
    actor: "scorpion.svg",
    tileColor: TILE_COLORS.plum,
  },
  {
    id: "galapagos-tortoise",
    actor: "turtlegalapagos.svg",
    tileColor: TILE_COLORS.deepTeal,
  },
  {
    id: "wolf",
    actor: "wolf.svg",
    tileColor: TILE_COLORS.navy,
  },
  {
    id: "african-buffalo",
    actor: "africanbuffalo.svg",
    tileColor: TILE_COLORS.mint,
  },
  {
    id: "bison",
    actor: "bison.svg",
    tileColor: TILE_COLORS.cyan,
  },
  {
    id: "bobcat",
    actor: "bobcat.svg",
    tileColor: TILE_COLORS.olive,
  },
  {
    id: "caiman",
    actor: "caiman.svg",
    tileColor: TILE_COLORS.lime,
  },
  {
    id: "chimpanzee",
    actor: "chimp.svg",
    tileColor: TILE_COLORS.pink,
  },
  {
    id: "cougar",
    actor: "cougar.svg",
    tileColor: TILE_COLORS.deepTeal,
  },
  {
    id: "gorilla",
    actor: "gorilla.svg",
    tileColor: TILE_COLORS.lime,
  },
  {
    id: "red-tailed-hawk",
    actor: "hawk.svg",
    tileColor: TILE_COLORS.blue,
  },
  {
    id: "spotted-hyena",
    actor: "hienna.svg",
    tileColor: TILE_COLORS.gold,
  },
  {
    id: "jaguar",
    actor: "jaguar.svg",
    tileColor: TILE_COLORS.coral,
  },
  {
    id: "orangutan",
    actor: "orangutan.svg",
    tileColor: TILE_COLORS.violet,
  },
  {
    id: "great-horned-owl",
    actor: "owl.svg",
    tileColor: TILE_COLORS.navy,
  },
  {
    id: "rhinoceros",
    actor: "rhino.svg",
    tileColor: TILE_COLORS.pink,
  },
  {
    id: "tarantula",
    actor: "tarantula.svg",
    tileColor: TILE_COLORS.orange,
  },
  {
    id: "tiger",
    actor: "tiger.svg",
    tileColor: TILE_COLORS.mint,
  },
  {
    id: "zebra",
    actor: "zebra.svg",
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
