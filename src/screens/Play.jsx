import { useEffect, useRef } from 'react';
import { ROUNDS } from '../data/levels.js';
import { S, act, finish, go, say, t } from '../game/store.js';
import { hint, nextRound } from '../game/moves.js';
import { Button, Icon, Pill } from '../components/ui.jsx';
import * as Boards from './boards.jsx';

const BOARD = { sudoku: Boards.Sudoku, pairs: Boards.Pairs, next: Boards.Row, steps: Boards.Row, grid: Boards.Row, order: Boards.Order, sort: Boards.Taps, mirror: Boards.Mirror, sums: Boards.Sums, mjtable: Boards.MjTable, mjpairs: Boards.MjPairs, mjhand: Boards.MjHand };

const title = (P) => ({
  sudoku: () => t('fillIn'),
  pairs: () => t(P.k === 3 ? 'trios' : 'pairs'),
  next: () => t([...P.gaps, ...P.filled][0] === P.row.length - 1 ? 'next' : 'nextGap'),
  steps: () => t('stepsTitle'),
  grid: () => t('gridTitle'),
  mirror: () => t('mirror'),
  order: () => t(P.show ? 'orderLook' : 'orderTap'),
  sort: () => t(P.down ? 'downTitle' : 'upTitle'),
  sums: () => t('make', P.goal),
  mjtable: () => t('mjtable'),
  mjpairs: () => t(P.k === 3 ? 'mjThree' : 'mjTwo'),
  mjhand: () => t(P.show ? 'mjLook' : 'mjhand')
})[P.game]();

const idle = (P) => ({
  sudoku: ['mSudoku'], pairs: [P.k === 3 ? 'mTrios' : 'mPairs'], next: ['mNext'], steps: ['mSteps'], grid: ['mGrid'],
  mirror: ['mMirror'], order: [P.show ? 'mOrderLook' : 'mOrderTap'], sort: [P.down ? 'mDown' : 'mUp'], sums: ['mSums', P.k],
  mjtable: ['mMjtable'], mjpairs: [P.k === 3 ? 'mTrios' : 'mPairs'], mjhand: [P.show ? 'mMjLook' : 'mMjhand']
})[P.game];

export default function Play() {
  const P = S.P, g = P.game, Board = BOARD[g], rounds = ROUNDS[g];
  const tall = (g === 'pairs' && P.tiles.length > 12) || (P.row?.length >= 12 && g !== 'mjhand') || (g === 'mjpairs' && P.tiles.length > 12) || P.rows >= 4;
  const looking = P.show === true;

  // On a small phone the button for the next puzzle may be below the screen.
  const end = useRef(null);
  useEffect(() => { if (P.done) end.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, [P.done, P.round]);

  // The biggest boards need the room of the title while they are being played.
  const noTitle = P.done ? '' : (g === 'pairs' || g.startsWith('mj')) && tall ? ' no-title' : P.n === 9 || (g === 'mjhand' && !P.show) ? ' no-title-short' : '';

  return (
    <div className={'play' + (tall ? ' tall' : '') + noTitle}>
      <div className="row spread">
        <Pill icon="back" onClick={() => go('levels')}>{t('back')}</Pill>
        {!P.done && !looking && <Pill icon="bulb" onClick={act(() => hint(P))}>{t('hint')}</Pill>}
      </div>
      <div className="play-title">
        <p className="small soft">{rounds > 1 ? t('round', P.level, P.round, rounds) : t('level', P.level)}</p>
        <h1 className="title">{title(P)}</h1>
      </div>
      <p role="status" className={'message ' + P.kind}>
        {P.kind && <Icon id={P.kind === 'good' ? 'check' : 'again'} />}
        <span>{say(P.msg || idle(P))}</span>
      </p>
      <Board P={P} />
      {P.done && (
        <div ref={end} className="stack end">
          {P.all
            ? <Button kind="main" onClick={finish}>{t('seeReward')}</Button>
            : <Button kind="main" onClick={act(() => { nextRound(P); window.scrollTo(0, 0); })}>{t('nextOne')}</Button>}
        </div>
      )}
    </div>
  );
}
