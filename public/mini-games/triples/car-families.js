const TRIPLES_CAR_FAMILIES = [
  {
    id: "bugatti",
    maker: "Bugatti",
    model: "Veyron 16.4",
    years: "2005–2015",
    actor: "bugatti.svg",
    tileColor: TILE_COLORS.cyan,
    feature: "W16 engine",
    // https://newsroom.bugatti.com/en/press-releases/407-kmh-a-milestone-in-automotive-history
    // https://newsroom.bugatti.com/en/press-releases/15-years-of-the-bugatti-veyron-164-six-personal-favorites
    facts: [
      "With a 16-cylinder engine rated at 1,001 metric horsepower, the Veyron was the first series-production car to pass <span class='important'>400 km/h</span>.",
    ],
  },
  {
    id: "aston-martin-db7",
    maker: "Aston Martin",
    model: "DB5",
    years: "1963–1965",
    actor: "db7.svg",
    tileColor: TILE_COLORS.violet,
    feature: "Bond gadgets",
    // https://www.astonmartin.com/en-us/models/past-models/db5-db5-convertible
    facts: [
      "The Aston Martin DB5 became famous as James Bond’s gadget-packed car in the 1964 film <span class='important'>Goldfinger</span>.",
    ],
  },
  {
    id: "ferrari",
    maker: "Ferrari",
    model: "F40",
    years: "1987–1992",
    actor: "ferrari.svg",
    tileColor: TILE_COLORS.deepTeal,
    feature: "201 mph",
    // https://www.ferrari.com/content/dam/ferrari-fcom/old/pdf/pr_90_years_eng_fin.pdf#page=2
    // https://www.moma.org/documents/moma_catalogue_411_300063104.pdf#page=26
    facts: [
      "The F40 celebrated Ferrari’s 40th anniversary and had a top speed of <span class='important'>201 mph (324 km/h)</span>.",
    ],
  },
  {
    id: "fiat-500",
    maker: "Fiat",
    model: "500",
    years: "1957–1975",
    actor: "fiat.svg",
    tileColor: TILE_COLORS.plum,
    feature: "Folding fabric roof",
    // https://www.media.stellantis.com/uk-en/fiat/press/preview-the-new-fiat-500
    facts: [
      "The original Fiat 500 was under 3 metres long, with a tiny rear engine and a <span class='important'>fabric roof</span> that folded back.",
    ],
  },
  {
    id: "lamborghini",
    maker: "Lamborghini",
    model: "Countach",
    years: "1974–1990",
    actor: "lambo.svg",
    tileColor: TILE_COLORS.orange,
    feature: "Scissor doors",
    // https://www.lamborghini.com/de-en/nachrichten/myth-lamborghinis-scissor-doors
    facts: [
      "The Lamborghini Countach is famous for its <span class='important'>scissor doors</span>, which swing upward instead of out.",
    ],
  },
  {
    id: "mini",
    maker: "Mini",
    model: "Cooper",
    years: "1961–1971",
    actor: "mini2.svg",
    tileColor: TILE_COLORS.pink,
    feature: "Sideways engine",
    // https://www.mini.com/en_MS/home/heritage/1959-the-mini-was-born.html
    // https://www.mini.com/en_MS/home/heritage/running-monte-carlo.html
    facts: [
      "The Mini’s <span class='important'>sideways engine</span> left room for four people. The Mini Cooper S went on to win the Monte Carlo Rally.",
    ],
  },
  {
    id: "ford-model-t",
    maker: "Ford",
    model: "Model T",
    years: "1908–1927",
    actor: "modelt.svg",
    tileColor: TILE_COLORS.gold,
    feature: "Moving assembly line",
    // https://corporate.ford.com/articles/history/moving-assembly-line/
    facts: [
      "Ford’s <span class='important'>moving assembly line</span> made the Model T quicker to build and more affordable for families.",
    ],
  },
  {
    id: "ford-mustang",
    maker: "Ford",
    model: "Mustang",
    years: "1964–1966",
    actor: "mustang.svg",
    tileColor: TILE_COLORS.navy,
    feature: "Pony car",
    // https://corporate.ford.com/corporate/corporate/articles/history/mustang/
    facts: [
      "The Mustang helped define the <span class='important'>pony car</span>. Ford built its millionth Mustang less than two years after the launch.",
    ],
  },
  {
    id: "mercedes-sls",
    maker: "Mercedes-Benz",
    model: "300 SL Gullwing",
    years: "1954–1957",
    actor: "sls.svg",
    tileColor: TILE_COLORS.red,
    feature: "Gullwing doors",
    // https://group.mercedes-benz.com/company/tradition/company-history/140-years-vehicle-icons.html
    facts: [
      "The 300 SL’s doors open like wings. It was the first production car with <span class='important'>direct injection</span> in a four-stroke petrol engine.",
    ],
  },
  {
    id: "volkswagen-beetle",
    maker: "Volkswagen",
    model: "Beetle",
    years: "1938–2003",
    actor: "vwbeetle.svg",
    tileColor: TILE_COLORS.blue,
    feature: "Air-cooled rear engine",
    // https://www.volkswagen-newsroom.com/en/beetle-kaefer-16001600i-19702003-19603
    facts: [
      "Volkswagen built over 21 million classic Beetles. Their <span class='important'>air-cooled engines</span> sat in the back.",
    ],
  },
  {
    id: "tesla-model-s",
    maker: "Tesla",
    model: "Model S",
    years: "2012–present",
    actor: "teslas2.svg",
    tileColor: TILE_COLORS.white,
    feature: "Electric revolution",
    // https://www.tesla.com/ownersmanual/models/en_us/GUID-A5A60CB3-7659-4B08-B2FD-AFD12C2D6EE1.html
    facts: [
      "Introduced in 2012, the Model S helped demonstrate that <span class='important'>electric cars</span> could be luxurious, fast and practical.",
    ],
  },
  {
    id: "mercedes-g-class",
    maker: "Mercedes-Benz",
    model: "G-Wagon",
    years: "1979–present",
    actor: "gwagon.svg",
    tileColor: TILE_COLORS.brown,
    feature: "Boxy 4×4",
    // https://media.mercedes-benz.com/en/article/2dfc8832-6f0c-42ff-8303-c91ccf0b46cd
    facts: [
      "The Mercedes-Benz G-Class debuted as an off-roader in 1979 and has kept its recognisable <span class='important'>boxy shape</span>.",
    ],
  },
  {
    id: "toyota-land-cruiser",
    maker: "Toyota",
    model: "Land Cruiser",
    years: "1951–present",
    actor: "landcruiser.svg",
    tileColor: TILE_COLORS.olive,
    feature: "Off-road legend",
    // https://global.toyota/en/newsroom/toyota/40139890.html
    facts: [
      "Its rugged construction and <span class='important'>four-wheel drive</span> allow it to cross deserts, muddy roads and rocky terrain.",
    ],
  },
  {
    id: "land-rover-defender",
    maker: "Land Rover",
    model: "Defender",
    years: "1983–2016",
    actor: "defender.svg",
    tileColor: TILE_COLORS.darkBrown,
    feature: "Aluminium panels",
    // https://media.jlr.com/news/2016/01/celebrating-legend-last-current-land-rover-defenders-built-solihull
    // https://www.landroverusa.com/content/dam/lrdx/pdfs/us/1953_Land_Rover_Series_I.pdf
    facts: [
      "The Defender traces its roots to the 1948 Land Rover, which used <span class='important'>aluminium body panels</span> because steel was scarce after World War II.",
    ],
  },
  {
    id: "toyota-prius",
    maker: "Toyota",
    model: "Prius",
    years: "1997–present",
    actor: "prius.svg",
    tileColor: TILE_COLORS.mint,
    feature: "Hybrid power",
    // https://pressroom.toyota.com/worldwide-prius-sales-3-million/
    facts: [
      "The Toyota Prius was the world’s first mass-produced <span class='important'>hybrid passenger car</span>, combining a petrol engine with an electric motor.",
    ],
  },
  {
    id: "porsche-911",
    maker: "Porsche",
    model: "911",
    years: "1964–present",
    actor: "porsche911.svg",
    tileColor: TILE_COLORS.cyan,
    feature: "Rear flat-six",
    // https://newsroom.porsche.com/en/press-kits/911-s-t/60-years-of-the-Porsche-911.html
    facts: [
      "The Porsche 911 has kept its <span class='important'>engine at the rear</span> and its distinctive sloping roofline across generations.",
    ],
  },
  {
    id: "volkswagen-type-2",
    maker: "Volkswagen",
    model: "Type 2 (Bus)",
    years: "1950–2013",
    actor: "vwbus.svg",
    tileColor: TILE_COLORS.coral,
    feature: "Camper van",
    // https://www.autoweek.com/car-life/a1886151/last-volkswagen-bus-ever-joins-vw-factory-collection/
    facts: [
      "The Volkswagen Type 2 became famous as a <span class='important'>camper van</span> in the 1960s. The last classic buses were built in Brazil in 2013.",
    ],
  },
  {
    id: "citroen-2cv",
    maker: "Citroën",
    model: "2CV",
    years: "1948–1990",
    actor: "citroen.svg",
    tileColor: TILE_COLORS.plum,
    feature: "Four-wheel independence",
    // https://www.media.stellantis.com/uk-en/citroen/press/historic-iconic-legendary-citroen-celebrates-75-years-of-the-2cv
    facts: [
      "Its <span class='important'>independent suspension</span> allowed each wheel to move separately, making rough country roads more comfortable.",
    ],
  },
  {
    id: "willys-mb-jeep",
    maker: "Willys",
    model: "MB Jeep",
    years: "1941–1945",
    actor: "jeep.svg",
    tileColor: TILE_COLORS.lime,
    feature: "Wartime 4×4",
    // https://www.jeep.com/history/1940s.html
    // https://www.nationalww2museum.org/home-front-numbers
    facts: [
      "The Willys MB was a light, tough World War II jeep. Willys and Ford together built more than <span class='important'>600,000 wartime jeeps</span>.",
    ],
  },
];
