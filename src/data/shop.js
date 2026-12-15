// The eight flowers
export const BLOOMS = ['marigold', 'jasmine', 'pea', 'hibiscus', 'sunflower', 'plumeria', 'orchid', 'lotus'];
// seed: [days of watering, price in leaves, coins when fully grown]
export const SEEDS = { marigold: [2, 10, 20], jasmine: [3, 15, 35], pea: [3, 15, 35], hibiscus: [4, 20, 50], sunflower: [4, 20, 50], plumeria: [5, 25, 65], orchid: [6, 30, 80], lotus: [7, 35, 100] };
// Tabs in the house
export const KINDS = [['curtain', 'kCurtain'], ['art', 'kArt'], ['cup', 'kCup'], ['cupboard', 'kCupboard'], ['rug', 'kRug'], ['more', 'kMore']];
// item: [tab, price in coins, picture crop, kind]. One of each kind is shown at a time, except 'more'.
export const ITEMS = {
  curtains: ['house', 20, '16 20 120 102', 'curtain'], curtains2: ['house', 25, '16 20 120 102', 'curtain'], curtains3: ['house', 30, '16 20 120 102', 'curtain'],
  picture: ['house', 30, '190 22 100 85', 'art'], picture2: ['house', 30, '190 22 100 85', 'art'], picture3: ['house', 40, '190 22 100 85', 'art'], picture4: ['house', 25, '190 22 100 85', 'art'],
  cups: ['house', 10, '212 108 72 50', 'cup'], cups2: ['house', 15, '212 108 72 50', 'cup'], cups3: ['house', 20, '212 108 72 50', 'cup'],
  cupboard: ['house', 45, '4 154 118 104', 'cupboard'], cupboard2: ['house', 55, '4 154 118 104', 'cupboard'], cupboard3: ['house', 65, '4 154 118 104', 'cupboard'],
  rug: ['house', 25, '76 206 190 130', 'rug'], rug2: ['house', 30, '76 206 190 130', 'rug'],
  lamp: ['house', 35, '246 92 116 158', 'more'], table: ['house', 45, '224 170 112 95', 'more'], cat: ['house', 60, '190 206 112 95', 'more'],
  hat: ['me', 20, '116 72 110 93'], glasses: ['me', 15, '136 106 70 59'], bloom: ['me', 15, '174 78 52 44'],
  scarf: ['me', 25, '126 146 90 76'], apron: ['me', 30, '116 160 110 93'], can: ['me', 40, '196 186 80 68']
};
