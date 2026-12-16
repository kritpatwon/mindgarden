// Each list has nine entries, one per level.
// Games on the home screen, by group
export const GROUPS = [['gMahjong', ['mjtable', 'mjpairs', 'mjhand']], ['gPatterns', ['next', 'steps', 'grid', 'mirror', 'order', 'sort']], ['gNumbers', ['sudoku', 'sums']], ['gMemory', ['pairs']]];
// Rounds in one puzzle
export const ROUNDS = { sudoku: 1, pairs: 1, next: 3, steps: 3, grid: 3, sums: 3, order: 3, sort: 2, mirror: 2, mjtable: 1, mjpairs: 1, mjhand: 3 };
// steps: how the six numbers move at each level
export const STEPS = ['up', 'up', 'up', 'down', 'up', 'double', 'turns', 'grow', 'add'];
// grid: [size, how it is laid out, gaps, choices]
export const GRID = [[3, 'row', 1, 3], [3, 'col', 1, 3], [3, 'mix', 1, 3], [3, 'mix', 2, 3], [4, 'mix', 1, 6], [4, 'mix', 2, 6], [4, 'mix', 3, 6], [4, 'mix', 4, 6], [4, 'mix', 6, 6]];
// mirror: [rows, columns on each side, flowers]
export const MIRROR = [[3, 2, 2], [3, 2, 3], [4, 2, 4], [4, 2, 5], [5, 2, 6], [4, 3, 6], [5, 3, 8], [6, 3, 10], [6, 3, 12]];
// order: [flowers to remember, flowers to choose from]
export const ORDER = [[2, 3], [3, 3], [3, 6], [4, 6], [4, 9], [5, 6], [5, 9], [6, 9], [7, 9]];
// sort: [how many numbers, largest number, start from the largest]
export const SORT = [[3, 9, 0], [6, 20, 0], [6, 50, 0], [6, 99, 1], [9, 50, 0], [9, 99, 0], [9, 99, 1], [9, 199, 0], [9, 999, 0]];
// sudoku: [size, box rows, box columns, empty squares]
export const SUDOKU = [[4, 2, 2, 5], [4, 2, 2, 7], [4, 2, 2, 9], [6, 2, 3, 12], [6, 2, 3, 17], [6, 2, 3, 21], [9, 3, 3, 30], [9, 3, 3, 40], [9, 3, 3, 48]];
// pairs: [different flowers, how many alike, columns]
export const PAIRS = [[2, 2, 2], [3, 2, 3], [4, 2, 2], [3, 3, 3], [5, 2, 2], [6, 2, 3], [4, 3, 3], [9, 2, 3], [6, 3, 3]];
// next: [repeating row, flowers shown, gap can be anywhere in the second half]
export const NEXT = [['AB', 8, 0], ['AAB', 8, 0], ['ABC', 8, 0], ['ABAC', 8, 0], ['AABC', 8, 1], ['ABCD', 12, 1], ['ABCB', 12, 1], ['AABBC', 12, 1], ['ABCACB', 12, 1]];
// mjtable: layers of tiles from the bottom up, each [left, top, columns, rows]. Left and top count in half tiles.
export const MJTABLE = [
  [[0, 0, 4, 2]], [[0, 0, 4, 3]], [[0, 0, 4, 3], [2, 1, 2, 2]], [[0, 0, 5, 3], [2, 2, 3, 1]], [[0, 0, 5, 4], [3, 2, 2, 2]],
  [[0, 0, 6, 4], [4, 2, 2, 2]], [[0, 0, 6, 4], [2, 2, 4, 2]], [[0, 0, 6, 5], [2, 3, 4, 2]], [[0, 0, 6, 5], [2, 2, 4, 3], [4, 4, 2, 1]]
];
// mjpairs: [different tiles, how many alike, columns, how much they look alike]
export const MJPAIRS = [[2, 2, 2, 'easy'], [3, 2, 3, 'easy'], [4, 2, 4, 'easy'], [6, 2, 4, 'easy'], [6, 2, 4, 'all'], [4, 3, 4, 'easy'], [8, 2, 4, 'all'], [8, 2, 4, 'suit'], [10, 2, 5, 'all']];
// mjhand: [tiles in the hand, tiles turned over, choices, columns]
export const MJHAND = [[3, 1, 3, 3], [5, 1, 3, 3], [6, 1, 3, 3], [6, 1, 6, 3], [8, 1, 6, 4], [8, 2, 6, 4], [9, 2, 6, 5], [9, 3, 6, 5], [11, 3, 6, 6]];
// sums: [how many numbers, largest number]
export const SUMS = [[2, 6], [2, 9], [2, 15], [3, 6], [3, 9], [3, 15], [4, 9], [4, 15], [4, 25]];
