import { S, act, leaveLogin, others, saveMe, t } from '../game/store.js';
import { Art, Icon, LanguageButton, Pill, Room } from '../components/ui.jsx';
import MusicButton from '../components/MusicButton.jsx';

const set = act((key, value) => { S.form[key] = value; S.missing = ''; });
// Thai digits count as digits too.
const digits = (x) => x.replace(/[๐-๙]/g, (d) => d.charCodeAt(0) - 0x0e50).replace(/[^0-9]/g, '').slice(0, 3);

export default function Login() {
  const f = S.form, missing = S.missing;
  return (
    <form className="login" noValidate onSubmit={(e) => { e.preventDefault(); saveMe(); }}>
      <div className="row spread top">
        {(S.me || others().length) ? <Pill icon="back" onClick={leaveLogin}>{t('back')}</Pill> : null}
        <div className="tools">
          <MusicButton />
          {!(S.me || others().length) && <LanguageButton />}
        </div>
      </div>
      <div className="row tight">
        <Art id="logo" size={80} />
        <div>
          <h1 className="title green">{S.me ? t('yourDetails') : 'Mindgarden'}</h1>
          <p className="small soft">{t(S.me ? 'detailsIntro' : 'loginIntro')}</p>
        </div>
      </div>
      <div className="name-age">
        <label className="field"><span>{t('name')}</span>
          <input type="text" autoComplete="given-name" maxLength={24} enterKeyHint="next" value={f.name} onChange={(e) => set('name', e.target.value)} aria-invalid={missing === 'lName'} />
        </label>
        <label className="field"><span>{t('age')}</span>
          <input type="text" inputMode="numeric" maxLength={3} enterKeyHint="done" value={f.age} onChange={(e) => set('age', digits(e.target.value))} aria-invalid={missing === 'lAge'} />
        </label>
      </div>
      <div role="group" aria-label={t('gender')} className="field">
        <span>{t('gender')}</span>
        <div className="grid three">
          {['female', 'male', 'other'].map((k) => (
            <button type="button" key={k} className="choice" aria-pressed={f.gender === k} onClick={() => set('gender', k)}>
              {f.gender === k && <Icon id="check" size={20} />}{t(k)}
            </button>
          ))}
        </div>
      </div>
      <div role="group" aria-label={t('avatar')} className="field">
        <span>{t('avatar')}</span>
        <div className="grid two">
          {['female', 'male'].map((k) => (
            <button type="button" key={k} className="avatar" aria-pressed={f.avatar === k} onClick={() => set('avatar', k)}>
              <Room ids={['r-' + k]} box="111 74 120 108" width="146" height="132" />
              <span>{f.avatar === k && <Icon id="check" size={20} />}{t(k)}</span>
            </button>
          ))}
        </div>
      </div>
      {missing && <p role="alert" className="message bad"><Icon id="again" /><span>{t(missing)}</span></p>}
      <button type="submit" className="button main">{t(S.me ? 'saveMe' : 'logIn')}</button>
    </form>
  );
}
