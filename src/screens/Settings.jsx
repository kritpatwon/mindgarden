import { S, editMe, go, logOut, say, t } from '../game/store.js';
import { Button, Face } from '../components/ui.jsx';

export default function Settings() {
  return (
    <div className="stack wide">
      <h1 className="title">{t('settings')}</h1>
      <section className="leaf-card stack">
        <div className="row"><Face who={S} /><h2 className="heading name">{S.me.name}</h2></div>
        {S.note && <p role="status" className="message good">{say(S.note)}</p>}
        <Button kind="main" icon="person" onClick={editMe}>{t('changeNameAvatar')}</Button>
      </section>
      <Button icon="globe" onClick={() => go('lang')}><span lang="th">ภาษา / Language</span></Button>
      <div className="stack close">
        <Button icon="leave" onClick={logOut}>{t('logOut')}</Button>
        <p className="small soft">{t('logOutNote')}</p>
      </div>
    </div>
  );
}
