// Edit the facts, color, and artwork for each organ below.
const TILE_COLORS = {
  heart: '#B5D957',
  brain: '#88DFF2',
  lung: '#5E1742',
  liver: '#28A779',
  kidney: '#FFCE00',
  stomach: '#367DCE',
  pancreas: '#063D20',
  spleen: '#843AC7',
  skin: '#192C50',
  largeIntestine: '#FFF5E5',
  bladder: '#C92600',
};

const TRIPLES_ORGAN_FAMILIES = [
  {
    id: 'group-1',
    organ: 'Heart',
    facts: [
      'Closing valves make the familiar lub-dub sound.',
      'The left ventricle pumps blood to most of your body.',
      'The right ventricle sends blood to your lungs.',
    ],
    tileColor: TILE_COLORS.heart,
    art: {
      image: 'heart.png',
    },
  },
  {
    id: 'group-2',
    organ: 'Brain',
    facts: [
      'The cerebellum helps coordinate movements like playing piano.',
      'A thick bundle of nerve fibers connects the two hemispheres.',
      'The brainstem helps control automatic breathing.',
    ],
    tileColor: TILE_COLORS.brain,
    art: {
      image: 'brain.png',
    },
  },
  {
    id: 'group-3',
    organ: 'Lung',
    facts: [
      'Your right lung has three lobes. Your left has two.',
      'Oxygen enters your blood through tiny air sacs called alveoli.',
      'Your diaphragm flattens when you breathe in.',
    ],
    tileColor: TILE_COLORS.lung,
    art: {
      image: 'lungs.png',
    },
  },
  {
    id: 'group-4',
    organ: 'Liver',
    facts: [
      'The liver makes bile to help digest fats.',
      'The gallbladder stores bile made by the liver.',
      'The liver receives blood from both an artery and a vein.',
    ],
    tileColor: TILE_COLORS.liver,
    art: {
      image: 'liver.png',
    },
  },
  {
    id: 'group-5',
    organ: 'Kidney',
    facts: [
      'Each kidney contains about a million tiny filters called nephrons.',
      'Your kidneys make urine by removing waste and extra water.',
      'Each kidney is roughly the size of a fist.',
    ],
    tileColor: TILE_COLORS.kidney,
    art: {
      image: 'kidneys.png',
    },
  },
  {
    id: 'group-6',
    organ: 'Stomach',
    facts: [
      'Folds in your stomach lining flatten as it fills.',
      'A layer of mucus helps protect your stomach from its own acid.',
      'Stomach acid activates pepsin, which helps break down proteins.',
    ],
    tileColor: TILE_COLORS.stomach,
    art: {
      image: 'stomach.png',
    },
  },
  {
    id: 'group-7',
    organ: 'Pancreas',
    facts: [
      'The pancreas sits mostly behind the stomach.',
      'The pancreas makes insulin to help lower blood sugar.',
      'Pancreatic enzymes help digest fats, proteins, and starches.',
    ],
    tileColor: TILE_COLORS.pancreas,
    art: {
      image: 'pancreas.png',
    },
  },
  {
    id: 'group-8',
    organ: 'Spleen',
    facts: [
      'The spleen filters worn-out red blood cells from the blood.',
      'The spleen sits high on the left side of your abdomen.',
      'One part of the spleen is called white pulp and helps fight infection.',
    ],
    tileColor: TILE_COLORS.spleen,
    art: {
      image: 'spleen.png',
    },
  },
  {
    id: 'group-9',
    organ: 'Skin',
    facts: [
      'Skin is the largest organ in your body.',
      'Sweat cools you as it evaporates from your skin.',
      'Melanin helps protect your skin from ultraviolet radiation.',
    ],
    tileColor: TILE_COLORS.skin,
    // tileColor: '#A68160',
    art: {
      image: 'skin.png',
    },
  },
  {
    id: 'group-10',
    organ: 'Bladder',
    facts: [
      'Your bladder expands as it fills with urine.',
      'Two muscular tubes called ureters carry urine to your bladder.',
      'When you pee, the bladder muscle squeezes to push urine out.',
    ],
    tileColor: TILE_COLORS.bladder,
    art: {
      image: 'bladder.png',
    },
  },
  {
    id: 'group-11',
    organ: 'Large\nintestine',
    facts: [
      'The large intestine absorbs water as waste becomes stool.',
      'The appendix is part of the large intestine.',
      'Bacteria in the large intestine help make vitamin K.',
    ],
    tileColor: TILE_COLORS.largeIntestine,
    art: {
      image: 'intestines.png',
    },
  },
];
