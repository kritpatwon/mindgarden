import { S, act, go, t } from '../game/store.js';
import { Button, Icon } from '../components/ui.jsx';

const choose = act((lang) => { S.lang = lang; });

export default function Language() {
  return (
    <div className="stack wide">
      <h1 className="title" lang="th">ภาษา / Language</h1>
      <div className="stack">
        {[['th', 'ไทย'], ['en', 'English']].map(([lang, word]) => (
          <button type="button" key={lang} lang={lang} className="choice language" aria-pressed={S.lang === lang} onClick={() => choose(lang)}>
            <span className="heading">{word}</span>{S.lang === lang && <Icon id="check" />}
          </button>
        ))}
      </div>
      <Button kind="main" onClick={() => go(S.from)}>{t('done')}</Button>
    </div>
  );
}
