// The playing area of each game. The looks of a tile come from its classes:
// good, bad, hinted, chosen… (see styles.css).
import { act, t } from '../game/store.js';
import { addNumber, choose, enterDigit, pickCell, place, tapNext, turnTile } from '../game/moves.js';
import { Art, Button, Icon } from '../components/ui.jsx';

const cls = (...names) => names.filter(Boolean).join(' ');
const isNumber = (x) => typeof x === 'number';
const name = (x) => (isNumber(x) ? String(x) : t(x));
const Face = ({ x, size = 76 }) => (isNumber(x) ? <span className="number">{x}</span> : <Art id={'f-' + x} size={size} />);

export function Sudoku({ P }) {
  const { n, br, bc } = P;
  return (
    <>
      <div className={'board sudoku n' + n} style={{ '--n': n }}>
        {P.val.map((x, i) => {
          const r = Math.floor(i / n), c = i % n;
          return (
            <button
              type="button" key={i} onClick={act(() => pickCell(P, i))}
              aria-label={t('aCell', r + 1, c + 1, x || t('aEmpty'))} aria-pressed={i === P.at}
              className={cls(x && x !== P.sol[i] ? 'bad' : P.given[i] && 'given', i === P.at && 'chosen', (c + 1) % bc === 0 && c < n - 1 && 'box-right', (r + 1) % br === 0 && r < n - 1 && 'box-bottom', c === n - 1 && 'last-col', r === n - 1 && 'last-row')}
            >{x || ''}</button>
          );
        })}
      </div>
      {!P.done && (
        <div className={'grid pad n' + n}>
          {Array.from({ length: n }, (_, i) => <button type="button" key={i} onClick={act(() => enterDigit(P, i + 1))}>{i + 1}</button>)}
        </div>
      )}
    </>
  );
}

export const Pairs = ({ P }) => (
  <div className={P.cols === 2 ? 'grid two' : 'grid three'}>
    {P.tiles.map((x, i) => {
      const up = x.open || x.found;
      return (
        <button
          type="button" key={i} onClick={act(() => turnTile(P, i))} aria-label={up ? t(x.f) : t('aHidden', i + 1)}
          className={cls('tile', x.found ? 'good' : P.miss && P.turned.includes(i) ? 'bad' : !up && 'hidden', P.mark.includes(i) && !x.found && 'hinted')}
        >
          <Art id={up ? 'f-' + x.f : 'f-back'} size={76} />
          {x.found && <Corner icon="check" />}
        </button>
      );
    })}
  </div>
);

const Corner = ({ icon }) => <span className={'corner ' + icon}><Icon id={icon} size={24} /></span>;

/** What comes next, number steps, finish the grid. */
export function Row({ P }) {
  return (
    <>
      <div className={cls('row-board', P.cols === 4 ? 'four' : 'three', P.row.length >= 16 && 'dense')}>
        {P.row.map((x, i) => {
          const now = P.gaps[0] === i, hole = P.gaps.includes(i);
          return (
            <div key={i} className={cls('slot', now ? 'now' : hole ? 'hole' : P.filled.includes(i) && 'good')}>
              {now ? <span className="number">?</span> : !hole && (isNumber(x) ? <Face x={x} /> : <Art id={'f-' + x} size={P.row.length >= 16 ? 60 : P.cols === 4 ? 64 : 76} label={t(x)} />)}
            </div>
          );
        })}
      </div>
      {!P.done && (
        <>
          <h2 className="heading">{t('yourChoice')}</h2>
          <div className="grid three">
            {P.options.map((x) => {
              const out = P.out.includes(x);
              return (
                <button type="button" key={x} className={cls('tile', out && 'bad')} disabled={out} aria-label={name(x)} onClick={act(() => choose(P, x))}>
                  <Face x={x} />{out && <Corner icon="again" />}
                </button>
              );
            })}
          </div>
        </>
      )}
    </>
  );
}

export function Order({ P }) {
  if (!P.show) return <Taps P={P} />;
  return (
    <>
      <ol className="grid three look">
        {P.seq.map((x, i) => <li key={x}><span className="heading" aria-hidden="true">{i + 1}</span><Art id={'f-' + x} size={76} label={t(x)} /></li>)}
      </ol>
      <Button kind="main" onClick={act(() => { P.show = false; window.scrollTo(0, 0); })}>{t('ready')}</Button>
    </>
  );
}

/** Tap flowers or numbers one after another. */
export const Taps = ({ P }) => (
  <div className="grid three">
    {P.items.map((x, i) => {
      const at = P.seq.indexOf(x), ok = at >= 0 && at < P.at;
      return (
        <button type="button" key={x} className={cls('tile', ok ? 'good' : P.wrong === i ? 'bad' : P.mark === i && 'hinted')} aria-label={name(x) + (ok ? ', ' + (at + 1) : '')} onClick={act(() => tapNext(P, i))}>
          <Face x={x} />{ok && <span className="order">{at + 1}</span>}
        </button>
      );
    })}
  </div>
);

export function Mirror({ P }) {
  const w = P.half * 2;
  return (
    <div className={'board mirror w' + w} style={{ '--n': w }}>
      {Array.from({ length: P.rows * w }, (_, k) => {
        const r = Math.floor(k / w), c = k % w, mine = c >= P.half, i = r * P.half + (mine ? c - P.half : c);
        const has = (mine ? P.put : P.left).includes(i);
        return (
          <button
            type="button" key={k} disabled={!mine} onClick={act(() => place(P, i))}
            aria-label={t('aCell', r + 1, c + 1, has ? t(P.f) : t('aEmpty'))}
            className={cls(!mine ? 'given' : P.wrong === i ? 'bad' : has ? 'good' : P.mark === i && 'hinted', c === P.half - 1 && 'fold', c === w - 1 && 'last-col', r === P.rows - 1 && 'last-row')}
          >{has && <svg viewBox="0 0 100 100" aria-hidden="true"><use href={'#f-' + P.f} /></svg>}</button>
        );
      })}
    </div>
  );
}

export function Sums({ P }) {
  const picked = P.sel.map((i) => P.nums[i]);
  return (
    <>
      <div className="grid three">
        {P.nums.map((x, i) => {
          const sel = P.sel.includes(i);
          return <button type="button" key={i} className={cls('tile number', sel && (P.kind === 'bad' ? 'bad' : 'good'))} aria-pressed={sel} onClick={act(() => addNumber(P, i))}>{x}</button>;
        })}
      </div>
      <p className="title sum">{picked.join(' + ')}{picked.length > 1 && ' = ' + picked.reduce((a, x) => a + x, 0)}</p>
    </>
  );
}
