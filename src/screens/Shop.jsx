import { BLOOMS, SEEDS } from '../data/shop.js';
import { S, buySeed, say, t } from '../game/store.js';
import { Art, Button, Wallet } from '../components/ui.jsx';

export default function Shop() {
  return (
    <div className="stack">
      <div><h1 className="title">{t('shop')}</h1><Wallet /></div>
      <p role="status" className="sticky-note">{S.note ? say(S.note) : t('sIntro')}</p>
      {BLOOMS.map((k) => {
        const [days, price, coins] = SEEDS[k];
        return (
          <section key={k} className="leaf-card seed">
            <div className="row">
              <Art id={'f-' + k} size={84} />
              <div>
                <h2 className="heading">{t(k)}</h2>
                <p className="small soft">{t('sDays', days)}</p>
                <p className="small soft">{t('sGives', coins)}</p>
              </div>
            </div>
            <Button icon="leaf" aria-label={t(k) + ', ' + t('sPrice', price)} onClick={() => buySeed(k)}>{t('sPrice', price)}</Button>
          </section>
        );
      })}
    </div>
  );
}
