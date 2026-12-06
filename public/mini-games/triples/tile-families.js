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
    // https://nationalzoo.si.edu/animals/news/why-are-flamingos-pink-and-other-flamingo-facts
    facts: [
      "Flamingos get their pink feathers from pigments in algae and tiny shrimp.",
      "A flamingo turns its head upside down to strain food from water.",
      "Flamingos build mud mounds with a dip at the top for a single egg.",
    ],
    actor: "flamingo.svg",
    tileColor: TILE_COLORS.pink,
  },
  {
    id: "group-2",
    // https://www.fisheries.noaa.gov/species/blue-whale
    facts: [
      "The blue whale is the largest animal on Earth.",
      "Blue whales strain tiny, shrimp-like krill from seawater through baleen plates.",
      "In the right ocean conditions, a blue whale's call may travel up to 1,000 miles.",
    ],
    actor: "bluewhale.svg",
    tileColor: TILE_COLORS.cyan,
  },
  {
    id: "group-3",
    // https://animals.sandiegozoo.org/animals/hippo
    facts: [
      "A hippo moves underwater by walking or pushing off the riverbed.",
      "An adult hippo can hold its breath for five minutes or more.",
      "A reddish skin secretion helps protect hippos from sunburn.",
    ],
    actor: "hippo.svg",
    tileColor: TILE_COLORS.plum,
  },
  {
    id: "group-4",
    // https://qrius.si.edu/taxonomy/term/11865
    // https://gardens.si.edu/exhibitions/traveling/habitat/where-do-insects-live/
    facts: [
      "A praying mantis can turn its head as far as 180 degrees to spot prey.",
      "Spines on a mantis's front legs help it catch and hold prey.",
      "A praying mantis lays its eggs in a protective case called an ootheca.",
    ],
    actor: "praingmantis.svg",
    tileColor: TILE_COLORS.lime,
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
    actor: "cheetah.svg",
    tileColor: TILE_COLORS.gold,
  },
  {
    id: "group-6",
    // https://ocean.si.edu/ocean-life/sharks-rays/sharks
    facts: [
      "A shark's skeleton is made of cartilage, the flexible material in your ears.",
      "A shark can replace thousands of teeth over its lifetime.",
      "Tiny pores on a shark's head detect faint electric signals from nearby animals.",
    ],
    actor: "shark.svg",
    tileColor: TILE_COLORS.blue,
    canvasHighlight: TILE_COLORS.highlightBlack,
  },
  {
    id: "group-7",
    // https://animals.sandiegozoo.org/animals/crocodilian
    facts: [
      "A crocodile's eyes sit high on its head so it can see while nearly submerged.",
      "Crocodiles grow replacement teeth as old ones wear out or break.",
      "A mother crocodile can carry her hatchlings to water in her mouth.",
    ],
    actor: "croco.svg",
    tileColor: TILE_COLORS.deepTeal,
    canvasHighlight: TILE_COLORS.highlightBlack,
  },
  {
    id: "group-8",
    // https://www.montereybayaquarium.org/animals-the-ocean/animals-a-to-z/jellies
    facts: [
      "A jellyfish has no brain or bones.",
      "A jellyfish's body is more than 95 percent water.",
      "A jellyfish's stinging cells can fire tiny barbs to catch prey.",
    ],
    actor: "jellyfish.svg",
    tileColor: TILE_COLORS.violet,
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
    actor: "imperialpenguin.svg",
    tileColor: TILE_COLORS.navy,
  },
  {
    id: "group-10",
    // https://www.nps.gov/articles/red-fox.htm
    facts: [
      "A red fox can hear a mouse moving under snow and pounce on the sound.",
      "Red foxes can have red, silver, or black fur and still have a white tail tip.",
      "Red foxes raise their pups in underground dens that can have several entrances.",
    ],
    actor: "fox.svg",
    tileColor: TILE_COLORS.coral,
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
    actor: "polarbear.svg",
    tileColor: TILE_COLORS.white,
  },
  {
    id: "bald-eagle",
    // https://www.fws.gov/eagle-fun-facts-for-educators
    facts: [
      "A bald eagle grows its white head and tail feathers at about four or five years old.",
      "Bald eagles may return to the same nest year after year, adding more sticks each season.",
      "A bald eagle can have a wingspan of about two meters or more.",
    ],
    actor: "americaneagle.svg",
    tileColor: TILE_COLORS.brown,
  },
  {
    id: "anaconda",
    // https://nationalzoo.si.edu/animals/green-anaconda
    facts: [
      "A green anaconda can see and breathe with most of its body underwater.",
      "Green anacondas are among the largest snakes in the world.",
      "A green anaconda gives birth to live young and can have 20 to 40 at once.",
    ],
    actor: "anaconda.svg",
    tileColor: TILE_COLORS.olive,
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
    actor: "ant.svg",
    tileColor: TILE_COLORS.red,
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
    actor: "bee.svg",
    tileColor: TILE_COLORS.gold,
  },
  {
    id: "cobra",
    // https://nationalzoo.si.edu/animals/king-cobra
    facts: [
      "A king cobra spreads the ribs in its neck to open its hood.",
      "King cobras often hunt other snakes.",
      "A female king cobra builds a nest and guards her eggs.",
    ],
    actor: "cobra.svg",
    tileColor: TILE_COLORS.gold,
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
    actor: "colibri.svg",
    tileColor: TILE_COLORS.deepTeal,
  },
  {
    id: "dolphin",
    // https://www.fisheries.noaa.gov/species/common-bottlenose-dolphin
    facts: [
      "Bottlenose dolphins use echoes from their clicks to locate prey.",
      "Bottlenose dolphins can work together to herd fish into a tight group.",
      "A bottlenose dolphin often swallows a fish headfirst so the spines do not snag.",
    ],
    actor: "dolphin.svg",
    tileColor: TILE_COLORS.cyan,
  },
  {
    id: "grizzly",
    // https://www.nps.gov/noca/learn/nature/grizzly-bears.htm
    // https://www.nps.gov/teachers/classrooms/it-s-not-easy-being-grizz.htm
    facts: [
      "A grizzly bear's shoulder hump is made of muscles that help it dig.",
      "The pale tips on some grizzlies' fur give them their grizzled look.",
      "Grizzly bears can turn over rocks while looking for insects to eat.",
    ],
    actor: "grizzly.svg",
    tileColor: TILE_COLORS.darkBrown,
  },
  {
    id: "iguana",
    // https://animals.sandiegozoo.org/animals/iguana
    facts: [
      "Green iguanas spend much of their time high in rainforest trees.",
      "Galápagos marine iguanas are strong swimmers.",
      "A green iguana can grow to about two meters long, including its tail.",
    ],
    actor: "iguana.svg",
    tileColor: TILE_COLORS.lime,
  },
  {
    id: "kangaroo",
    // https://animals.sandiegozoo.org/animals/kangaroo-and-wallaby
    facts: [
      "A baby kangaroo is called a joey and grows in its mother's pouch.",
      "A kangaroo's muscular tail helps it balance and turn as it hops.",
      "A kangaroo can use its tail for support when it rests.",
    ],
    actor: "kangaroo.svg",
    tileColor: TILE_COLORS.coral,
  },
  {
    id: "lion",
    // https://nationalzoo.si.edu/animals/news/do-lions-actually-purr-and-other-questions-answered
    facts: [
      "On the open savanna, a lion's roar can carry more than eight kilometers.",
      "Lions in a pride can take on different roles while hunting together.",
      "A pride can split into smaller groups that stay in touch by roaring.",
    ],
    actor: "lion.svg",
    tileColor: TILE_COLORS.orange,
  },
  {
    id: "ostrich",
    // https://nationalzoo.si.edu/animals/ostrich
    facts: [
      "An ostrich can sprint at almost 70 kilometers per hour.",
      "An ostrich has the largest eyes of any bird, about five centimeters across.",
      "An average ostrich egg weighs about as much as two dozen chicken eggs.",
    ],
    actor: "ostrich.svg",
    tileColor: TILE_COLORS.navy,
  },
  {
    id: "panda",
    // https://nationalzoo.si.edu/animals/giant-panda
    facts: [
      "A giant panda grips bamboo using an enlarged wrist bone that works like a thumb.",
      "Newborn giant pandas are pink, nearly hairless, and unable to see.",
      "A giant panda's diet is made up almost entirely of bamboo.",
    ],
    actor: "panda.svg",
    tileColor: TILE_COLORS.mint,
  },
  {
    id: "scorpion",
    // https://animals.sandiegozoo.org/animals/scorpion
    // https://entomology.mgcafe.uky.edu/content/emperor-scorpion
    facts: [
      "A scorpion's outer shell glows blue-green under ultraviolet light.",
      "Newborn scorpions ride on their mother's back.",
      "Some scorpions hold each other's pincers during a courtship dance.",
    ],
    actor: "scorpion.svg",
    tileColor: TILE_COLORS.plum,
  },
  {
    id: "galapagos-tortoise",
    // https://animals.sandiegozoo.org/animals/galapagos-giant-tortoise?campaign=affiliatesection
    // https://impact.galapagos.org/
    facts: [
      "A saddle-shaped shell lets some Galápagos tortoises reach higher plants.",
      "Galápagos giant tortoises spread seeds as they graze and travel.",
      "A Galápagos giant tortoise takes about 20 to 25 years to reach maturity.",
    ],
    actor: "turtlegalapagos.svg",
    tileColor: TILE_COLORS.deepTeal,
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
    actor: "wolf.svg",
    tileColor: TILE_COLORS.navy,
  },
  {
    id: "african-buffalo",
    // https://animaldiversity.org/accounts/Syncerus_caffer/
    // https://www.awf.org/wildlife-conservation/african-buffalo
    facts: [
      "On a mature male African buffalo, the thick bases of the horns can meet to form a shield called a boss.",
      "African buffalo spend much of their feeding time grazing on grass.",
      "African buffalo gather in herds, which can help protect them from predators.",
    ],
    actor: "africanbuffalo.svg",
    tileColor: TILE_COLORS.mint,
  },
  {
    id: "bison",
    // https://www.nps.gov/subjects/bison/bison-facts.htm
    // https://www.nps.gov/articles/bison-facts.htm
    facts: [
      "The American bison is the largest land mammal in North America.",
      "Bison calves are born with reddish-brown coats.",
      "Seeds can get caught in a bison's shaggy coat and fall off in a new place.",
    ],
    actor: "bison.svg",
    tileColor: TILE_COLORS.cyan,
  },
  {
    id: "bobcat",
    // https://www.nps.gov/bith/learn/nature/bobcat.htm
    facts: [
      "The bobcat gets its name from its short, stubby tail.",
      "A bobcat's spotted coat helps it blend into its surroundings.",
      "Bobcats hunt small animals such as rabbits and rodents.",
    ],
    actor: "bobcat.svg",
    tileColor: TILE_COLORS.olive,
  },
  {
    id: "caiman",
    // https://animaldiversity.org/accounts/Caiman_crocodilus/
    facts: [
      "The spectacled caiman has a bony ridge between its eyes that looks like the bridge of a pair of glasses.",
      "A spectacled caiman lays her eggs in a mound of leaves and other plants.",
      "Baby spectacled caimans make squeaky calls as they get ready to hatch.",
    ],
    actor: "caiman.svg",
    tileColor: TILE_COLORS.lime,
  },
  {
    id: "chimpanzee",
    // https://animals.sandiegozoo.org/animals/chimpanzee
    facts: [
      "Chimpanzees can use thin sticks to fish for termites.",
      "A chimpanzee often walks on its feet and the knuckles of its hands.",
      "Chimpanzees can build sleeping nests from branches and leaves.",
    ],
    actor: "chimp.svg",
    tileColor: TILE_COLORS.pink,
  },
  {
    id: "cougar",
    // https://home.nps.gov/redw/learn/nature/mountain-lion.htm
    facts: [
      "Cougar, puma, and mountain lion are all names for the same animal.",
      "Cougar kittens are born with spots that fade as they grow.",
      "Adult cougars usually travel alone.",
    ],
    actor: "cougar.svg",
    tileColor: TILE_COLORS.deepTeal,
  },
  {
    id: "gorilla",
    // https://nationalzoo.si.edu/animals/western-lowland-gorilla
    facts: [
      "Gorillas are the largest of the great apes.",
      "A mature male gorilla is called a silverback because of the silvery hair on his back.",
      "Western lowland gorillas eat fruit, leaves, stems, and sometimes insects.",
    ],
    actor: "gorilla.svg",
    tileColor: TILE_COLORS.lime,
  },
  {
    id: "red-tailed-hawk",
    // https://www.allaboutbirds.org/guide/Red-Tailed_Hawk/lifehistory
    // https://www.allaboutbirds.org/news/bird-cams-faq-red-tailed-hawk-nest
    facts: [
      "A young red-tailed hawk grows its rusty-red tail feathers as it matures.",
      "Red-tailed hawks can soar on rising warm air without flapping much.",
      "A red-tailed hawk often watches for prey from a high perch.",
    ],
    actor: "hawk.svg",
    tileColor: TILE_COLORS.blue,
  },
  {
    id: "spotted-hyena",
    // https://animals.sandiegozoo.org/animals/spotted-hyena
    facts: [
      "Spotted hyenas live in groups called clans.",
      "A spotted hyena can make a call that sounds like a laugh.",
      "Spotted hyenas use long calls called whoops to reach other hyenas far away.",
    ],
    actor: "hienna.svg",
    tileColor: TILE_COLORS.gold,
  },
  {
    id: "jaguar",
    // https://animals.sandiegozoo.org/animals/jaguar
    facts: [
      "A jaguar's ring-shaped markings are called rosettes, and many have a dot in the middle.",
      "Jaguars are strong swimmers and often live near rivers.",
      "Jaguars can hunt both by day and at night.",
    ],
    actor: "jaguar.svg",
    tileColor: TILE_COLORS.coral,
  },
  {
    id: "orangutan",
    // https://nationalzoo.si.edu/animals/news/are-orangutans-monkeys-and-other-orangutan-facts
    facts: [
      "Orangutans are native to the islands of Borneo and Sumatra.",
      "An orangutan's long, strong arms help it travel through the treetops.",
      "A young orangutan depends on its mother for at least six years.",
    ],
    actor: "orangutan.svg",
    tileColor: TILE_COLORS.violet,
  },
  {
    id: "great-horned-owl",
    // https://www.allaboutbirds.org/guide/Great_Horned_Owl/lifehistory
    facts: [
      "Great horned owls usually hunt at night, especially around dusk and dawn.",
      "Great horned owls often use an old nest built by a hawk, crow, or squirrel.",
      "Great horned owls use deep hoots to defend their territory.",
    ],
    actor: "owl.svg",
    tileColor: TILE_COLORS.navy,
  },
  {
    id: "rhinoceros",
    // https://animals.sandiegozoo.org/animals/rhinoceros
    facts: [
      "A rhino's horn is made of keratin, the same material as your fingernails.",
      "Rhinos roll in mud to help protect their skin from sun and insects.",
      "A rhino can swivel its ears in different directions to listen.",
    ],
    actor: "rhino.svg",
    tileColor: TILE_COLORS.pink,
  },
  {
    id: "tarantula",
    // https://animals.sandiegozoo.org/animals/tarantula
    facts: [
      "A tarantula has eight walking legs.",
      "Tarantulas shed their outer shell as they grow, a process called molting.",
      "Many tarantulas hide in burrows and come out to hunt at night.",
    ],
    actor: "tarantula.svg",
    tileColor: TILE_COLORS.orange,
  },
  {
    id: "tiger",
    // https://nationalzoo.si.edu/animals/tiger
    facts: [
      "Every tiger has its own pattern of stripes.",
      "Tigers are strong swimmers and sometimes cool off in water.",
      "A tiger's stripes help it blend into tall grass and shadows.",
    ],
    actor: "tiger.svg",
    tileColor: TILE_COLORS.mint,
  },
  {
    id: "zebra",
    // https://animals.sandiegozoo.org/animals/zebra
    facts: [
      "Each zebra has its own stripe pattern.",
      "Zebras have dark skin beneath their striped fur.",
      "While some zebras rest, another may stand watch for danger.",
    ],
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
