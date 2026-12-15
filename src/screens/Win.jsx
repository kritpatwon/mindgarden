import { S, go, play, t } from '../game/store.js';
import { Art, Button } from '../components/ui.jsx';

export default function Win() {
  const last = S.pick >= 9;
  return (
    <div className="stack wide middle">
      <Art id={'f-' + S.winArt} size={176} />
      <div>
        <h1 className="display">{t('thatsIt')}</h1>
        <p>{t('winText', t(S.game), S.pick)}</p>
      </div>
      <div className="leaf-card chosen row">
        <Art id="f-leaf" size={64} />
        <span className="lines"><span className="title">+ {t('leaves', S.got)}</span><span className="small">{t('total', S.leaves)}</span></span>
      </div>
      <div className="stack">
        <Button kind="main" onClick={() => (last ? go('levels') : play(S.pick + 1))}>{last ? t('winLast') : t('winNext', S.pick + 1)}</Button>
        <Button onClick={() => go('shop')}>{t('toShop')}</Button>
        <Button kind="plain" onClick={() => go('home')}>{t('stop')}</Button>
      </div>
    </div>
  );
}
