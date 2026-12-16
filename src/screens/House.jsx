import { ITEMS, KINDS, MY_KINDS } from '../data/shop.js';
import { S, editMe, say, setKind, setTab, t, useItem } from '../game/store.js';
import { Button, Icon, Room, Wallet, person, shown } from '../components/ui.jsx';
import Garden from './Garden.jsx';

const TABS = [['house', 'house', 'houseTitle'], ['garden', 'navGarden', 'garden'], ['me', 'me', 'meTitle']];
const things = (kind) => Object.keys(ITEMS).filter((k) => ITEMS[k][3] === kind);
const BEHIND = [...['curtain', 'art', 'rug', 'cup', 'cupboard'].flatMap(things), 'lamp', 'table'];

export default function House() {
  return (
    <div className="stack">
      <div><h1 className="title">{t(TABS.find((x) => x[0] === S.tab)[2])}</h1><Wallet /></div>
      <div className="grid three">
        {TABS.map(([tab, word]) => <button type="button" key={tab} className="choice" aria-pressed={S.tab === tab} onClick={() => setTab(tab)}>{t(word)}</button>)}
      </div>
      {S.tab === 'garden' ? <Garden /> : <Decorate />}
    </div>
  );
}

function Decorate() {
  const me = S.tab === 'me', kinds = me ? MY_KINDS : KINDS, kind = me ? S.myKind : S.kind;
  const items = Object.keys(ITEMS).filter((k) => ITEMS[k][0] === S.tab && ITEMS[k][3] === kind);
  return (
    <>
      <div className="scene-holder">
        <div className="scene" role="img" aria-label={t(me ? 'meTitle' : 'houseTitle')}>
          {me ? <Room ids={['r-dress', ...person()]} box="41 62 260 228" /> : (
            <>
              <Room ids={['r-room', ...shown(BEHIND)]} box="0 0 342 300" />
              <Room ids={person()} box="-37.5 -59.9 417.1 365.9" />
              <Room ids={shown(['cat'])} box="0 0 342 300" />
            </>
          )}
        </div>
      </div>
      <div className="grid three">
        {kinds.map(([k, word]) => <button type="button" key={k} className="choice kind" aria-pressed={kind === k} onClick={() => setKind(k)}>{t(word)}</button>)}
      </div>
      <p role="status">{S.note ? say(S.note) : t('hIntro')}</p>
      <div className="grid two">
        {items.map((k) => {
          const [, price, box] = ITEMS[k], own = S.owned.includes(k), on = S.on.includes(k);
          return (
            <button type="button" key={k} className="item" aria-pressed={on} onClick={() => useItem(k)}>
              <Room ids={['d-' + k]} box={box} width="104" height="88" />
              <span className="label">{t(k)}</span>
              <span className="small green"><Icon id={on ? 'check' : own ? 'again' : 'coin'} size={24} />{on ? t('iOn') : own ? t('iOff') : t('coins', price)}</span>
            </button>
          );
        })}
      </div>
      {me && <Button onClick={editMe}>{t('changeMe')}</Button>}
    </>
  );
}
