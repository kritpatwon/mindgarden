import { logIn, newPlayer, others, t } from '../game/store.js';
import { Art, Button, Face, LanguageButton } from '../components/ui.jsx';
import MusicButton from '../components/MusicButton.jsx';

/** Shown after logging out: tap a name to carry on, or start as someone new. */
export default function Players() {
  return (
    <div className="stack wide">
      <div className="row spread top">
        <Art id="logo" size={64} label="Mindgarden" />
        <div className="tools"><MusicButton /><LanguageButton /></div>
      </div>
      <div>
        <h1 className="title">{t('whoPlays')}</h1>
        <p className="soft">{t('tapName')}</p>
      </div>
      <div className="stack">
        {others().map((p) => (
          <button type="button" key={p.id} className="leaf-card player" onClick={() => logIn(p.id)}>
            <Face who={p} />
            <span className="lines name"><span className="heading">{p.me.name}</span><span className="small soft">{t('leaves', p.leaves)}</span></span>
          </button>
        ))}
      </div>
      <Button icon="person" onClick={newPlayer}>{t('newPlayer')}</Button>
    </div>
  );
}
