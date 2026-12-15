import { S, go, t } from '../game/store.js';

/** A small line icon, 28 by 28. */
export const Icon = ({ id, size = 28 }) => (
  <svg className="icon" width={size} height={size} viewBox="0 0 28 28" aria-hidden="true"><use href={'#i-' + id} /></svg>
);

/** A square picture: flowers (f-…), games (a-…) and the logo. Give it a label if nothing beside it says what it is. */
export const Art = ({ id, size, label }) => (
  <svg className="icon" width={size} height={size} viewBox="0 0 100 100" role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}><use href={'#' + id} /></svg>
);

/** Part of the 342 by 300 room picture: people (r-…) and things (d-…), drawn in order. */
export const Room = ({ ids, box, ...rest }) => (
  <svg viewBox={box} aria-hidden="true" {...rest}>{ids.map((id) => <use key={id} href={'#' + id} width="342" height="300" />)}</svg>
);

export const Button = ({ kind = 'second', icon, children, ...rest }) => (
  <button type="button" className={'button ' + kind} {...rest}>{icon && <Icon id={icon} />}<span>{children}</span></button>
);

export const Pill = ({ icon, children, ...rest }) => (
  <button type="button" className="pill" {...rest}><Icon id={icon} /><span>{children}</span></button>
);

export const LanguageButton = () => <Pill icon="globe" lang="th" onClick={() => go('lang')}>ภาษา / Language</Pill>;

export const Wallet = () => (
  <div className="wallet">
    <span><Icon id="leaf" />{t('leaves', S.leaves)}</span>
    <span><Icon id="coin" />{t('coins', S.coins)}</span>
  </div>
);

const WORN = ['scarf', 'apron', 'glasses', 'hat', 'bloom', 'can']; // back to front
/** Which of these things a player is using, as picture names. */
export const shown = (list, who = S) => list.filter((k) => who.on.includes(k)).map((k) => 'd-' + k);
/** A player's avatar with everything they are wearing. */
export const person = (who = S) => ['r-' + who.me.avatar, ...shown(WORN, who)];
export const Face = ({ who }) => <span className="face"><Room ids={person(who)} box="117 72 108 108" /></span>;
