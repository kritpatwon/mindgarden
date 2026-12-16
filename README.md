# Mindgarden

A puzzle and garden app for older people, made for the phone's browser. Thai and English.
Twelve puzzles with nine levels give leaves; leaves buy seeds; watered flowers give coins; coins furnish the house.

## Run it

    npm install
    npm run dev                  # on this computer: http://localhost:5173
    npm run dev -- --host        # also on a phone on the same Wi-Fi (open the "Network" address)
    npm test                     # checks that every level of every puzzle can be finished
    npm run build                # makes dist/, ready for any static web host

Put `dist/` on a host with https. Then "Add to Home Screen" installs it, and it works without internet after the first visit.

Add `?preview` to the address to open all levels and get a "skip to tomorrow" button in the garden.

## Where things are

| Change | File |
| --- | --- |
| Any wording, English or Thai | `src/data/words.js` |
| How hard each level is | `src/data/levels.js` |
| Seeds, house items and prices | `src/data/shop.js` |
| Pictures | `src/data/art.svg` |
| Colours, sizes | `src/styles.css` |
| What a new player starts with | `fresh()` in `src/game/store.js` |
| Puzzle making / taps and hints | `src/game/puzzles.js`, `src/game/moves.js` |
| The lofi background music | `src/game/music.js` and `src/game/tune.js` |
| Screens | `src/screens/` |

## Good to know

- Several people can share one phone. "Log out" in Settings keeps that player's garden and shows everyone who has played; tapping a name logs in. There are no passwords.
- There is no server. Names, ages, avatars and progress are saved on that phone only. Clearing the browser's data erases the progress, and it does not follow the player to another phone.
