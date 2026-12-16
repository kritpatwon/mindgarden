// The eight flowers
export const BLOOMS = ['marigold', 'jasmine', 'pea', 'hibiscus', 'sunflower', 'plumeria', 'orchid', 'lotus'];
// seed: [days of watering, price in leaves, coins when fully grown]
export const SEEDS = { marigold: [2, 10, 20], jasmine: [3, 15, 35], pea: [3, 15, 35], hibiscus: [4, 20, 50], sunflower: [4, 20, 50], plumeria: [5, 25, 65], orchid: [6, 30, 80], lotus: [7, 35, 100] };
// Kinds of things in the house
export const KINDS = [['curtain', 'kCurtain'], ['art', 'kArt'], ['cup', 'kCup'], ['cupboard', 'kCupboard'], ['rug', 'kRug'], ['more', 'kMore']];
// Kinds of things to wear
export const MY_KINDS = [['hat', 'kHat'], ['eye', 'kEye'], ['neck', 'kNeck'], ['wear', 'kWear'], ['hand', 'kHand'], ['extra', 'kMore']];
// Everything that can be worn, in the order it is drawn, back to front
export const WORN = ['apron', 'cardigan', 'shawl', 'bag', 'scarf', 'beads', 'camera', 'glasses', 'glasses2', 'glasses3', 'hat', 'hat2', 'hat3', 'phones', 'bloom', 'can', 'bouquet', 'basket', 'cane', 'umbrella', 'tablet', 'watch', 'book'];
// item: [tab, price in coins, picture crop, kind]. One of each kind is used at a time, except 'more' and 'extra'.
export const ITEMS = {
  curtains: ['house', 20, '20 8 124 124', 'curtain'], curtains2: ['house', 25, '20 8 124 124', 'curtain'], curtains3: ['house', 30, '20 8 124 124', 'curtain'],
  picture: ['house', 30, '174 8 100 92', 'art'], picture2: ['house', 30, '174 8 100 92', 'art'], picture3: ['house', 40, '174 8 100 92', 'art'], picture4: ['house', 25, '174 8 100 92', 'art'],
  cups: ['house', 10, '36 112 74 44', 'cup'], cups2: ['house', 15, '36 112 74 44', 'cup'], cups3: ['house', 20, '36 112 74 44', 'cup'],
  cupboard: ['house', 45, '14 136 118 84', 'cupboard'], cupboard2: ['house', 55, '14 136 118 84', 'cupboard'], cupboard3: ['house', 65, '14 136 118 84', 'cupboard'],
  rug: ['house', 25, '52 222 238 98', 'rug'], rug2: ['house', 30, '52 222 238 98', 'rug'], rug3: ['house', 35, '52 222 238 98', 'rug'],
  lamp: ['house', 35, '262 76 110 148', 'more'], table: ['house', 45, '214 136 98 84', 'more'], cat: ['house', 60, '246 212 92 84', 'more'],
  hat: ['me', 20, '112 68 118 92', 'hat'], hat2: ['me', 25, '126 70 90 70', 'hat'], hat3: ['me', 35, '112 68 118 92', 'hat'], phones: ['me', 45, '124 80 94 76', 'hat'],
  glasses: ['me', 15, '140 112 62 46', 'eye'], glasses2: ['me', 20, '140 112 62 46', 'eye'], glasses3: ['me', 30, '140 112 62 46', 'eye'],
  scarf: ['me', 25, '126 152 90 70', 'neck'], beads: ['me', 20, '140 156 62 44', 'neck'], camera: ['me', 50, '136 158 70 70', 'neck'],
  apron: ['me', 30, '116 160 110 90', 'wear'], cardigan: ['me', 40, '116 156 110 94', 'wear'], shawl: ['me', 45, '112 152 118 88', 'wear'],
  can: ['me', 40, '196 194 80 62', 'hand'], bouquet: ['me', 25, '182 158 68 80', 'hand'], basket: ['me', 35, '180 188 72 66', 'hand'], cane: ['me', 20, '176 206 80 82', 'hand'], umbrella: ['me', 30, '176 200 80 88', 'hand'], tablet: ['me', 60, '182 190 68 64', 'hand'],
  bloom: ['me', 15, '174 78 52 44', 'extra'], watch: ['me', 45, '106 198 42 34', 'extra'], book: ['me', 15, '90 194 60 56', 'extra'], bag: ['me', 35, '112 156 100 100', 'extra']
};
