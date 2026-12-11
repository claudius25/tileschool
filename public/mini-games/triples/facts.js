// Facts are grouped by theme and keyed by the tile family ID.
// Keep each fact on its own line. Write #key term# to highlight a phrase.
// The first sentence of every fact is automatically highlighted.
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
      "Praying mantises can turn their heads 180 degrees. Unlike most insects, they have a flexible neck that allows them to look behind themselves without moving their bodies.",
      "Praying mantises have five eyes. They have two large compound eyes that help them judge distances and three smaller eyes that detect changes in light.",
      "Praying mantises have a single ear in their chest. In most species, this unusual ear can detect ultrasonic sounds produced by bats, allowing the mantis to perform emergency diving manoeuvres to escape predators.",
    ],

    // Cheetah
    // https://nationalzoo.si.edu/animals/cheetah
    "group-5": [
      "Cheetahs are the fastest land animals on Earth. They can reach speeds of around 110 km/h in short bursts and accelerate from 0 to 100 km/h in approximately three seconds.",
      "Cheetahs use their tails like steering wheels. Their long, muscular tails help them maintain balance and change direction rapidly while chasing prey.",
      "Cheetahs have built-in running spikes. Unlike most cats, cheetahs have semi-retractable claws that grip the ground like the spikes on a sprinter`s shoes, providing extra traction during high-speed chases.",
    ],

    // Shark
    // https://ocean.si.edu/ocean-life/sharks-rays/sharks
    "group-6": [
      "Sharks can detect electricity. Special sensory organs called the ampullae of Lorenzini allow them to detect tiny electrical signals produced by other animals, even when their prey is hidden beneath the sand.",
      "Sharks can grow tens of thousands of teeth. Some species replace up to 30,000 teeth during their lifetime. Their teeth are arranged in rows that move forward like a conveyor belt, automatically replacing lost or damaged ones.",
      "Sharks have no bones. Their skeletons are made entirely of cartilage, the same flexible material found in human ears and noses. This makes their bodies lighter and more flexible than those of bony fish.",
    ],

    // Crocodile
    // https://animals.sandiegozoo.org/animals/crocodilian
    "group-7": [
      "Nile crocodiles have one of the strongest bites in the animal kingdom. Their powerful jaws can crush bones, yet the muscles responsible for opening their mouths are surprisingly weak.",
      "The temperature of their eggs determines their gender. Cooler and hotter incubation temperatures generally produce females, while intermediate temperatures favour males.",
      "Nile crocodiles swallow stones to help them dive. These swallowed stones, called gastroliths, may act as ballast, helping crocodiles control their buoyancy and remain submerged while waiting for prey.",
    ],

    // Jellyfish
    // https://www.montereybayaquarium.org/animals-the-ocean/animals-a-to-z/jellies
    "group-8": [
      "Jellyfish have no brain, heart or bones. Instead of a brain, they have a simple network of nerves that allows them to detect light, touch and changes in their surroundings.",
      "Some jellyfish are biologically immortal. The immortal jellyfish can reverse its life cycle, returning to a younger stage when injured or stressed, potentially repeating this process indefinitely.",
      "Jellyfish can sting even after they die. Their tentacles contain microscopic, spring-loaded stinging cells that can release venom upon contact, even when the jellyfish is dead or its tentacles have become detached.",
    ],

    // Emperor Penguin
    // https://legacy.bas.ac.uk/about_antarctica/wildlife/birds/penguins/emperor.php
    // https://legacy.bas.ac.uk/about_antarctica/wildlife/birds/penguins/index.php
    "group-9": [
      "Male emperor penguins incubate their eggs without eating for around two months. They balance the egg on their feet, keeping it warm beneath a fold of skin while enduring the harsh Antarctic winter.",
      "Emperor penguins can dive deeper than 500 metres. They can also hold their breath for more than 20 minutes, allowing them to hunt fish and squid deep beneath the ocean's surface.",
      "Emperor penguins survive temperatures below -50°C by huddling together. They continuously change positions within the group so that penguins on the freezing outer edges get a chance to warm up in the centre.",
    ],

    // Red Fox
    // https://www.nps.gov/articles/red-fox.htm
    "group-10": [
      "Red foxes have exceptional hearing. They can detect tiny rodents moving beneath snow or underground, locating their prey without even seeing it.",
      "Red foxes use their bushy tails as blankets. During cold winter nights, they curl up and wrap their thick tails around their bodies and noses to conserve heat and stay warm.",
      "Red foxes can make more than 20 different sounds. Their vocal repertoire includes barks, screams, whines and a distinctive high-pitched call that can sound remarkably like a human scream.",
    ],

    // Polar Bear
    // https://www.fws.gov/media/polar-bear
    // https://www.fws.gov/story/weathering-cold
    "group-11": [
      "Polar bears have black skin and transparent fur. Their individual hairs contain no white pigment but scatter visible light, giving the bears their distinctive white appearance and helping them blend into snowy surroundings.",
      "Polar bears have an extraordinary sense of smell. They can detect seals from more than a kilometre away and locate them even when they are hidden beneath thick layers of snow.",
      "Polar bears have built-in snowshoes. Their enormous paws can measure up to 30 centimetres across, distributing their weight over thin ice. Small bumps and thick fur on their paw pads provide extra grip, preventing them from slipping on icy surfaces.",
    ],

    // Bald Eagle
    // https://www.fws.gov/eagle-fun-facts-for-educators
    "bald-eagle": [
      "Bald eagles have eyesight up to eight times sharper than humans. Their exceptional vision allows them to spot fish from high above the water, even while flying at considerable speeds.",
      "Bald eagles build enormous nests. They reuse and expand their nests every year. The largest recorded bald eagle nest measured approximately 3 metres wide, 6 metres deep and weighed nearly 2 tonnes.",
      "Bald eagles are not actually bald. Their distinctive white head and tail feathers only fully develop when they reach approximately five years of age. Younger bald eagles are predominantly brown.",
    ],

    // Green Anaconda
    // https://nationalzoo.si.edu/animals/green-anaconda
    anaconda: [
      "Green anacondas are the heaviest snakes in the world. Large females can exceed 6 metres in length and weigh more than 100 kilograms, making them considerably heavier than most other snakes.",
      "Green anacondas give birth to live babies. Unlike many snakes that lay eggs, female green anacondas typically give birth to 20-40 fully developed young, which can swim and hunt shortly after birth.",
      "Green anacondas are masters of underwater ambush. Their eyes and nostrils are positioned on top of their heads, allowing them to see and breathe while keeping almost their entire bodies hidden beneath the water.",
    ],

    // Leafcutter Ant
    // https://stri.si.edu/story/blind-spots
    // https://biogenomics.si.edu/research/research-action/mutual-attraction-evolution-agriculture-ants
    ant: [
      "Leafcutter ants are farmers. They do not eat the leaves they collect. Instead, they use them to grow a special fungus inside their underground nests, which serves as their main food source.",
      "Leafcutter ants can carry up to 50 times their own body weight. This is comparable to a human carrying a small elephant while walking.",
      "Leafcutter ants produce their own antibiotics. Many species carry beneficial bacteria on their bodies that produce antibiotic substances, helping protect their underground fungus gardens from harmful parasites.",
    ],

    // Honeybee
    // https://www.si.edu/object/10-incredible-facts-about-honeybees%3Ayt_3cfNbbrXOAc
    // https://www.fsa.usda.gov/Internet/FSA_File/pollinator_activity_book.pdf#page=6
    bee: [
      "Honeybees communicate through dancing. They perform a special movement called the waggle dance to tell other bees the direction and distance of a food source relative to the Sun.",
      "A queen bee can lay up to 2,000 eggs per day. While worker bees typically live for several weeks during summer, a queen can live for several years.",
      "Honeybees can recognize human faces. Despite having a brain smaller than a grain of rice, honeybees can learn to distinguish between different human faces by recognizing visual patterns.",
    ],

    // King Cobra
    // https://nationalzoo.si.edu/animals/king-cobra
    cobra: [
      "The king cobra is the world's longest venomous snake. It can grow up to 5.5 metres in length and raise roughly a third of its body off the ground when threatened.",
      "King cobras specialise in eating other snakes. Their diet includes other venomous snakes, such as cobras and kraits, and occasionally even smaller king cobras.",
      "King cobras build nests for their eggs. Unlike most snakes, the female gathers leaves and vegetation to construct a nest, which she guards against predators during much of the incubation period.",
    ],

    // Ruby-throated Hummingbird
    // https://www.allaboutbirds.org/guide/Ruby-Throated_Hummingbird/
    // https://www.allaboutbirds.org/guide/Ruby-throated_Hummingbird/lifehistory
    hummingbird: [
      "Hummingbirds are the only birds that can fly backwards. Their unique wing movement allows them to hover in mid-air, fly sideways and even briefly fly upside down.",
      "Hummingbirds have incredibly fast heartbeats. Their hearts can beat more than 1,200 times per minute during intense activity, while their wings can flap around 50-80 times per second in many small species.",
      "Hummingbirds enter an energy-saving state at night. Called torpor, this state dramatically reduces their body temperature, heartbeat and metabolism, allowing them to survive several hours without feeding.",
    ],

    // Bottlenose Dolphin
    // https://www.fisheries.noaa.gov/species/common-bottlenose-dolphin
    dolphin: [
      "Dolphins sleep with half of their brain awake. While one half rests, the other remains alert, allowing them to breathe, swim and watch for potential predators.",
      "Dolphins have their own individual names. Bottlenose dolphins develop unique signature whistles that other dolphins can imitate to call them, much like humans use names.",
      "Dolphins use tools to hunt. Some bottlenose dolphins protect their snouts with marine sponges while searching for food along the rocky seabed. This clever technique is passed down from mothers to their offspring.",
    ],

    // Grizzly Bear
    // https://www.nps.gov/noca/learn/nature/grizzly-bears.htm
    // https://www.nps.gov/teachers/classrooms/it-s-not-easy-being-grizz.htm
    grizzly: [
      "Grizzlies have built-in digging power. The hump above their shoulders is a mass of muscle that helps them dig up roots and pry apart logs.",
      "A grizzly's fur can look frosted. Pale tips on some of its darker hairs give the bear the grizzled look behind its name.",
      "Grizzlies can turn boulders into snack trays. They flip rocks to uncover ants and other insects hiding underneath.",
    ],

    // Iguana
    // https://animals.sandiegozoo.org/animals/iguana
    iguana: [
      "Green iguanas spend much of their lives in trees. They climb into the canopy to feed on leaves and bask in the sun.",
      "Marine iguanas graze underwater. They swim along the rocky shores of the Galápagos and scrape algae off submerged rocks.",
      "A green iguana can reach about two metres in length. Much of that length comes from its long tail.",
    ],

    // Kangaroo
    // https://animals.sandiegozoo.org/animals/kangaroo-and-wallaby
    // https://pmc.ncbi.nlm.nih.gov/articles/PMC4126630/
    kangaroo: [
      "A newborn kangaroo is about the size of a jelly bean. The tiny joey climbs into its mother's pouch, where it stays warm and drinks milk.",
      "A kangaroo's tail helps it steer. The long tail acts as a counterbalance when the kangaroo turns while hopping.",
      "A kangaroo uses its tail like an extra leg. When moving slowly, it presses its muscular tail against the ground to push itself forward.",
    ],

    // Lion
    // https://nationalzoo.si.edu/animals/news/do-lions-actually-purr-and-other-questions-answered
    lion: [
      "A lion's roar can be heard kilometres away. The call helps separated pride members stay in touch and warns rival lions to keep their distance.",
      "Lions can hunt as a team. Some approach prey from the sides while others wait for the animals to run toward them.",
      "A lion pride is often built around related females. Mothers, daughters and sisters can stay together and help raise one another's cubs.",
    ],

    // Ostrich
    // https://nationalzoo.si.edu/animals/ostrich
    ostrich: [
      "An ostrich can outrun many animals on the savanna. Its powerful legs can carry it at nearly 70 kilometres per hour in short bursts.",
      "An ostrich has the largest eyes of any living bird. Each eye is about five centimetres across and helps it spot danger from far away.",
      "An ostrich egg can weigh as much as about two dozen chicken eggs. Its thick shell protects the chick as it develops.",
    ],

    // Giant Panda
    // https://nationalzoo.si.edu/animals/giant-panda
    panda: [
      "A giant panda has a built-in bamboo grip. An enlarged wrist bone works like a thumb to hold stems in place as the panda eats.",
      "A newborn panda is tiny compared with its mother. It is born pink, nearly hairless and unable to see, so it depends on her for warmth and food.",
      "A giant panda spends much of the day eating. Bamboo makes up nearly all of its diet, and it has to eat a lot to get enough energy.",
    ],

    // Scorpion
    // https://animals.sandiegozoo.org/animals/scorpion
    // https://entomology.mgcafe.uky.edu/content/emperor-scorpion
    scorpion: [
      "Scorpions glow blue-green under ultraviolet light. Their outer covering contains substances that absorb ultraviolet light and give off visible light.",
      "Baby scorpions ride on their mother's back. They stay there until they shed their first outer covering and can venture out on their own.",
      "Scorpions can dance pincer to pincer. During courtship, the pair grips pincers and moves together as the male guides the female.",
    ],

    // Galápagos Giant Tortoise
    // https://animals.sandiegozoo.org/animals/galapagos-giant-tortoise?campaign=affiliatesection
    // https://impact.galapagos.org/
    "galapagos-tortoise": [
      "Some Galápagos tortoises have shells shaped like saddles. A raised front edge gives them room to stretch their necks toward higher plants.",
      "Galápagos tortoises plant seeds as they travel. Seeds from the fruit they eat pass through them and are dropped in new places.",
      "A Galápagos giant tortoise takes decades to grow up. It may be around 20 to 25 years old before it is ready to reproduce.",
    ],

    // Wolf
    // https://www.nps.gov/articles/life-of-a-wolf.htm
    // https://home.nps.gov/yell/learn/nature/wolf.htm
    wolf: [
      "A wolf pack is usually a family. Parents and their offspring travel together and help care for the youngest pups.",
      "A howl can bring a scattered pack back together. The sound carries across long distances, letting wolves answer from places their packmates cannot see.",
      "Wolves leave messages that other wolves can smell. They scent-mark paths and other landmarks to advertise which pack uses the area.",
    ],

    // African Buffalo
    // https://animaldiversity.org/accounts/Syncerus_caffer/
    // https://www.awf.org/wildlife-conservation/african-buffalo
    "african-buffalo": [
      "A mature male African buffalo wears a shield made of horn. The thick bases where his horns meet form a hard plate called a boss.",
      "African buffalo can get nutrition from tough grass. Microbes in their stomachs break down plant fibres the buffalo could not digest on their own.",
      "A buffalo herd has strength in numbers. When predators approach, adults can bunch together, making it harder to single out a calf.",
    ],

    // American Bison
    // https://www.nps.gov/subjects/bison/bison-facts.htm
    // https://www.nps.gov/articles/bison-facts.htm
    bison: [
      "The American bison is North America's largest land mammal. A big bull can weigh around 900 kilograms.",
      "Baby bison start out reddish brown. Their coats darken as they grow, so a young calf stands out beside the adults.",
      "Bison can carry seeds without eating them. Seeds hitch a ride in their shaggy fur and drop off as the animals move across the grassland.",
    ],

    // Bobcat
    // https://www.nps.gov/bith/learn/nature/bobcat.htm
    bobcat: [
      "The bobcat is named for its stubby tail. The short tail looks as though it has been trimmed, or bobbed.",
      "A bobcat's spots help break up its outline. That makes the cat harder to see among brush and patches of shadow.",
      "Bobcats often hunt by waiting quietly. When a rabbit or rodent comes close enough, they can catch it with a sudden pounce.",
    ],

    // Spectacled Caiman
    // https://animaldiversity.org/accounts/Caiman_crocodilus/
    caiman: [
      "Spectacled caimans look as though they wear glasses. A bony ridge between their eyes resembles the bridge of a pair of spectacles.",
      "A female spectacled caiman builds a nest from plants. The mound helps keep her eggs warm as the leaves and other plant material break down.",
      "Baby caimans can call before they hatch. Their squeaks can prompt their mother to open the nest so they can get out.",
    ],

    // Chimpanzee
    // https://animals.sandiegozoo.org/animals/chimpanzee
    chimpanzee: [
      "Chimpanzees can fish for termites. A chimp pushes a thin stick into a mound and pulls it out with termites clinging to it.",
      "Chimpanzees often walk on their knuckles. Folding their fingers lets them support their weight on the backs of their hands as they walk.",
      "A chimpanzee can make a bed in a tree. It bends branches into a platform and adds leaves to make a sleeping nest.",
    ],

    // Cougar
    // https://home.nps.gov/redw/learn/nature/mountain-lion.htm
    cougar: [
      "A cougar has several names. Puma and mountain lion are two names people use for the same wide-ranging cat.",
      "Cougar kittens wear camouflage. Their spots break up their outline while they hide, then fade as they grow.",
      "Adult cougars usually travel alone. Each cat moves through its own range in search of prey such as deer.",
    ],

    // Gorilla
    // https://nationalzoo.si.edu/animals/western-lowland-gorilla
    gorilla: [
      "Gorillas are the largest living apes. Adult males can grow much larger than females, with especially broad shoulders and powerful arms.",
      "A silverback gets his name from his fur. As a male matures, the hair across his back turns silvery grey.",
      "Even a huge gorilla can live mostly on plants. Western lowland gorillas eat fruit, leaves and stems, with occasional insects.",
    ],

    // Red-tailed Hawk
    // https://www.allaboutbirds.org/guide/Red-Tailed_Hawk/lifehistory
    // https://www.allaboutbirds.org/news/bird-cams-faq-red-tailed-hawk-nest
    "red-tailed-hawk": [
      "A young red-tailed hawk starts out with a brown tail. It grows the familiar rusty-red feathers as it matures.",
      "Red-tailed hawks can ride rising columns of warm air. Circling in these thermals lets them gain height with very little flapping.",
      "A red-tailed hawk can hunt from a roadside perch. A fence post or power pole gives it a clear view of small mammals moving below.",
    ],

    // Spotted Hyena
    // https://animals.sandiegozoo.org/animals/spotted-hyena
    "spotted-hyena": [
      "Spotted hyenas live in groups called clans. Members can split up to forage and come back together to defend their territory.",
      "A hyena's laugh can be a sign of tension. Spotted hyenas may giggle when they are being chased or jostling over food.",
      "Spotted hyenas can call clanmates from far away. Their rising whoops carry across open ground, even when the animals are out of sight.",
    ],

    // Jaguar
    // https://animals.sandiegozoo.org/animals/jaguar
    jaguar: [
      "Many jaguar spots have spots of their own. The larger ring-shaped marks are called rosettes, and many contain a smaller dot.",
      "Jaguars are at home in the water. They can swim across rivers and catch prey such as fish and caimans.",
      "Jaguars have an exceptionally powerful bite. Their strong jaws let them tackle hard-shelled prey such as turtles.",
    ],

    // Orangutan
    // https://nationalzoo.si.edu/animals/news/are-orangutans-monkeys-and-other-orangutan-facts
    orangutan: [
      "Wild orangutans are found only on Borneo and Sumatra. They live in forests where they can find fruit and move through the canopy.",
      "An orangutan can use its feet like extra hands. Its grasping toes hold branches while its long arms reach for the next one.",
      "A young orangutan spends years learning from its mother. It watches her to learn which foods to eat and how to find them.",
    ],

    // Great Horned Owl
    // https://www.allaboutbirds.org/guide/Great_Horned_Owl/lifehistory
    "great-horned-owl": [
      "Great horned owls can hunt almost silently. Soft, fringed flight feathers muffle the sound of their wings on the way to their prey.",
      "Great horned owls often move into secondhand nests. A pair may raise its young in a nest left by a hawk, crow or squirrel.",
      "A great horned owl's horns are made of feathers. The tufts sit on top of its head, while its ears are openings hidden beneath other feathers.",
    ],

    // Rhinoceros
    // https://animals.sandiegozoo.org/animals/rhinoceros
    rhinoceros: [
      "A rhino's horn is made of the same material as your fingernails. The material is called keratin, and it also forms hair.",
      "Rhinos use mud as a protective coating. A wallow cools them down, and the mud helps shield their skin from sun and biting insects.",
      "A rhino can swivel its ears to track sounds. Each ear can point a different way, helping the animal work out where a noise came from.",
    ],

    // Tarantula
    // https://animals.sandiegozoo.org/animals/tarantula
    tarantula: [
      "Some tarantulas have an itchy defence. They brush tiny barbed hairs from their abdomen toward a threat, where the hairs can irritate skin.",
      "A tarantula has to shed its outer covering to grow. During a molt, it slips free of the old shell and waits for the new one to harden.",
      "Some tarantulas turn silk into a doorbell. Threads near the entrance of a burrow carry vibrations that tell the spider when something is moving nearby.",
    ],

    // Tiger
    // https://nationalzoo.si.edu/animals/tiger
    tiger: [
      "No two tigers have the same stripe pattern. Researchers can use photos of their stripes to tell individuals apart.",
      "Tigers are strong swimmers. They can cross rivers and may soak in pools to cool down on hot days.",
      "A tiger's stripes help it disappear in tall grass. Light and dark bands break up the outline of its body as it stalks prey.",
    ],

    // Zebra
    // https://animals.sandiegozoo.org/animals/zebra
    // https://journals.plos.org/plosone/article?id=10.1371%2Fjournal.pone.0210831
    zebra: [
      "Every zebra has its own stripe pattern. The arrangement of stripes can help people identify individual animals in a herd.",
      "Zebra stripes can make it hard for biting flies to land. In experiments, flies landed less often on striped surfaces than on plain ones.",
      "Zebras use their ears to signal their mood. An alert zebra points its ears forward, while a zebra that feels threatened may flatten them back.",
    ],
  },

  cars: {
    // Bugatti Veyron 16.4
    // https://newsroom.bugatti.com/en/press-releases/407-kmh-a-milestone-in-automotive-history
    // https://newsroom.bugatti.com/en/press-releases/15-years-of-the-bugatti-veyron-164-six-personal-favorites
    bugatti: [
      "The Veyron used a special key for its fastest runs. Turning the top-speed key lowered the car and changed the rear wing's angle to reduce drag.",
      "The Veyron's rear wing doubled as an air brake. Under heavy braking at high speed, it tilted up into the airflow to help slow the car.",
      "The Veyron used four turbochargers. They pushed extra air into its 16-cylinder engine so it could burn more fuel and make more power.",
    ],

    // Aston Martin DB5
    // https://www.astonmartin.com/en-us/models/past-models/db5-db5-convertible
    "aston-martin-db7": [
      "The DB5 made Aston Martin a movie star. In Goldfinger, James Bond drove one fitted with fictional gadgets such as revolving number plates.",
      "The DB5 got a bigger engine than the DB4. Aston Martin increased the capacity of its six-cylinder engine to four litres.",
      "The DB5 also came with a folding roof. Aston Martin built far fewer convertibles than fixed-roof cars.",
    ],

    // Ferrari F40
    // https://www.ferrari.com/content/dam/ferrari-fcom/old/pdf/pr_90_years_eng_fin.pdf#page=2
    // https://www.moma.org/documents/moma_catalogue_411_300063104.pdf#page=26
    ferrari: [
      "Ferrari built the F40 to celebrate its 40th birthday. Its name marked four decades since the first car to carry the Ferrari badge.",
      "The F40 used lightweight composite panels. Using materials such as carbon fibre and Kevlar helped keep its weight down.",
      "The F40 had two turbochargers tucked behind the cabin. They fed extra air into the mid-mounted V8, helping the car reach about 324 kilometres per hour.",
    ],

    // Fiat 500
    // https://www.media.stellantis.com/uk-en/fiat/press/preview-the-new-fiat-500
    "fiat-500": [
      "The original Fiat 500 packed four seats into less than three metres. A tiny engine behind the rear seats left more room for passengers.",
      "The Fiat 500 could open its roof like a roll-top. The fabric panel folded back to let sunlight and fresh air into the cabin.",
      "The Fiat 500's first engine had just two cylinders. It relied on moving air for cooling, so it needed no radiator full of coolant.",
    ],

    // Lamborghini Countach
    // https://www.lamborghini.com/de-en/nachrichten/myth-lamborghinis-scissor-doors
    lamborghini: [
      "The Countach's doors lift upward. Hinges near the front let each door swing up even when there is little room alongside the car.",
      "The Countach put its V12 behind the driver. Lamborghini mounted the engine lengthways and placed the gearbox ahead of it, between the seats.",
      "The Countach began as a show car in 1971. Its sharp wedge shape was so striking that much of it survived when production began in 1974.",
    ],

    // Mini Cooper
    // https://www.mini.com/en_MS/home/heritage/1959-the-mini-was-born.html
    // https://www.mini.com/en_MS/home/heritage/running-monte-carlo.html
    mini: [
      "The Mini turned its engine sideways. Putting the engine across the nose and the gearbox underneath freed up space for passengers.",
      "The Mini pushed its wheels out to the corners. That left more of the car's short length available for the cabin.",
      "The little Mini beat bigger cars at Monte Carlo. The Mini Cooper S won the rally in 1964, 1965 and 1967.",
    ],

    // Ford Model T
    // https://corporate.ford.com/articles/history/moving-assembly-line/
    "ford-model-t": [
      "The Model T changed how cars were built. Ford's moving assembly line brought the car to each worker, who repeated a small set of tasks.",
      "Drivers changed gears with their feet. The left pedal controlled the Model T's two forward speeds, and the middle pedal selected reverse.",
      "The Model T was sold in several body styles. The same basic chassis could carry an open touring body or an enclosed cabin.",
    ],

    // Ford Mustang
    // https://corporate.ford.com/corporate/corporate/articles/history/mustang/
    "ford-mustang": [
      "The Mustang created a new kind of sporty car. Its long bonnet, short rear deck and approachable price helped define the pony car.",
      "The Mustang shared parts with the Ford Falcon. Reusing an existing car's mechanical parts helped Ford keep costs down.",
      "Ford built its millionth Mustang in less than two years. Buyers could choose different bodies, engines and options to make the car their own.",
    ],

    // Mercedes-Benz 300 SL Gullwing
    // https://group.mercedes-benz.com/company/tradition/company-history/140-years-vehicle-icons.html
    "mercedes-sls": [
      "The 300 SL's famous doors solved a structural problem. The racing-style frame rose high along the sides, so Mercedes hinged the doors at the roof.",
      "The 300 SL sprayed petrol directly into its cylinders. This helped its six-cylinder engine produce more power without relying on carburettors.",
      "The 300 SL started as a racing car. Its competition version won both the 24 Hours of Le Mans and the Carrera Panamericana in 1952.",
    ],

    // Volkswagen Beetle
    // https://www.volkswagen-newsroom.com/en/beetle-kaefer-16001600i-19702003-19603
    "volkswagen-beetle": [
      "The classic Beetle carried its engine behind the rear seats. That left the space under the front bonnet for luggage.",
      "The Beetle's engine cooled itself with air. A fan pushed air over metal fins on the engine, doing away with a water-filled radiator.",
      "The classic Beetle stayed in production until 2003. The last one rolled off the line in Puebla, Mexico, after more than 21 million had been built.",
    ],

    // Tesla Model S
    // https://www.tesla.com/ownersmanual/models/en_us/GUID-A5A60CB3-7659-4B08-B2FD-AFD12C2D6EE1.html
    "tesla-model-s": [
      "The Model S carries its battery under the floor. Placing that heavy pack low helps the car feel stable through corners.",
      "The Model S has two places for luggage. Alongside the rear cargo area, it has a smaller boot under the front bonnet.",
      "The Model S can recover energy when it slows down. Its motors act as generators during regenerative braking, sending electricity back to the battery.",
    ],

    // Mercedes-Benz G-Wagon
    // https://media.mercedes-benz.com/en/article/2dfc8832-6f0c-42ff-8303-c91ccf0b46cd
    "mercedes-g-class": [
      "The first G-Class arrived in 1979. Its upright body and separate frame were designed for work on rough ground.",
      "The G-Class can lock three differentials. Locking them prevents all the drive from being lost through a spinning wheel on a slippery surface.",
      "The G in G-Class comes from a German word for off-road vehicle. The original name was Geländewagen, which describes what the vehicle was built to do.",
    ],

    // Toyota Land Cruiser
    // https://global.toyota/en/newsroom/toyota/40139890.html
    // https://global.toyota/en/newsroom/toyota/35323595.html
    // https://www.toyota.com.au/discover/news/toyota-celebrates-60-years-of-helping-build-australia
    "toyota-land-cruiser": [
      "The Land Cruiser began life as the Toyota BJ. Toyota adopted the Land Cruiser name in 1954, three years after the BJ first appeared.",
      "An early Toyota BJ climbed high on Mount Fuji. It reached the mountain's sixth station in 1951, showing what the vehicle could do off-road.",
      "The Land Cruiser helped build Australia's Snowy Mountains Scheme. Early examples carried people and equipment across rough ground on the huge construction project.",
    ],

    // Land Rover Defender
    // https://media.jlr.com/news/2016/01/celebrating-legend-last-current-land-rover-defenders-built-solihull
    // https://www.landroverusa.com/content/dam/lrdx/pdfs/us/1953_Land_Rover_Series_I.pdf
    "land-rover-defender": [
      "The classic Defender had aluminium body panels. Its separate steel chassis carried the loads, while lighter panels formed much of the body.",
      "Defender numbers originally described the distance between the axles. The 90 and 110 names roughly reflected their wheelbases in inches.",
      "The original Defender's family tree goes back to 1948. The first Land Rover was designed as a practical vehicle for farms and other rough-ground work.",
    ],

    // Toyota Prius
    // https://pressroom.toyota.com/worldwide-prius-sales-3-million/
    "toyota-prius": [
      "The Prius became the first mass-produced hybrid passenger car. Toyota launched it in Japan in 1997 with both a petrol engine and an electric motor.",
      "A Prius can save energy when it brakes. The electric motor works as a generator and sends some of that energy back to the battery.",
      "A Prius can pull away without running its petrol engine. Under light loads and with enough charge, the electric motor can move the car on its own.",
    ],

    // Porsche 911
    // https://newsroom.porsche.com/en/press-kits/911-s-t/60-years-of-the-Porsche-911.html
    "porsche-911": [
      "The Porsche 911 was first shown as the 901. Porsche changed the name after Peugeot objected to its use of a three-digit number with a zero in the middle.",
      "The 911 puts its engine behind the rear axle. The weight over the driven wheels helps the rear tyres grip when the car accelerates.",
      "Early 911s cooled their engines with air. The 996 generation switched to liquid cooling, a major change beneath the familiar shape.",
    ],

    // Volkswagen Type 2 (Bus)
    // https://www.autoweek.com/car-life/a1886151/last-volkswagen-bus-ever-joins-vw-factory-collection/
    "volkswagen-type-2": [
      "The Volkswagen Bus started with a sketch. Dutch importer Ben Pon drew a boxy van after seeing a factory transporter based on a Beetle.",
      "The early Bus put the driver right at the front. With the engine in the rear, the upright nose left more of the vehicle's length free for people and cargo.",
      "The Volkswagen Bus could become a tiny home. Camper conversions added features such as a fold-out bed and a roof that lifted for extra headroom.",
    ],

    // Citroën 2CV
    // https://www.media.stellantis.com/uk-en/citroen/press/historic-iconic-legendary-citroen-celebrates-75-years-of-the-2cv
    "citroen-2cv": [
      "The 2CV was designed for rough country roads. Its unusually soft suspension helped keep passengers and their loads steady over bumps.",
      "The 2CV could carry very tall items. Its fabric roof rolled back, opening much of the top of the car.",
      "The 2CV's name refers to a French tax rating. Its two fiscal horsepower had to do with how the car was taxed, rather than how much power the engine produced.",
    ],

    // Willys MB Jeep
    // https://www.jeep.com/history/1940s.html
    // https://www.nationalww2museum.org/home-front-numbers
    "willys-mb-jeep": [
      "Ford built its own version of the wartime Willys jeep. The Ford GPW and Willys MB used a standardised design so many parts could be exchanged.",
      "The Willys MB could fold its windscreen down. That made the open jeep lower for transport or for driving under obstacles.",
      "The Willys MB was light enough to travel by glider. Allied forces could bring the compact jeep in by air to carry people or equipment after landing.",
    ],
  },

  fruit: {
    // Fruit anatomy: https://nickrentlab.siu.edu/PlantAnatomyWeb/LecturesDLN/Lecture24_Fruits.html
    // Apple grafting: https://extension.umn.edu/garden-and-home/yard-and-garden/gardening-in-minnesota/growing-apples
    // Bramble fruits: https://pubs.nmsu.edu/_h/H325.pdf

    // Apple
    "fruit-apple": [
      "A seed from your favourite apple can grow a different kind of apple. Growers graft a twig from the variety they want onto another tree to keep the fruit the same.",
      "An apple turns brown when you slice it. Cutting breaks open cells, letting enzymes react with oxygen in the air.",
      "An apple can float in water. Tiny air spaces inside its flesh make the whole fruit less dense than water.",
    ],

    // Banana
    "fruit-banana": [
      "A banana plant is a giant herb. Its trunk-like stalk is made of tightly wrapped leaf bases rather than wood.",
      "A bunch of bananas is divided into hands. Each hand is a cluster of bananas, and each individual banana is called a finger.",
      "Bananas produce a ripening gas. Ethylene helps the peel turn yellow as starch inside the fruit turns into sugar.",
    ],

    // Blackberry
    "fruit-blackberry": [
      "A blackberry is made of many tiny fruits. Each bump is a drupelet with its own seed.",
      "A ripe blackberry keeps its centre when picked. The pale core stays inside the berry instead of remaining on the plant.",
      "Some blackberry stems take two seasons to bear fruit. They grow leaves in the first year and usually flower and fruit in the second.",
    ],

    // Blueberries
    "fruit-blueberries": [
      "Blueberries wear a thin coat of natural wax. It gives the fruit a dusty blue look and rubs off when you handle it.",
      "A blueberry has a tiny crown. The star-shaped rim at one end is left behind by the flower.",
      "Blueberries like acidic soil. In soil that is not acidic enough, their roots have trouble taking up nutrients such as iron.",
    ],

    // Cherries
    "fruit-cherries": [
      "A cherry is a stone fruit. Its hard pit protects the seed inside.",
      "Sweet and sour cherries are usually different species. Sweet cherries are often eaten fresh, while tart cherries are popular for pies.",
      "Rain can split ripe cherries. Water can enter through the skin, making the fruit swell and crack.",
    ],

    // Coconut
    "fruit-coconut": [
      "A coconut can travel by sea. Its fibrous husk helps it float, so the seed can wash ashore far from the parent palm.",
      "Coconut water and coconut milk come from different parts of the fruit. The water is already inside, while the milk is made by squeezing grated flesh.",
      "A coconut has three eyes. One is softer than the others and is where the seedling can emerge.",
    ],

    // Dragon Fruit
    "fruit-dragonfruit": [
      "Dragon fruit grows on a climbing cactus. Its long stems can scramble over trees or supports.",
      "Many dragon fruit flowers open at night. Their big pale flowers can attract night-flying pollinators such as moths.",
      "Dragon fruit can be white or red inside. The flesh colour depends on the variety, and both kinds can have tiny edible black seeds.",
    ],

    // Fig
    "fruit-fig": [
      "A fig hides its flowers inside. The soft pouch that becomes the fig holds many tiny flowers along its inner wall.",
      "Some figs depend on tiny wasps. A pollinating wasp crawls through a small opening and carries pollen to the flowers inside.",
      "A dried fig tastes sweeter by weight than a fresh one. Drying removes water, leaving the sugars more concentrated.",
    ],

    // Grapes
    "fruit-grapes": [
      "Grapes grow in bunches because their flowers do. Each grape begins as one flower in the cluster.",
      "Most seedless grapes still start to form seeds. In many varieties the seeds stop growing early, leaving only tiny soft traces.",
      "Grapes can wear a dusty coat. The pale coating is a natural wax that helps protect the skin.",
    ],

    // Kiwi
    "fruit-kiwi": [
      "Kiwifruit grew in China long before it got its English name. New Zealand growers later named it after their country's kiwi bird.",
      "Many kiwifruit vines have separate male and female plants. A female vine needs pollen from a male vine nearby to set a good crop.",
      "Fresh kiwi can stop gelatin from setting. An enzyme called actinidin breaks down the proteins that help gelatin form a firm gel.",
    ],

    // Lemon
    "fruit-lemon": [
      "A lemon can slow the browning of sliced apples. Its acidic juice slows the enzyme reaction that darkens the cut surface.",
      "A lemon stores scent in its peel. Bending the rind breaks tiny oil glands and releases the citrus smell.",
      "A lemon's sour taste comes mainly from citric acid. The acid is dissolved in the juice that fills its tiny pulp sacs.",
    ],

    // Lime
    "fruit-lime": [
      "Some limes turn yellow if left to ripen fully. Shops often sell them green because they are picked before that colour change.",
      "Persian limes usually have few or no seeds. They have three sets of chromosomes, which makes forming normal seeds difficult.",
      "Lime juice can brighten a dish even in small amounts. Its acidity makes the other flavours taste sharper and fresher.",
    ],

    // Mango
    "fruit-mango": [
      "A mango has a large, flat stone. The tough stone protects the seed and explains why people cut the flesh off in cheeks on either side.",
      "A green mango can already be ripe. Skin colour varies by variety, so softness and aroma can be better clues.",
      "Mangoes keep ripening after harvest. As they soften, starches turn into sugars and their aroma becomes stronger.",
    ],

    // Orange
    "fruit-orange": [
      "A navel orange has a tiny twin. Its little belly button is the visible part of a second, undeveloped fruit growing inside.",
      "An orange segment is full of little juice sacs. The thin membrane around the segment holds hundreds of them together.",
      "Orange zest gets its strong smell from oil glands. Grating the outer rind breaks the glands and releases the fragrant oil.",
    ],

    // Papaya
    "fruit-papaya": [
      "A papaya grows on a giant herb. Its upright stem looks like a tree trunk, but it does not have the same kind of wood as a tree.",
      "Green papaya contains a meat-tenderising enzyme. Papain breaks down proteins, including some of those that make meat tough.",
      "A ripe papaya has a hollow centre full of black seeds. The seeds sit together in the cavity, so they are easy to scoop out.",
    ],

    // Peach
    "fruit-peach": [
      "A nectarine is a kind of peach. A difference in a gene makes its skin smooth instead of fuzzy.",
      "A peach can be freestone or clingstone. The names tell you whether the flesh comes away easily from the pit or sticks to it.",
      "A peach starts on a branch that grew the year before. Growers prune peach trees to encourage fresh shoots for future crops.",
    ],

    // Pear
    "fruit-pear": [
      "Many European pears ripen best off the tree. Growers pick them mature but firm, then let them soften after harvest.",
      "A pear can feel gritty even when it is ripe. Tiny hard cells called stone cells give the flesh that texture.",
      "You can check many pears for ripeness at the neck. The flesh near the stem often yields to gentle pressure when the pear is ready to eat.",
    ],

    // Pineapple
    "fruit-pineapple": [
      "A pineapple is made from many fruits fused together. Each eye on the rind marks the position of one flower in the original cluster.",
      "A pineapple can grow from its leafy crown. The crown can put down roots and grow into a new plant.",
      "Fresh pineapple can keep gelatin from setting. Its bromelain enzymes break down gelatin proteins, while the heat used in canning disables the enzymes.",
    ],

    // Plum
    "fruit-plum": [
      "A prune is a dried plum. Varieties bred for drying have enough sugar to make a sweet, chewy fruit.",
      "Many plums have a cloudy coating on their skin. It is a natural wax called bloom that can rub off when you polish the fruit.",
      "Plums are relatives of peaches and cherries. All three are stone fruits with a hard pit surrounding the seed.",
    ],

    // Pomegranate
    "fruit-pomegranate": [
      "A pomegranate's crown used to be part of a flower. The pointed sepals stay attached as the fruit grows.",
      "Each juicy jewel in a pomegranate surrounds a seed. The seed has a fleshy outer layer that holds the juice.",
      "A pomegranate can split if it takes up water too quickly. After a dry spell, a sudden supply of water can make the inside swell faster than the rind can stretch.",
    ],

    // Raspberry
    "fruit-raspberry": [
      "A picked raspberry is hollow. Its soft cluster of drupelets pulls away from the core, which stays on the plant.",
      "A raspberry forms from one flower with many ovaries. Each fertilised ovary can grow into one of the berry's little bumps.",
      "Raspberries come in more than one colour. Different varieties can produce red, yellow, purple or black fruit.",
    ],

    // Strawberry
    "fruit-strawberry": [
      "The dots on a strawberry are tiny fruits. Each one is called an achene and contains one seed.",
      "The juicy part of a strawberry grows from the base of its flower. That base swells and carries the tiny fruits on its surface.",
      "A strawberry plant can make copies of itself. It sends out runners that put down roots and form new plants.",
    ],

    // Watermelon
    "fruit-watermelon": [
      "Watermelon flesh can be yellow as well as red. Different varieties make different pigments as the fruit ripens.",
      "A seedless watermelon can still have soft white seed coats. They are traces of seeds that did not develop hard mature centres.",
      "A watermelon rests on one side as it grows. The part touching the ground gets less light and forms a pale patch called a field spot.",
    ],
  },
};
