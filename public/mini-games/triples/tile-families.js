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
      "Flamingos get their pink feathers from <span class='important'>pigments</span> in algae and tiny shrimp.",
      "A flamingo turns its head <span class='important'>upside down</span> to strain food from water.",
      "Flamingos build <span class='important'>mud mounds</span> with a dip at the top for a single egg.",
    ],
    actor: "flamingo.svg",
    tileColor: TILE_COLORS.pink,
  },
  {
    id: "group-2",
    // https://www.fisheries.noaa.gov/species/blue-whale
    facts: [
      "The blue whale is the <span class='important'>largest animal</span> on Earth.",
      "Blue whales strain tiny, shrimp-like krill from seawater through <span class='important'>baleen plates</span>.",
      "In the right ocean conditions, a blue whale's call may travel up to <span class='important'>1,000 miles</span>.",
    ],
    actor: "bluewhale.svg",
    tileColor: TILE_COLORS.cyan,
  },
  {
    id: "group-3",
    // https://animals.sandiegozoo.org/animals/hippo
    facts: [
      "A hippo moves underwater by walking or <span class='important'>pushing off the riverbed</span>.",
      "An adult hippo can hold its breath for <span class='important'>five minutes or more</span>.",
      "A <span class='important'>reddish skin secretion</span> helps protect hippos from sunburn.",
    ],
    actor: "hippo.svg",
    tileColor: TILE_COLORS.plum,
  },
  {
    id: "group-4",
    // https://qrius.si.edu/taxonomy/term/11865
    // https://gardens.si.edu/exhibitions/traveling/habitat/where-do-insects-live/
    facts: [
      "A praying mantis can turn its head as far as <span class='important'>180 degrees</span> to spot prey.",
      "<span class='important'>Spines</span> on a mantis's front legs help it catch and hold prey.",
      "A praying mantis lays its eggs in a protective case called an <span class='important'>ootheca</span>.",
    ],
    actor: "praingmantis.svg",
    tileColor: TILE_COLORS.lime,
    canvasHighlight: TILE_COLORS.highlightBlack,
  },
  {
    id: "group-5",
    // https://nationalzoo.si.edu/animals/cheetah
    facts: [
      "At full speed, a cheetah can cover about <span class='important'>seven meters</span> in a single stride.",
      "A cheetah swings its <span class='important'>long tail</span> to help it turn sharply at speed.",
      "Researchers can identify individual cheetahs by their <span class='important'>unique spots and tail rings</span>.",
    ],
    actor: "cheetah.svg",
    tileColor: TILE_COLORS.gold,
  },
  {
    id: "group-6",
    // https://ocean.si.edu/ocean-life/sharks-rays/sharks
    facts: [
      "A shark's skeleton is made of <span class='important'>cartilage</span>, the flexible material in your ears.",
      "A shark can replace <span class='important'>thousands of teeth</span> over its lifetime.",
      "Tiny pores on a shark's head detect faint <span class='important'>electric signals</span> from nearby animals.",
    ],
    actor: "shark.svg",
    tileColor: TILE_COLORS.blue,
    canvasHighlight: TILE_COLORS.highlightBlack,
  },
  {
    id: "group-7",
    // https://animals.sandiegozoo.org/animals/crocodilian
    facts: [
      "A crocodile's eyes sit high on its head so it can see while <span class='important'>nearly submerged</span>.",
      "Crocodiles grow <span class='important'>replacement teeth</span> as old ones wear out or break.",
      "A mother crocodile can carry her hatchlings to water <span class='important'>in her mouth</span>.",
    ],
    actor: "croco.svg",
    tileColor: TILE_COLORS.deepTeal,
    canvasHighlight: TILE_COLORS.highlightBlack,
  },
  {
    id: "group-8",
    // https://www.montereybayaquarium.org/animals-the-ocean/animals-a-to-z/jellies
    facts: [
      "A jellyfish has <span class='important'>no brain or bones</span>.",
      "A jellyfish's body is more than <span class='important'>95 percent water</span>.",
      "A jellyfish's <span class='important'>stinging cells</span> can fire tiny barbs to catch prey.",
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
      "A male emperor penguin keeps its egg warm <span class='important'>on its feet</span> under a fold of skin.",
      "Emperor penguins shuffle around in a <span class='important'>huddle</span> so each bird takes a turn at the cold edge.",
      "Scientists recorded a female emperor penguin diving <span class='important'>deeper than 500 meters</span>.",
    ],
    actor: "imperialpenguin.svg",
    tileColor: TILE_COLORS.navy,
  },
  {
    id: "group-10",
    // https://www.nps.gov/articles/red-fox.htm
    facts: [
      "A red fox can <span class='important'>hear a mouse moving under snow</span> and pounce on the sound.",
      "Red foxes can have red, silver, or black fur and still have a <span class='important'>white tail tip</span>.",
      "Red foxes raise their pups in <span class='important'>underground dens</span> that can have several entrances.",
    ],
    actor: "fox.svg",
    tileColor: TILE_COLORS.coral,
  },
  {
    id: "group-11",
    // https://www.fws.gov/media/polar-bear
    // https://www.fws.gov/story/weathering-cold
    facts: [
      "Polar bear fur looks white, but the <span class='important'>individual hairs are clear</span>.",
      "Polar bears use their <span class='important'>broad front paws</span> like paddles when swimming.",
      "Polar bears hunt seals from <span class='important'>Arctic sea ice</span>.",
    ],
    actor: "polarbear.svg",
    tileColor: TILE_COLORS.white,
  },
  {
    id: "bald-eagle",
    // https://www.fws.gov/eagle-fun-facts-for-educators
    facts: [
      "A bald eagle grows its <span class='important'>white head and tail feathers</span> at about four or five years old.",
      "Bald eagles may return to the <span class='important'>same nest</span> year after year, adding more sticks each season.",
      "A bald eagle can have a <span class='important'>wingspan</span> of about two meters or more.",
    ],
    actor: "americaneagle.svg",
    tileColor: TILE_COLORS.brown,
  },
  {
    id: "anaconda",
    // https://nationalzoo.si.edu/animals/green-anaconda
    facts: [
      "A green anaconda can <span class='important'>see and breathe</span> with most of its body underwater.",
      "Green anacondas are among the <span class='important'>largest snakes</span> in the world.",
      "A green anaconda gives birth to <span class='important'>live young</span> and can have 20 to 40 at once.",
    ],
    actor: "anaconda.svg",
    tileColor: TILE_COLORS.olive,
  },
  {
    id: "ant",
    // https://stri.si.edu/story/blind-spots
    // https://biogenomics.si.edu/research/research-action/mutual-attraction-evolution-agriculture-ants
    facts: [
      "Leafcutter ants use their antennae to follow <span class='important'>chemical trails</span> left by other ants.",
      "Leafcutter ants bring leaves underground to feed the <span class='important'>fungus</span> they grow for food.",
      "When a young leafcutter queen starts a colony, she takes a bit of <span class='important'>fungus</span> with her.",
    ],
    actor: "ant.svg",
    tileColor: TILE_COLORS.red,
  },
  {
    id: "bee",
    // https://www.si.edu/object/10-incredible-facts-about-honeybees%3Ayt_3cfNbbrXOAc
    // https://www.fsa.usda.gov/Internet/FSA_File/pollinator_activity_book.pdf#page=6
    facts: [
      "A honeybee uses a <span class='important'>waggle dance</span> to tell its hive mates how far and where to fly for food.",
      "Worker honeybees carry <span class='important'>pollen</span> in baskets on their hind legs.",
      "Honeybees build <span class='important'>six-sided wax cells</span> to store food and raise their young.",
    ],
    actor: "bee.svg",
    tileColor: TILE_COLORS.gold,
  },
  {
    id: "cobra",
    // https://nationalzoo.si.edu/animals/king-cobra
    facts: [
      "A king cobra spreads the <span class='important'>ribs in its neck</span> to open its hood.",
      "King cobras often hunt <span class='important'>other snakes</span>.",
      "A female king cobra builds a nest and <span class='important'>guards her eggs</span>.",
    ],
    actor: "cobra.svg",
    tileColor: TILE_COLORS.gold,
  },
  {
    id: "hummingbird",
    // https://www.allaboutbirds.org/guide/Ruby-Throated_Hummingbird/
    // https://www.allaboutbirds.org/guide/Ruby-throated_Hummingbird/lifehistory
    facts: [
      "A hummingbird can hover, fly sideways, and even <span class='important'>fly backward</span>.",
      "A ruby-throated hummingbird beats its wings about <span class='important'>53 times a second</span>.",
      "Ruby-throated hummingbirds use <span class='important'>spider silk</span> to hold their tiny nests together.",
    ],
    actor: "colibri.svg",
    tileColor: TILE_COLORS.deepTeal,
  },
  {
    id: "dolphin",
    // https://www.fisheries.noaa.gov/species/common-bottlenose-dolphin
    facts: [
      "Bottlenose dolphins use <span class='important'>echoes from their clicks</span> to locate prey.",
      "Bottlenose dolphins can work together to <span class='important'>herd fish</span> into a tight group.",
      "A bottlenose dolphin often swallows a fish <span class='important'>headfirst</span> so the spines do not snag.",
    ],
    actor: "dolphin.svg",
    tileColor: TILE_COLORS.cyan,
  },
  {
    id: "grizzly",
    // https://www.nps.gov/noca/learn/nature/grizzly-bears.htm
    // https://www.nps.gov/teachers/classrooms/it-s-not-easy-being-grizz.htm
    facts: [
      "A grizzly bear's <span class='important'>shoulder hump</span> is made of muscles that help it dig.",
      "The <span class='important'>pale tips</span> on some grizzlies' fur give them their grizzled look.",
      "Grizzly bears can <span class='important'>turn over rocks</span> while looking for insects to eat.",
    ],
    actor: "grizzly.svg",
    tileColor: TILE_COLORS.darkBrown,
  },
  {
    id: "iguana",
    // https://animals.sandiegozoo.org/animals/iguana
    facts: [
      "Green iguanas spend much of their time high in <span class='important'>rainforest trees</span>.",
      "Galápagos marine iguanas are <span class='important'>strong swimmers</span>.",
      "A green iguana can grow to about <span class='important'>two meters long</span>, including its tail.",
    ],
    actor: "iguana.svg",
    tileColor: TILE_COLORS.lime,
  },
  {
    id: "kangaroo",
    // https://animals.sandiegozoo.org/animals/kangaroo-and-wallaby
    facts: [
      "A baby kangaroo is called a <span class='important'>joey</span> and grows in its mother's pouch.",
      "A kangaroo's <span class='important'>muscular tail</span> helps it balance and turn as it hops.",
      "A kangaroo can use its tail for <span class='important'>support</span> when it rests.",
    ],
    actor: "kangaroo.svg",
    tileColor: TILE_COLORS.coral,
  },
  {
    id: "lion",
    // https://nationalzoo.si.edu/animals/news/do-lions-actually-purr-and-other-questions-answered
    facts: [
      "On the open savanna, a lion's roar can carry more than <span class='important'>eight kilometers</span>.",
      "Lions in a pride can take on different roles while <span class='important'>hunting together</span>.",
      "A pride can split into smaller groups that stay in touch by <span class='important'>roaring</span>.",
    ],
    actor: "lion.svg",
    tileColor: TILE_COLORS.orange,
  },
  {
    id: "ostrich",
    // https://nationalzoo.si.edu/animals/ostrich
    facts: [
      "An ostrich can sprint at almost <span class='important'>70 kilometers per hour</span>.",
      "An ostrich has the <span class='important'>largest eyes</span> of any bird, about five centimeters across.",
      "An average ostrich egg weighs about as much as <span class='important'>two dozen chicken eggs</span>.",
    ],
    actor: "ostrich.svg",
    tileColor: TILE_COLORS.navy,
  },
  {
    id: "panda",
    // https://nationalzoo.si.edu/animals/giant-panda
    facts: [
      "A giant panda grips bamboo using an <span class='important'>enlarged wrist bone</span> that works like a thumb.",
      "Newborn giant pandas are pink, <span class='important'>nearly hairless</span>, and unable to see.",
      "A giant panda's diet is made up almost entirely of <span class='important'>bamboo</span>.",
    ],
    actor: "panda.svg",
    tileColor: TILE_COLORS.mint,
  },
  {
    id: "scorpion",
    // https://animals.sandiegozoo.org/animals/scorpion
    // https://entomology.mgcafe.uky.edu/content/emperor-scorpion
    facts: [
      "A scorpion's outer shell glows blue-green under <span class='important'>ultraviolet light</span>.",
      "Newborn scorpions ride on their <span class='important'>mother's back</span>.",
      "Some scorpions hold each other's pincers during a <span class='important'>courtship dance</span>.",
    ],
    actor: "scorpion.svg",
    tileColor: TILE_COLORS.plum,
  },
  {
    id: "galapagos-tortoise",
    // https://animals.sandiegozoo.org/animals/galapagos-giant-tortoise?campaign=affiliatesection
    // https://impact.galapagos.org/
    facts: [
      "A <span class='important'>saddle-shaped shell</span> lets some Galápagos tortoises reach higher plants.",
      "Galápagos giant tortoises <span class='important'>spread seeds</span> as they graze and travel.",
      "A Galápagos giant tortoise takes about <span class='important'>20 to 25 years</span> to reach maturity.",
    ],
    actor: "turtlegalapagos.svg",
    tileColor: TILE_COLORS.deepTeal,
  },
  {
    id: "wolf",
    // https://www.nps.gov/articles/life-of-a-wolf.htm
    // https://home.nps.gov/yell/learn/nature/wolf.htm
    facts: [
      "A wild wolf pack is usually a family made up of <span class='important'>parents and their offspring</span>.",
      "A wolf can <span class='important'>howl</span> to help separated pack members find one another.",
      "Wolf packs leave <span class='important'>scent marks</span> to signal their territory to other wolves.",
    ],
    actor: "wolf.svg",
    tileColor: TILE_COLORS.navy,
  },
  {
    id: "african-buffalo",
    // https://animaldiversity.org/accounts/Syncerus_caffer/
    // https://www.awf.org/wildlife-conservation/african-buffalo
    facts: [
      "On a mature male African buffalo, the thick bases of the horns can meet to form a shield called a <span class='important'>boss</span>.",
      "African buffalo spend much of their feeding time <span class='important'>grazing on grass</span>.",
      "African buffalo gather in <span class='important'>herds</span>, which can help protect them from predators.",
    ],
    actor: "africanbuffalo.svg",
    tileColor: TILE_COLORS.mint,
  },
  {
    id: "bison",
    // https://www.nps.gov/subjects/bison/bison-facts.htm
    // https://www.nps.gov/articles/bison-facts.htm
    facts: [
      "The American bison is the <span class='important'>largest land mammal</span> in North America.",
      "Bison calves are born with <span class='important'>reddish-brown coats</span>.",
      "Seeds can get caught in a bison's <span class='important'>shaggy coat</span> and fall off in a new place.",
    ],
    actor: "bison.svg",
    tileColor: TILE_COLORS.cyan,
  },
  {
    id: "bobcat",
    // https://www.nps.gov/bith/learn/nature/bobcat.htm
    facts: [
      "The bobcat gets its name from its <span class='important'>short, stubby tail</span>.",
      "A bobcat's <span class='important'>spotted coat</span> helps it blend into its surroundings.",
      "Bobcats hunt small animals such as <span class='important'>rabbits and rodents</span>.",
    ],
    actor: "bobcat.svg",
    tileColor: TILE_COLORS.olive,
  },
  {
    id: "caiman",
    // https://animaldiversity.org/accounts/Caiman_crocodilus/
    facts: [
      "The spectacled caiman has a <span class='important'>bony ridge</span> between its eyes that looks like the bridge of a pair of glasses.",
      "A spectacled caiman lays her eggs in a <span class='important'>mound of leaves</span> and other plants.",
      "Baby spectacled caimans make <span class='important'>squeaky calls</span> as they get ready to hatch.",
    ],
    actor: "caiman.svg",
    tileColor: TILE_COLORS.lime,
  },
  {
    id: "chimpanzee",
    // https://animals.sandiegozoo.org/animals/chimpanzee
    facts: [
      "Chimpanzees can use thin sticks to fish for <span class='important'>termites</span>.",
      "A chimpanzee often walks on its feet and the <span class='important'>knuckles</span> of its hands.",
      "Chimpanzees can build <span class='important'>sleeping nests</span> from branches and leaves.",
    ],
    actor: "chimp.svg",
    tileColor: TILE_COLORS.pink,
  },
  {
    id: "cougar",
    // https://home.nps.gov/redw/learn/nature/mountain-lion.htm
    facts: [
      "<span class='important'>Cougar, puma, and mountain lion</span> are all names for the same animal.",
      "Cougar kittens are born with <span class='important'>spots that fade</span> as they grow.",
      "Adult cougars usually <span class='important'>travel alone</span>.",
    ],
    actor: "cougar.svg",
    tileColor: TILE_COLORS.deepTeal,
  },
  {
    id: "gorilla",
    // https://nationalzoo.si.edu/animals/western-lowland-gorilla
    facts: [
      "Gorillas are the largest of the <span class='important'>great apes</span>.",
      "A mature male gorilla is called a <span class='important'>silverback</span> because of the silvery hair on his back.",
      "Western lowland gorillas eat <span class='important'>fruit, leaves, stems</span>, and sometimes insects.",
    ],
    actor: "gorilla.svg",
    tileColor: TILE_COLORS.lime,
  },
  {
    id: "red-tailed-hawk",
    // https://www.allaboutbirds.org/guide/Red-Tailed_Hawk/lifehistory
    // https://www.allaboutbirds.org/news/bird-cams-faq-red-tailed-hawk-nest
    facts: [
      "A young red-tailed hawk grows its <span class='important'>rusty-red tail feathers</span> as it matures.",
      "Red-tailed hawks can soar on <span class='important'>rising warm air</span> without flapping much.",
      "A red-tailed hawk often watches for prey from a <span class='important'>high perch</span>.",
    ],
    actor: "hawk.svg",
    tileColor: TILE_COLORS.blue,
  },
  {
    id: "spotted-hyena",
    // https://animals.sandiegozoo.org/animals/spotted-hyena
    facts: [
      "Spotted hyenas live in groups called <span class='important'>clans</span>.",
      "A spotted hyena can make a call that <span class='important'>sounds like a laugh</span>.",
      "Spotted hyenas use long calls called <span class='important'>whoops</span> to reach other hyenas far away.",
    ],
    actor: "hienna.svg",
    tileColor: TILE_COLORS.gold,
  },
  {
    id: "jaguar",
    // https://animals.sandiegozoo.org/animals/jaguar
    facts: [
      "A jaguar's ring-shaped markings are called <span class='important'>rosettes</span>, and many have a dot in the middle.",
      "Jaguars are <span class='important'>strong swimmers</span> and often live near rivers.",
      "Jaguars can hunt both <span class='important'>by day and at night</span>.",
    ],
    actor: "jaguar.svg",
    tileColor: TILE_COLORS.coral,
  },
  {
    id: "orangutan",
    // https://nationalzoo.si.edu/animals/news/are-orangutans-monkeys-and-other-orangutan-facts
    facts: [
      "Orangutans are native to the islands of <span class='important'>Borneo and Sumatra</span>.",
      "An orangutan's <span class='important'>long, strong arms</span> help it travel through the treetops.",
      "A young orangutan depends on its mother for <span class='important'>at least six years</span>.",
    ],
    actor: "orangutan.svg",
    tileColor: TILE_COLORS.violet,
  },
  {
    id: "great-horned-owl",
    // https://www.allaboutbirds.org/guide/Great_Horned_Owl/lifehistory
    facts: [
      "Great horned owls usually hunt at night, especially around <span class='important'>dusk and dawn</span>.",
      "Great horned owls often use an <span class='important'>old nest</span> built by a hawk, crow, or squirrel.",
      "Great horned owls use <span class='important'>deep hoots</span> to defend their territory.",
    ],
    actor: "owl.svg",
    tileColor: TILE_COLORS.navy,
  },
  {
    id: "rhinoceros",
    // https://animals.sandiegozoo.org/animals/rhinoceros
    facts: [
      "A rhino's horn is made of <span class='important'>keratin</span>, the same material as your fingernails.",
      "Rhinos <span class='important'>roll in mud</span> to help protect their skin from sun and insects.",
      "A rhino can <span class='important'>swivel its ears</span> in different directions to listen.",
    ],
    actor: "rhino.svg",
    tileColor: TILE_COLORS.pink,
  },
  {
    id: "tarantula",
    // https://animals.sandiegozoo.org/animals/tarantula
    facts: [
      "A tarantula has <span class='important'>eight walking legs</span>.",
      "Tarantulas shed their outer shell as they grow, a process called <span class='important'>molting</span>.",
      "Many tarantulas hide in <span class='important'>burrows</span> and come out to hunt at night.",
    ],
    actor: "tarantula.svg",
    tileColor: TILE_COLORS.orange,
  },
  {
    id: "tiger",
    // https://nationalzoo.si.edu/animals/tiger
    facts: [
      "Every tiger has its own <span class='important'>pattern of stripes</span>.",
      "Tigers are <span class='important'>strong swimmers</span> and sometimes cool off in water.",
      "A tiger's stripes help it <span class='important'>blend into tall grass and shadows</span>.",
    ],
    actor: "tiger.svg",
    tileColor: TILE_COLORS.mint,
  },
  {
    id: "zebra",
    // https://animals.sandiegozoo.org/animals/zebra
    facts: [
      "Each zebra has its own <span class='important'>stripe pattern</span>.",
      "Zebras have <span class='important'>dark skin</span> beneath their striped fur.",
      "While some zebras rest, another may <span class='important'>stand watch</span> for danger.",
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
