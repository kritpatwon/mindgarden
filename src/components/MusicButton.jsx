import { useEffect, useState } from 'react';
import { t } from '../game/store.js';
import { musicOn, toggleMusic, watchMusic } from '../game/music.js';
import { Icon } from './ui.jsx';

/** Turns the lofi background music on and off. It sits beside the language button. */
export default function MusicButton() {
  const [on, setOn] = useState(musicOn());
  useEffect(() => watchMusic(() => setOn(musicOn())), []);
  return (
    <button type="button" className={'pill music' + (on ? ' on' : '')} aria-pressed={on} aria-label={t(on ? 'musicOff' : 'musicOn')} onClick={toggleMusic}>
      <Icon id="note" />
      <span className="word">{t('music')}</span>
      <span className="bars" aria-hidden="true"><i /><i /><i /></span>
    </button>
  );
}
