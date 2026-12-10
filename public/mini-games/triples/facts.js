// Facts are grouped by theme and keyed by the tile family ID.
// Keep each fact on its own line. Write #key term# to highlight a phrase.
// The first sentence of every fact is automatically bold.
const TRIPLES_FACTS = {
  animals: {
    // Flamingo
    // https://nationalzoo.si.edu/animals/news/why-are-flamingos-pink-and-other-flamingo-facts
    "group-1": [
      "Flamingos are not born pink. Their feathers are initially grey or white. They become pink because of natural pigments called #carotenoids# found in the algae and tiny crustaceans they eat.",
      "Flamingos eat upside down. They turn their heads upside down underwater and use their specially adapted beaks to filter tiny organisms from water and mud.",
      "Even male flamingos produce milk. Both parents produce a nutritious reddish liquid called #crop milk# to feed their chicks. During this period, the parents can temporarily lose much of their pink coloration.",
    ],

    // Blue Whale
    // https://www.fisheries.noaa.gov/species/blue-whale
    "group-2": [
      "The blue whale is the largest animal ever known to have lived. It can reach around #30 metres in length# and weigh more than #150 tonnes#, making it heavier than any known dinosaur.",
      "Its heart is as heavy as a motorcycle. A blue whale's heart can weigh around #180 kilograms#, and its heartbeat can slow to just #two beats per minute# during deep dives.",
      "It survives by eating some of the ocean's smallest creatures. Despite its enormous size, a blue whale feeds primarily on #krill#, tiny shrimp-like creatures. It can consume around 40 million of them in a single day.",
    ],

    // Hippo
    // https://animals.sandiegozoo.org/animals/hippo
    "group-3": [
      "Hippos produce their own natural sunscreen. Their skin secretes a #reddish, oily liquid# that protects them from sunlight and helps prevent bacterial infections.",
      "Hippos cannot truly swim. Despite spending much of their lives in water, they usually move by #walking# or #pushing themselves off the riverbed#.",
      "Hippos can sleep underwater without drowning. They have a reflex that allows them to #rise to the surface#, #take a breath# and #sink back underwater# without waking up.",
    ],

    // Praying Mantis
    // https://qrius.si.edu/taxonomy/term/11865
    // https://gardens.si.edu/exhibitions/traveling/habitat/where-do-insects-live/
    "group-4": [
      "A praying mantis can turn its head as far as <span class='important'>180 degrees</span> to spot prey.",
      "<span class='important'>Spines</span> on a mantis's front legs help it catch and hold prey.",
      "A praying mantis lays its eggs in a protective case called an <span class='important'>ootheca</span>.",
    ],

    // Cheetah
    // https://nationalzoo.si.edu/animals/cheetah
    "group-5": [
      "At full speed, a cheetah can cover about <span class='important'>seven meters</span> in a single stride.",
      "A cheetah swings its <span class='important'>long tail</span> to help it turn sharply at speed.",
      "Researchers can identify individual cheetahs by their <span class='important'>unique spots and tail rings</span>.",
    ],

    // Shark
    // https://ocean.si.edu/ocean-life/sharks-rays/sharks
    "group-6": [
      "A shark's skeleton is made of <span class='important'>cartilage</span>, the flexible material in your ears.",
      "A shark can replace <span class='important'>thousands of teeth</span> over its lifetime.",
      "Tiny pores on a shark's head detect faint <span class='important'>electric signals</span> from nearby animals.",
    ],

    // Crocodile
    // https://animals.sandiegozoo.org/animals/crocodilian
    "group-7": [
      "A crocodile's eyes sit high on its head so it can see while <span class='important'>nearly submerged</span>.",
      "Crocodiles grow <span class='important'>replacement teeth</span> as old ones wear out or break.",
      "A mother crocodile can carry her hatchlings to water <span class='important'>in her mouth</span>.",
    ],

    // Jellyfish
    // https://www.montereybayaquarium.org/animals-the-ocean/animals-a-to-z/jellies
    "group-8": [
      "A jellyfish has <span class='important'>no brain or bones</span>.",
      "A jellyfish's body is more than <span class='important'>95 percent water</span>.",
      "A jellyfish's <span class='important'>stinging cells</span> can fire tiny barbs to catch prey.",
    ],

    // Emperor Penguin
    // https://legacy.bas.ac.uk/about_antarctica/wildlife/birds/penguins/emperor.php
    // https://legacy.bas.ac.uk/about_antarctica/wildlife/birds/penguins/index.php
    "group-9": [
      "A male emperor penguin keeps its egg warm <span class='important'>on its feet</span> under a fold of skin.",
      "Emperor penguins shuffle around in a <span class='important'>huddle</span> so each bird takes a turn at the cold edge.",
      "Scientists recorded a female emperor penguin diving <span class='important'>deeper than 500 meters</span>.",
    ],

    // Red Fox
    // https://www.nps.gov/articles/red-fox.htm
    "group-10": [
      "A red fox can <span class='important'>hear a mouse moving under snow</span> and pounce on the sound.",
      "Red foxes can have red, silver, or black fur and still have a <span class='important'>white tail tip</span>.",
      "Red foxes raise their pups in <span class='important'>underground dens</span> that can have several entrances.",
    ],

    // Polar Bear
    // https://www.fws.gov/media/polar-bear
    // https://www.fws.gov/story/weathering-cold
    "group-11": [
      "Polar bear fur looks white, but the <span class='important'>individual hairs are clear</span>.",
      "Polar bears use their <span class='important'>broad front paws</span> like paddles when swimming.",
      "Polar bears hunt seals from <span class='important'>Arctic sea ice</span>.",
    ],

    // Bald Eagle
    // https://www.fws.gov/eagle-fun-facts-for-educators
    "bald-eagle": [
      "A bald eagle grows its <span class='important'>white head and tail feathers</span> at about four or five years old.",
      "Bald eagles may return to the <span class='important'>same nest</span> year after year, adding more sticks each season.",
      "A bald eagle can have a <span class='important'>wingspan</span> of about two meters or more.",
    ],

    // Green Anaconda
    // https://nationalzoo.si.edu/animals/green-anaconda
    anaconda: [
      "A green anaconda can <span class='important'>see and breathe</span> with most of its body underwater.",
      "Green anacondas are among the <span class='important'>largest snakes</span> in the world.",
      "A green anaconda gives birth to <span class='important'>live young</span> and can have 20 to 40 at once.",
    ],

    // Leafcutter Ant
    // https://stri.si.edu/story/blind-spots
    // https://biogenomics.si.edu/research/research-action/mutual-attraction-evolution-agriculture-ants
    ant: [
      "Leafcutter ants use their antennae to follow <span class='important'>chemical trails</span> left by other ants.",
      "Leafcutter ants bring leaves underground to feed the <span class='important'>fungus</span> they grow for food.",
      "When a young leafcutter queen starts a colony, she takes a bit of <span class='important'>fungus</span> with her.",
    ],

    // Honeybee
    // https://www.si.edu/object/10-incredible-facts-about-honeybees%3Ayt_3cfNbbrXOAc
    // https://www.fsa.usda.gov/Internet/FSA_File/pollinator_activity_book.pdf#page=6
    bee: [
      "A honeybee uses a <span class='important'>waggle dance</span> to tell its hive mates how far and where to fly for food.",
      "Worker honeybees carry <span class='important'>pollen</span> in baskets on their hind legs.",
      "Honeybees build <span class='important'>six-sided wax cells</span> to store food and raise their young.",
    ],

    // King Cobra
    // https://nationalzoo.si.edu/animals/king-cobra
    cobra: [
      "A king cobra spreads the <span class='important'>ribs in its neck</span> to open its hood.",
      "King cobras often hunt <span class='important'>other snakes</span>.",
      "A female king cobra builds a nest and <span class='important'>guards her eggs</span>.",
    ],

    // Ruby-throated Hummingbird
    // https://www.allaboutbirds.org/guide/Ruby-Throated_Hummingbird/
    // https://www.allaboutbirds.org/guide/Ruby-throated_Hummingbird/lifehistory
    hummingbird: [
      "A hummingbird can hover, fly sideways, and even <span class='important'>fly backward</span>.",
      "A ruby-throated hummingbird beats its wings about <span class='important'>53 times a second</span>.",
      "Ruby-throated hummingbirds use <span class='important'>spider silk</span> to hold their tiny nests together.",
    ],

    // Bottlenose Dolphin
    // https://www.fisheries.noaa.gov/species/common-bottlenose-dolphin
    dolphin: [
      "Bottlenose dolphins use <span class='important'>echoes from their clicks</span> to locate prey.",
      "Bottlenose dolphins can work together to <span class='important'>herd fish</span> into a tight group.",
      "A bottlenose dolphin often swallows a fish <span class='important'>headfirst</span> so the spines do not snag.",
    ],

    // Grizzly Bear
    // https://www.nps.gov/noca/learn/nature/grizzly-bears.htm
    // https://www.nps.gov/teachers/classrooms/it-s-not-easy-being-grizz.htm
    grizzly: [
      "A grizzly bear's <span class='important'>shoulder hump</span> is made of muscles that help it dig.",
      "The <span class='important'>pale tips</span> on some grizzlies' fur give them their grizzled look.",
      "Grizzly bears can <span class='important'>turn over rocks</span> while looking for insects to eat.",
    ],

    // Iguana
    // https://animals.sandiegozoo.org/animals/iguana
    iguana: [
      "Green iguanas spend much of their time high in <span class='important'>rainforest trees</span>.",
      "Galápagos marine iguanas are <span class='important'>strong swimmers</span>.",
      "A green iguana can grow to about <span class='important'>two meters long</span>, including its tail.",
    ],

    // Kangaroo
    // https://animals.sandiegozoo.org/animals/kangaroo-and-wallaby
    kangaroo: [
      "A baby kangaroo is called a <span class='important'>joey</span> and grows in its mother's pouch.",
      "A kangaroo's <span class='important'>muscular tail</span> helps it balance and turn as it hops.",
      "A kangaroo can use its tail for <span class='important'>support</span> when it rests.",
    ],

    // Lion
    // https://nationalzoo.si.edu/animals/news/do-lions-actually-purr-and-other-questions-answered
    lion: [
      "On the open savanna, a lion's roar can carry more than <span class='important'>eight kilometers</span>.",
      "Lions in a pride can take on different roles while <span class='important'>hunting together</span>.",
      "A pride can split into smaller groups that stay in touch by <span class='important'>roaring</span>.",
    ],

    // Ostrich
    // https://nationalzoo.si.edu/animals/ostrich
    ostrich: [
      "An ostrich can sprint at almost <span class='important'>70 kilometers per hour</span>.",
      "An ostrich has the <span class='important'>largest eyes</span> of any bird, about five centimeters across.",
      "An average ostrich egg weighs about as much as <span class='important'>two dozen chicken eggs</span>.",
    ],

    // Giant Panda
    // https://nationalzoo.si.edu/animals/giant-panda
    panda: [
      "A giant panda grips bamboo using an <span class='important'>enlarged wrist bone</span> that works like a thumb.",
      "Newborn giant pandas are pink, <span class='important'>nearly hairless</span>, and unable to see.",
      "A giant panda's diet is made up almost entirely of <span class='important'>bamboo</span>.",
    ],

    // Scorpion
    // https://animals.sandiegozoo.org/animals/scorpion
    // https://entomology.mgcafe.uky.edu/content/emperor-scorpion
    scorpion: [
      "A scorpion's outer shell glows blue-green under <span class='important'>ultraviolet light</span>.",
      "Newborn scorpions ride on their <span class='important'>mother's back</span>.",
      "Some scorpions hold each other's pincers during a <span class='important'>courtship dance</span>.",
    ],

    // Galápagos Giant Tortoise
    // https://animals.sandiegozoo.org/animals/galapagos-giant-tortoise?campaign=affiliatesection
    // https://impact.galapagos.org/
    "galapagos-tortoise": [
      "A <span class='important'>saddle-shaped shell</span> lets some Galápagos tortoises reach higher plants.",
      "Galápagos giant tortoises <span class='important'>spread seeds</span> as they graze and travel.",
      "A Galápagos giant tortoise takes about <span class='important'>20 to 25 years</span> to reach maturity.",
    ],

    // Wolf
    // https://www.nps.gov/articles/life-of-a-wolf.htm
    // https://home.nps.gov/yell/learn/nature/wolf.htm
    wolf: [
      "A wild wolf pack is usually a family made up of <span class='important'>parents and their offspring</span>.",
      "A wolf can <span class='important'>howl</span> to help separated pack members find one another.",
      "Wolf packs leave <span class='important'>scent marks</span> to signal their territory to other wolves.",
    ],

    // African Buffalo
    // https://animaldiversity.org/accounts/Syncerus_caffer/
    // https://www.awf.org/wildlife-conservation/african-buffalo
    "african-buffalo": [
      "On a mature male African buffalo, the thick bases of the horns can meet to form a shield called a <span class='important'>boss</span>.",
      "African buffalo spend much of their feeding time <span class='important'>grazing on grass</span>.",
      "African buffalo gather in <span class='important'>herds</span>, which can help protect them from predators.",
    ],

    // American Bison
    // https://www.nps.gov/subjects/bison/bison-facts.htm
    // https://www.nps.gov/articles/bison-facts.htm
    bison: [
      "The American bison is the <span class='important'>largest land mammal</span> in North America.",
      "Bison calves are born with <span class='important'>reddish-brown coats</span>.",
      "Seeds can get caught in a bison's <span class='important'>shaggy coat</span> and fall off in a new place.",
    ],

    // Bobcat
    // https://www.nps.gov/bith/learn/nature/bobcat.htm
    bobcat: [
      "The bobcat gets its name from its <span class='important'>short, stubby tail</span>.",
      "A bobcat's <span class='important'>spotted coat</span> helps it blend into its surroundings.",
      "Bobcats hunt small animals such as <span class='important'>rabbits and rodents</span>.",
    ],

    // Spectacled Caiman
    // https://animaldiversity.org/accounts/Caiman_crocodilus/
    caiman: [
      "The spectacled caiman has a <span class='important'>bony ridge</span> between its eyes that looks like the bridge of a pair of glasses.",
      "A spectacled caiman lays her eggs in a <span class='important'>mound of leaves</span> and other plants.",
      "Baby spectacled caimans make <span class='important'>squeaky calls</span> as they get ready to hatch.",
    ],

    // Chimpanzee
    // https://animals.sandiegozoo.org/animals/chimpanzee
    chimpanzee: [
      "Chimpanzees can use thin sticks to fish for <span class='important'>termites</span>.",
      "A chimpanzee often walks on its feet and the <span class='important'>knuckles</span> of its hands.",
      "Chimpanzees can build <span class='important'>sleeping nests</span> from branches and leaves.",
    ],

    // Cougar
    // https://home.nps.gov/redw/learn/nature/mountain-lion.htm
    cougar: [
      "<span class='important'>Cougar, puma, and mountain lion</span> are all names for the same animal.",
      "Cougar kittens are born with <span class='important'>spots that fade</span> as they grow.",
      "Adult cougars usually <span class='important'>travel alone</span>.",
    ],

    // Gorilla
    // https://nationalzoo.si.edu/animals/western-lowland-gorilla
    gorilla: [
      "Gorillas are the largest of the <span class='important'>great apes</span>.",
      "A mature male gorilla is called a <span class='important'>silverback</span> because of the silvery hair on his back.",
      "Western lowland gorillas eat <span class='important'>fruit, leaves, stems</span>, and sometimes insects.",
    ],

    // Red-tailed Hawk
    // https://www.allaboutbirds.org/guide/Red-Tailed_Hawk/lifehistory
    // https://www.allaboutbirds.org/news/bird-cams-faq-red-tailed-hawk-nest
    "red-tailed-hawk": [
      "A young red-tailed hawk grows its <span class='important'>rusty-red tail feathers</span> as it matures.",
      "Red-tailed hawks can soar on <span class='important'>rising warm air</span> without flapping much.",
      "A red-tailed hawk often watches for prey from a <span class='important'>high perch</span>.",
    ],

    // Spotted Hyena
    // https://animals.sandiegozoo.org/animals/spotted-hyena
    "spotted-hyena": [
      "Spotted hyenas live in groups called <span class='important'>clans</span>.",
      "A spotted hyena can make a call that <span class='important'>sounds like a laugh</span>.",
      "Spotted hyenas use long calls called <span class='important'>whoops</span> to reach other hyenas far away.",
    ],

    // Jaguar
    // https://animals.sandiegozoo.org/animals/jaguar
    jaguar: [
      "A jaguar's ring-shaped markings are called <span class='important'>rosettes</span>, and many have a dot in the middle.",
      "Jaguars are <span class='important'>strong swimmers</span> and often live near rivers.",
      "Jaguars can hunt both <span class='important'>by day and at night</span>.",
    ],

    // Orangutan
    // https://nationalzoo.si.edu/animals/news/are-orangutans-monkeys-and-other-orangutan-facts
    orangutan: [
      "Orangutans are native to the islands of <span class='important'>Borneo and Sumatra</span>.",
      "An orangutan's <span class='important'>long, strong arms</span> help it travel through the treetops.",
      "A young orangutan depends on its mother for <span class='important'>at least six years</span>.",
    ],

    // Great Horned Owl
    // https://www.allaboutbirds.org/guide/Great_Horned_Owl/lifehistory
    "great-horned-owl": [
      "Great horned owls usually hunt at night, especially around <span class='important'>dusk and dawn</span>.",
      "Great horned owls often use an <span class='important'>old nest</span> built by a hawk, crow, or squirrel.",
      "Great horned owls use <span class='important'>deep hoots</span> to defend their territory.",
    ],

    // Rhinoceros
    // https://animals.sandiegozoo.org/animals/rhinoceros
    rhinoceros: [
      "A rhino's horn is made of <span class='important'>keratin</span>, the same material as your fingernails.",
      "Rhinos <span class='important'>roll in mud</span> to help protect their skin from sun and insects.",
      "A rhino can <span class='important'>swivel its ears</span> in different directions to listen.",
    ],

    // Tarantula
    // https://animals.sandiegozoo.org/animals/tarantula
    tarantula: [
      "A tarantula has <span class='important'>eight walking legs</span>.",
      "Tarantulas shed their outer shell as they grow, a process called <span class='important'>molting</span>.",
      "Many tarantulas hide in <span class='important'>burrows</span> and come out to hunt at night.",
    ],

    // Tiger
    // https://nationalzoo.si.edu/animals/tiger
    tiger: [
      "Every tiger has its own <span class='important'>pattern of stripes</span>.",
      "Tigers are <span class='important'>strong swimmers</span> and sometimes cool off in water.",
      "A tiger's stripes help it <span class='important'>blend into tall grass and shadows</span>.",
    ],

    // Zebra
    // https://animals.sandiegozoo.org/animals/zebra
    zebra: [
      "Each zebra has its own <span class='important'>stripe pattern</span>.",
      "Zebras have <span class='important'>dark skin</span> beneath their striped fur.",
      "While some zebras rest, another may <span class='important'>stand watch</span> for danger.",
    ],
  },

  cars: {
    // Bugatti Veyron 16.4
    // https://newsroom.bugatti.com/en/press-releases/407-kmh-a-milestone-in-automotive-history
    // https://newsroom.bugatti.com/en/press-releases/15-years-of-the-bugatti-veyron-164-six-personal-favorites
    bugatti: [
      "With a 16-cylinder engine rated at 1,001 metric horsepower, the Veyron was the first series-production car to pass <span class='important'>400 km/h</span>.",
    ],

    // Aston Martin DB5
    // https://www.astonmartin.com/en-us/models/past-models/db5-db5-convertible
    "aston-martin-db7": [
      "The Aston Martin DB5 became famous as James Bond’s gadget-packed car in the 1964 film <span class='important'>Goldfinger</span>.",
    ],

    // Ferrari F40
    // https://www.ferrari.com/content/dam/ferrari-fcom/old/pdf/pr_90_years_eng_fin.pdf#page=2
    // https://www.moma.org/documents/moma_catalogue_411_300063104.pdf#page=26
    ferrari: [
      "The F40 celebrated Ferrari’s 40th anniversary and had a top speed of <span class='important'>201 mph (324 km/h)</span>.",
    ],

    // Fiat 500
    // https://www.media.stellantis.com/uk-en/fiat/press/preview-the-new-fiat-500
    "fiat-500": [
      "The original Fiat 500 was under 3 metres long, with a tiny rear engine and a <span class='important'>fabric roof</span> that folded back.",
    ],

    // Lamborghini Countach
    // https://www.lamborghini.com/de-en/nachrichten/myth-lamborghinis-scissor-doors
    lamborghini: [
      "The Lamborghini Countach is famous for its <span class='important'>scissor doors</span>, which swing upward instead of out.",
    ],

    // Mini Cooper
    // https://www.mini.com/en_MS/home/heritage/1959-the-mini-was-born.html
    // https://www.mini.com/en_MS/home/heritage/running-monte-carlo.html
    mini: [
      "The Mini’s <span class='important'>sideways engine</span> left room for four people. The Mini Cooper S went on to win the Monte Carlo Rally.",
    ],

    // Ford Model T
    // https://corporate.ford.com/articles/history/moving-assembly-line/
    "ford-model-t": [
      "Ford’s <span class='important'>moving assembly line</span> made the Model T quicker to build and more affordable for families.",
    ],

    // Ford Mustang
    // https://corporate.ford.com/corporate/corporate/articles/history/mustang/
    "ford-mustang": [
      "The Mustang helped define the <span class='important'>pony car</span>. Ford built its millionth Mustang less than two years after the launch.",
    ],

    // Mercedes-Benz 300 SL Gullwing
    // https://group.mercedes-benz.com/company/tradition/company-history/140-years-vehicle-icons.html
    "mercedes-sls": [
      "The 300 SL’s doors open like wings. It was the first production car with <span class='important'>direct injection</span> in a four-stroke petrol engine.",
    ],

    // Volkswagen Beetle
    // https://www.volkswagen-newsroom.com/en/beetle-kaefer-16001600i-19702003-19603
    "volkswagen-beetle": [
      "Volkswagen built over 21 million classic Beetles. Their <span class='important'>air-cooled engines</span> sat in the back.",
    ],

    // Tesla Model S
    // https://www.tesla.com/ownersmanual/models/en_us/GUID-A5A60CB3-7659-4B08-B2FD-AFD12C2D6EE1.html
    "tesla-model-s": [
      "Introduced in 2012, the Model S helped demonstrate that <span class='important'>electric cars</span> could be luxurious, fast and practical.",
    ],

    // Mercedes-Benz G-Wagon
    // https://media.mercedes-benz.com/en/article/2dfc8832-6f0c-42ff-8303-c91ccf0b46cd
    "mercedes-g-class": [
      "The Mercedes-Benz G-Class debuted as an off-roader in 1979 and has kept its recognisable <span class='important'>boxy shape</span>.",
    ],

    // Toyota Land Cruiser
    // https://global.toyota/en/newsroom/toyota/40139890.html
    "toyota-land-cruiser": [
      "Its rugged construction and <span class='important'>four-wheel drive</span> allow it to cross deserts, muddy roads and rocky terrain.",
    ],

    // Land Rover Defender
    // https://media.jlr.com/news/2016/01/celebrating-legend-last-current-land-rover-defenders-built-solihull
    // https://www.landroverusa.com/content/dam/lrdx/pdfs/us/1953_Land_Rover_Series_I.pdf
    "land-rover-defender": [
      "The Defender traces its roots to the 1948 Land Rover, which used <span class='important'>aluminium body panels</span> because steel was scarce after World War II.",
    ],

    // Toyota Prius
    // https://pressroom.toyota.com/worldwide-prius-sales-3-million/
    "toyota-prius": [
      "The Toyota Prius was the world’s first mass-produced <span class='important'>hybrid passenger car</span>, combining a petrol engine with an electric motor.",
    ],

    // Porsche 911
    // https://newsroom.porsche.com/en/press-kits/911-s-t/60-years-of-the-Porsche-911.html
    "porsche-911": [
      "The Porsche 911 has kept its <span class='important'>engine at the rear</span> and its distinctive sloping roofline across generations.",
    ],

    // Volkswagen Type 2 (Bus)
    // https://www.autoweek.com/car-life/a1886151/last-volkswagen-bus-ever-joins-vw-factory-collection/
    "volkswagen-type-2": [
      "The Volkswagen Type 2 became famous as a <span class='important'>camper van</span> in the 1960s. The last classic buses were built in Brazil in 2013.",
    ],

    // Citroën 2CV
    // https://www.media.stellantis.com/uk-en/citroen/press/historic-iconic-legendary-citroen-celebrates-75-years-of-the-2cv
    "citroen-2cv": [
      "Its <span class='important'>independent suspension</span> allowed each wheel to move separately, making rough country roads more comfortable.",
    ],

    // Willys MB Jeep
    // https://www.jeep.com/history/1940s.html
    // https://www.nationalww2museum.org/home-front-numbers
    "willys-mb-jeep": [
      "The Willys MB was a light, tough World War II jeep. Willys and Ford together built more than <span class='important'>600,000 wartime jeeps</span>.",
    ],
  },

  fruit: {
    // Nutrient reference: https://fdc.nal.usda.gov/
    // Health benefits: https://www.myplate.gov/food-groups/fruits

    // Apple
    "fruit-apple": [
      "Apples contain <span class='important'>fiber</span>, especially in the skin. Fiber helps keep digestion regular.",
    ],

    // Banana
    "fruit-banana": [
      "Bananas provide <span class='important'>potassium</span>, which helps your muscles and nerves work.",
    ],

    // Blackberry
    "fruit-blackberry": [
      "Blackberries provide <span class='important'>fiber</span>, which helps food move through your digestive system.",
    ],

    // Blueberries
    "fruit-blueberries": [
      "Blueberries provide <span class='important'>vitamin K</span>, which helps your blood clot when you get a cut.",
    ],

    // Cherries
    "fruit-cherries": [
      "Cherries contain <span class='important'>vitamin C</span>, which helps your body heal cuts.",
    ],

    // Coconut
    "fruit-coconut": [
      "Coconut flesh contains <span class='important'>fiber</span>, which helps keep digestion regular.",
    ],

    // Dragon Fruit
    "fruit-dragonfruit": [
      "Dragon fruit contains <span class='important'>fiber</span>, which helps food move through your digestive system.",
    ],

    // Fig
    "fruit-fig": [
      "Figs contain <span class='important'>fiber</span>, which helps keep digestion regular.",
    ],

    // Grapes
    "fruit-grapes": [
      "Grapes contain <span class='important'>vitamin K</span>, which helps your blood clot when you get a cut.",
    ],

    // Kiwi
    "fruit-kiwi": [
      "Kiwis provide <span class='important'>vitamin C</span>, which helps your immune system work.",
    ],

    // Lemon
    "fruit-lemon": [
      "Lemons provide <span class='important'>vitamin C</span>, which helps your body absorb iron from beans and greens.",
    ],

    // Lime
    "fruit-lime": [
      "Limes provide <span class='important'>vitamin C</span>, which helps your body make collagen for healthy skin.",
    ],

    // Mango
    "fruit-mango": [
      "Mangoes contain <span class='important'>beta-carotene</span>. Your body can turn it into <span class='important'>vitamin A</span> for healthy vision.",
    ],

    // Orange
    "fruit-orange": [
      "Oranges provide <span class='important'>vitamin C</span>, which helps your body absorb iron from plant foods.",
    ],

    // Papaya
    "fruit-papaya": [
      "Papaya provides <span class='important'>vitamin C</span>, which helps keep your gums healthy.",
    ],

    // Peach
    "fruit-peach": [
      "Peaches contain <span class='important'>fiber</span>, which helps keep digestion regular.",
    ],

    // Pear
    "fruit-pear": [
      "Pears provide <span class='important'>fiber</span>, especially when you eat the skin. Fiber helps keep digestion regular.",
    ],

    // Pineapple
    "fruit-pineapple": [
      "Pineapple provides <span class='important'>vitamin C</span>, which helps your body heal cuts.",
    ],

    // Plum
    "fruit-plum": [
      "Plums contain <span class='important'>fiber</span>, which helps food move through your digestive system.",
    ],

    // Pomegranate
    "fruit-pomegranate": [
      "The juicy seeds of a pomegranate contain <span class='important'>fiber</span>, which helps keep digestion regular.",
    ],

    // Raspberry
    "fruit-raspberry": [
      "Raspberries provide <span class='important'>fiber</span>, which helps keep digestion regular.",
    ],

    // Strawberry
    "fruit-strawberry": [
      "Strawberries provide <span class='important'>vitamin C</span>, which helps your immune system work.",
    ],

    // Watermelon
    "fruit-watermelon": [
      "Watermelon is mostly water, so eating it helps you stay <span class='important'>hydrated</span>.",
    ],
  },
};
