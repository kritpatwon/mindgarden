import { GRID, MIRROR, MJHAND, MJPAIRS, MJTABLE, NEXT, ORDER, PAIRS, SORT, STEPS, SUDOKU, SUMS } from '../data/levels.js';
import { S, act, go, openLevels, play, reward, t } from '../game/store.js';
import { Button, Icon, Pill } from '../components/ui.jsx';

const pick = act((n) => { S.pick = n; });

const ABOUT = {
  steps: (i) => t(STEPS[i] + 'Level'),
  grid: (i) => t(GRID[i][1] + 'Level', GRID[i][2]),
  mirror: (i) => t('mirrorLevel', MIRROR[i][2]),
  order: (i) => t('orderLevel', ORDER[i][0]),
  sort: (i) => t(SORT[i][2] ? 'sortDown' : 'sortUp', SORT[i][0]),
  sudoku: (i) => t('sudokuLevel', SUDOKU[i][0], SUDOKU[i][3]),
  pairs: (i) => t(PAIRS[i][1] === 3 ? 'triosLevel' : 'pairsLevel', PAIRS[i][0] * PAIRS[i][1]),
  next: (i) => t(NEXT[i][2] ? 'nextLevelAny' : 'nextLevel', NEXT[i][1]),
  mjtable: (i) => t(MJTABLE[i].length > 1 ? 'mjtableStack' : 'mjtableFlat', MJTABLE[i].reduce((a, x) => a + x[2] * x[3], 0)),
  mjpairs: (i) => t(MJPAIRS[i][1] === 3 ? 'mjpairsThree' : 'mjpairsTwo', MJPAIRS[i][0] * MJPAIRS[i][1]),
  mjhand: (i) => t('mjhandLevel', MJHAND[i][0], MJHAND[i][1]),
  sums: (i) => t('sumsLevel', SUMS[i][0], SUMS[i][1])
};

export default function Levels() {
  const g = S.game, open = openLevels(g);
  return (
    <div className="stack">
      <Pill icon="back" onClick={() => go('home')}>{t('back')}</Pill>
      <div>
        <h1 className="title">{t(g)}</h1>
        <p className="soft">{t(g + 'About')}</p>
      </div>
      <div className="grid three">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => {
          const locked = n > open, past = n < S.lvl[g], word = t(past ? 'lDone' : locked ? 'lLater' : 'lPlay');
          return (
            <button type="button" key={n} className="level" disabled={locked} aria-pressed={n === S.pick} aria-label={t('level', n) + ', ' + word} onClick={() => pick(n)}>
              <span className="title">{n}</span>
              <span className="small green"><Icon id={past ? 'check' : locked ? 'lock' : 'play'} size={20} />{word}</span>
            </button>
          );
        })}
      </div>
      <div>
        <h2 className="heading">{t('level', S.pick)}</h2>
        <p>{ABOUT[g](S.pick - 1)}</p>
        <p className="small soft">{t('gives', reward(S.pick))}</p>
      </div>
      <Button kind="main" onClick={() => play()}>{t('start')}</Button>
    </div>
  );
}
