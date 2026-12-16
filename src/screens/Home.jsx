import { GROUPS } from '../data/levels.js';
import { S, chooseGame, go, ready, setTab, t, thirsty } from '../game/store.js';
import { Art, Button, LanguageButton, Wallet } from '../components/ui.jsx';
import MusicButton from '../components/MusicButton.jsx';

function greeting() {
  const hour = new Date().getHours(), g = t(hour < 12 ? 'morning' : hour < 17 ? 'afternoon' : 'evening');
  if (!S.me) return g;
  const space = S.lang === 'th' && /^[A-Za-z]/.test(S.me.name) ? ' ' : ''; // คุณ Somchai, but คุณมาลี
  return t('hello', g, space + S.me.name);
}

export default function Home() {
  const dry = S.beds.filter(thirsty).length;
  const today = dry === 1 ? t('needOne') : dry ? t('needMany', dry) : t(S.beds.some(ready) ? 'readyCard' : S.beds.length ? 'calmCard' : 'emptyCard');
  return (
    <div className="stack wide">
      <header className="stack close">
        <div className="row spread top">
          <Art id="logo" size={64} label="Mindgarden" />
          <div className="tools"><MusicButton /><LanguageButton /></div>
        </div>
        <h1 className="display">{greeting()}</h1>
        <Wallet />
      </header>
      <section className="leaf-card stack">
        <div className="row"><Art id="f-marigold" size={72} /><h2 className="heading">{today}</h2></div>
        <Button kind="main" onClick={() => { setTab('garden'); go('house'); }}>{t(dry ? 'waterGarden' : 'seeGarden')}</Button>
      </section>
      <h2 className="heading pull">{t('choosePuzzle')}</h2>
      {GROUPS.map(([title, games]) => (
        <section key={title} className="stack">
          <h3 className="label green pull">{t(title)}</h3>
          {games.map((g) => (
            <button type="button" key={g} className="leaf-card game" onClick={() => chooseGame(g)}>
              <Art id={'a-' + g} size={64} />
              <span className="lines"><span className="label">{t(g)}</span><span className="small soft">{t('levelOf', S.lvl[g])}</span></span>
            </button>
          ))}
        </section>
      ))}
    </div>
  );
}
