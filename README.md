# Dummy Fight

My tiny fighting game for browser. You and a bot are loose gray dummies with swords. Run into the bot, swing your arm, and cut it before *it* cuts you. Each time you win, the game pays you coins you can spend on new weapons and body colors.

There are 50+ stages and a boss every ten stages, and the progress is saved in the browser only.

## Play

Open `index.html`. If your browser blocks anything when opening the file directly, run `python -m http.server` in this game' folder and open the address it prints. The font **Fredoka** comes from Google Fonts when you're online. If you don't have internet connection, then it will automatically switch to default one.

## Controls

- Phone: hold it sideways and use the stick at the left of your screen to move.
- Keyboard: `A` `D` or the arrow keys to move, `W` or `Space` to jump, `S` to crouch.

In the air, press W, D, S, A one after another (or circle in mobile) and the dummy flips! Also: There is no attack button. Moving toward the bot swings your arm, and the speed of the swing decides how hard it hits.

## Files

- `js/physics.js` points, sticks, and gravity,
- `js/dummy.js` the dummy body, hits, cutting, and drawing,
- `js/bot.js` what the bot does,
- `js/stages.js` weapons, colors, and how stages get harder
- `js/shop.js` saving and the shop,
- `js/main.js` the loop, screens, etc.

## Changing things

How fast the dummies walk is `WALK` at the top of `js/dummy.js`.
Weapons and colors are lists at the top of `js/stages.js`. Add your changes and it shows up in the shop. Stage difficulty is the `stageInfo` function in the same file.

## License

MIT
