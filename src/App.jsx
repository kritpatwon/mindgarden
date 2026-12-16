import { useEffect, useRef } from 'react';
import art from './data/art.svg?raw';
import mahjong from './data/mahjong.svg?raw';
import { S, go, t, useStore } from './game/store.js';
import { Icon } from './components/ui.jsx';
import Login from './screens/Login.jsx';
import Home from './screens/Home.jsx';
import Levels from './screens/Levels.jsx';
import Play from './screens/Play.jsx';
import Win from './screens/Win.jsx';
import Shop from './screens/Shop.jsx';
import House from './screens/House.jsx';
import Settings from './screens/Settings.jsx';
import Players from './screens/Players.jsx';
import Language from './screens/Language.jsx';

const SCREENS = { login: Login, home: Home, levels: Levels, play: Play, win: Win, shop: Shop, house: House, settings: Settings, players: Players, lang: Language };
const NAV = [['home', 'navHome', 'puzzle'], ['shop', 'navShop', 'seed'], ['house', 'navHouse', 'house'], ['settings', 'settings', 'gear']];

export default function App() {
  useStore();
  const Screen = SCREENS[S.screen] || Home;
  const hasNav = NAV.some(([s]) => s === S.screen);

  useEffect(() => { document.documentElement.lang = S.lang; }, [S.lang]);
  // Tell screen readers about the new screen by moving to its heading.
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    const h1 = document.querySelector('h1');
    if (h1) { h1.tabIndex = -1; h1.focus({ preventScroll: true }); }
  }, [S.screen]);

  return (
    <div className="app">
      <Artwork />
      <main className="screen" key={S.screen}><Screen /></main>
      {hasNav && (
        <nav className="nav">
          {NAV.map(([s, word, icon]) => (
            <button type="button" key={s} onClick={() => go(s)} aria-current={S.screen === s ? 'page' : undefined}>
              <Icon id={icon} />
              <span>{t(word)}</span>
            </button>
          ))}
        </nav>
      )}
    </div>
  );
}

// Every picture in the app, once. Others point to it with <use href="#...">.
const drawn = { __html: art + mahjong };
let hidden;
function Artwork() {
  return (hidden ??= <div className="artwork" aria-hidden="true" dangerouslySetInnerHTML={drawn} />);
}
