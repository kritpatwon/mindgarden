import { SEEDS } from '../data/shop.js';
import { PREVIEW, S, full, go, ready, say, skipDay, t, tapBed, thirsty, waterAll } from '../game/store.js';
import { Art, Button, Icon, Room, person } from '../components/ui.jsx';

export default function Garden() {
  const beds = S.beds, dry = beds.some(thirsty);
  const rows = Math.max(3, Math.floor(beds.length / 3) + 1);
  return (
    <>
      <p role="status">{S.note ? say(S.note) : t(dry ? 'gNeed' : beds.some(ready) ? 'gReady' : beds.length ? 'gCalm' : 'gEmpty')}</p>
      {dry && <Button kind="main" icon="drop" onClick={waterAll}>{t('waterAll')}</Button>}
      {beds.length > 0 && !dry && <WhatNext />}
      <div className="garden">
        <div className="garden-top">
          <Ground id="y-top" box="0 0 338 150" />
          <Room className="gardener" ids={person()} box="112 72 168 220" width="104" height="136" />
        </div>
        {Array.from({ length: rows }, (_, r) => (
          <div className="garden-row" key={r}>
            <Ground id={'y-' + (r % 2 + 1)} box="0 0 338 160" />
            {[0, 1, 2].map((c) => <Spot key={c} i={r * 3 + c} />)}
          </div>
        ))}
      </div>
      <Button icon="seed" onClick={() => go('shop')}>{t('toShop')}</Button>
      {PREVIEW && <Button kind="dashed" onClick={skipDay}>{t('tomorrow')}</Button>}
    </>
  );
}

const Ground = ({ id, box }) => <svg className="ground" viewBox={box} preserveAspectRatio="none" aria-hidden="true"><use href={'#' + id} /></svg>;
const Plant = ({ id }) => <svg className="plant" viewBox="0 0 110 108" aria-hidden="true"><use href={'#' + id} /></svg>;

function Spot({ i }) {
  const b = S.beds[i];
  if (!b && i > S.beds.length) return <div />;
  if (!b) return <Bed tap={() => go('shop')} aria={t('bPlant')} stem="g-0" word={t('bPlant')} icon="seed" />;

  const [days, , coins] = SEEDS[b.k], grown = full(b), dry = thirsty(b);
  const word = b.got ? '' : grown ? t('bCollect', coins) : dry ? t('bWater') : t('bShort', b.w, days);
  return (
    <Bed
      tap={() => tapBed(b)}
      aria={t(b.k) + ', ' + (b.got ? t('bFull') : grown || dry ? word : t('bDays', b.w, days))}
      stem={grown ? 'g-4' : b.w === 0 ? 'g-1' : b.w / days < 0.5 ? 'g-2' : 'g-3-' + b.k}
      bloom={grown && b.k} wet={!grown && !dry} ready={grown}
      word={word} icon={grown ? 'coin' : dry ? 'drop' : 'check'}
    />
  );
}

const Bed = ({ tap, aria, stem, bloom, wet, ready: isReady, word, icon }) => (
  <div className="spot">
    <button type="button" onClick={tap} aria-label={aria}>
      <span className="pot">
        <Plant id={stem} />
        {bloom && <svg className="bloom" viewBox="0 0 100 100" aria-hidden="true"><use href={'#f-' + bloom} /></svg>}
        {wet && <Plant id="g-wet" />}
      </span>
      <span className="tag-place">{word && <span className={'tag' + (isReady ? ' ready' : '')}><Icon id={icon} size={20} />{word}</span>}</span>
    </button>
  </div>
);

function WhatNext() {
  const left = (b) => SEEDS[b.k][0] - b.w;
  const growing = S.beds.filter((b) => !full(b)).sort((a, b) => left(a) - left(b));
  const lines = [
    ...S.beds.filter(ready).map((b) => [b.k, t('nReady', t(b.k), SEEDS[b.k][2])]),
    ...growing.map((b) => [b.k, left(b) === 1 ? t('nTomorrow', t(b.k)) : t('nDays', t(b.k), left(b))])
  ].slice(0, 3);
  return (
    <section className="leaf-card chosen next-card">
      <h2 className="label green row snug"><Icon id="bulb" /><span>{t('nTitle')}</span></h2>
      {lines.map(([k, text], i) => <div key={i} className="row tight"><Art id={'f-' + k} size={56} /><span className="small">{text}</span></div>)}
      <p className="small">{t(growing.length ? 'nKeep' : 'nPlant')}</p>
      <Button onClick={() => go('home')}>{t('nPlay')}</Button>
    </section>
  );
}
