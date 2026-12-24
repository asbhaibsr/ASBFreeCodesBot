# ASB Games blueprint (pasted by Asad on 2026-12-21, from ChatGPT)
Quoted material Asad wants followed. Image links from the paste are left out. Text is condensed but keeps every item.

Asad's own words with it: no bottom navigation bar and no Rewards in the games app (it goes to the Play Store); nav/rewards only in Mini App and website. Do every item, one by one, with the sounds named. Audit existing repo images first, say where each can be used, then give prompts for missing ones. Build nothing until he sends the prompt images.

## 1. ASB Games main home page (separate from each game's own home)
A. Top header: ASB Games logo (left), profile icon (right), settings icon, notification icon, total game XP.
B. Main banner: featured game big banner, name, short description, Play Now, auto-rotating.
C. Categories: All Games, Puzzle, Brain Games, Arcade, Racing, Adventure, Sports, Kids Games.
D. Game cards: icon, name, small preview, Play button, New/Popular label.
E. Bottom nav (Home, Games, Rewards, Profile) -> Asad says NOT in the games app.

## 2. Each game's own screens
1 Game Home: logo, Play, Continue, Levels, Settings, How to Play.
2 Level Selection: numbers, locked levels, stars, completed, progress.
3 Gameplay: board, score, moves, timer, pause, hints, boosters.
4 Level Complete: victory animation, stars, score, rewards, Next, Replay.
5 Pause/Settings: Resume, Restart, Sound, Music, Vibration, Home.

## 3. Buttons
Play green | Continue blue | Next green | Restart orange | Pause dark blue | Home purple | Hint yellow | Undo blue | Settings grey | Shop gold.
Rounded corners, thick outline, light shadow, small press animation, own click sound.

## 4. Sounds (per game, gameplay-specific)
Button click soft pop | Game start short cheerful tune | Correct move satisfying click | Wrong move soft error | Level complete victory melody | Star sparkle | Reward coin jingle | Game over gentle low tone.
Music and SFX separately ON/OFF; vibration optional.

## 5. 40 games (Home / Gameplay / Special / Levels / Sound / Difficulty)
01 Parking Jam: parking lot, cars, big Play / get cars out in order / Undo, Hint, Shuffle, limited moves / 500 / engine start, horn, movement, parking success / more traffic and spaces.
02 Traffic Escape: city road / move cars to clear target car's path / Hint, Undo, Extra Move / 400 / horn, brake, engine, traffic ambience / road blocks, buses, narrow exits.
03 Bus Wale Bhaiya: bus stand, passengers, buses / seat passengers in matching-colour bus / Passenger Shuffle, Extra Seat, Hint / 400 / horn, door, boarding / limited seats, mixed passengers.
04 Screw Master: workshop, tools / unscrew so blocks fall right / Undo, Screw Swap, Hint / 350 / metal clicks, screw rotation, wood falling / limited holes, complex blocks.
05 Rope Master: colourful ropes, knots / untangle in order / Undo, Rope Highlight, Hint / 350 / rope pull, knot release, pop / more ropes, overlaps.
06 Fruit Blast: fruit garden / match 3+ fruits / Bomb, Rocket, Rainbow Fruit / 500 / pop, combo, juicy splash / ice, boxes, limited moves, targets.
07 Tile Master: tile garden / collect 3 matching tiles / Undo, Shuffle, Extra Slot / 400 / tap, match pop, combo / limited tray, hidden tiles.
08 Ball Sort: glass tubes / sort balls by colour / Undo, Extra Tube, Hint / 500 / glass tap, ball drop, completion / more colours, fewer empty tubes.
09 Number Merge: neon number blocks / merge equal numbers / Undo, Hammer, Number Bomb / 300 + endless / pop, merge chime / board space, target number.
10 Water Connect: garden, pipes / connect pipes to plants / Rotate, Hint, Pipe Swap / 350 / water flow, pipe click, fountain / blocked pipes, multiple sources.
11 Pipe Puzzle: mechanical workshop / rotate pipes into continuous link / Rotate All, Hint, Undo / 350 / rotation, water pressure / multiple destinations, obstacles.
12 Block Escape: wooden workshop / slide blocks to free main block / Undo, Hint, Reset / 400 / wooden slide, click / more blockers.
13 Car Mechanic: garage / find and repair broken parts / Tool Selection, Part Swap, Repair Hint / 250 / wrench, engine, success / multiple faults.
14 Bridge Builder: river, site / strong bridge with limited materials / Test Bridge, Undo, Material Swap / 250 / wood, metal clank, creak / weight, distance, budget.
15 Hidden Object: mystery house / find hidden objects / Magnifier, Extra Time, Hint / 200 scenes / sparkle, clock tick / smaller objects, crowded scenes.
16 Animal Match: animal jungle / match same animals / Animal Blast, Shuffle, Hint / 350 / animal calls, pops / obstacles, limited moves.
17 Candy match-3 (blueprint says "Candy Crush": use an original name): candy kingdom / match-3 to target / Striped, Wrapped, Rainbow candy / 500 / crunch, combo, sparkle / chocolate, jelly, blockers.
18 Bubble Shooter: bubble sky / shoot same colours / Aim Guide, Rainbow, Fire Bubble / 400 / launch, pop, chain / fewer shots, moving obstacles.
19 Knife Hit: wooden target, knife collection / throw at rotating target / Perfect Shot, Skin Unlock / 250 / whoosh, wood hit / speed, moving targets.
20 Stack Tower: sky, tower / stack moving blocks / Perfect Streak, Tower Skins / 200 + endless / drop, perfect chime / faster, narrower.
21 Draw To Save: notebook / draw line to protect character / Eraser, Undo, Hint / 250 / pencil, funny fail, success / more obstacles, limited ink.
22 Pin Rescue: treasure chamber / pull pins in order / Undo, Hint, Restart / 250 / pin pull, splash, treasure / lava, traps, moving objects.
23 House Builder: empty plot, tools / collect materials, build and decorate / Paint, Upgrade, Decoration / 200 projects / hammer, saw, success / more requirements.
24 Treasure Hunt: island map / solve clues / Map, Compass, Magnifier / 150 / footsteps, chest, sparkle / complex clues, hidden paths.
25 Maze Escape: magical maze garden / find exit / Mini Map, Hint, Teleport / 300 / footsteps, gate, magic / dark paths, moving walls, dead ends.
26 Color Match: colour lab / match and combine colours / Colour Swap, Mixer, Hint / 350 / pop, mixer, sparkle / more colours, rules.
27 Box Puzzle: toy warehouse / push boxes onto marks / Undo, Reset, Hint / 300 / push, crate drop / narrow passages, limited moves.
28 Chef Master: cartoon kitchen / prepare orders / Extra Time, Auto Cook, Recipe Book / 250 / sizzle, chop, bell / multiple orders, time limits.
29 Zombie Escape: cartoon haunted town / dodge to safe zone / Dash, Shield, Magnet / 150 / funny groans, footsteps / traps, chases.
30 Monster Shooter: monster arena / shoot cartoon monsters / Double Shot, Shield, Power Blast / 150 / laser, pop, explosion / moving targets, bosses.
31 Ninja Jump: ninja village / jump, dodge, avoid enemies / Double Jump, Shield, Dash / 150 / whoosh, sword, landing / moving platforms, traps.
32 Sky Runner: floating islands / control auto-runner / Magnet, Jetpack, Shield / 150 + endless / wind, jump, coin / gaps, speed.
33 Bike Racing: garage / ride, stunts, finish / Nitro, Brake, Upgrade / 120 tracks / engine, accel, crash / hills, jumps.
34 Mini Golf: course / hole in few shots / Aim Guide, Power, Undo / 100 / swing, roll, hole / slopes, water, moving obstacles.
35 Pool Master: billiards table / pot balls / Aim Line, Power Meter, Practice / 100 / cue hit, collision, pocket / angles.
36 Chess Master: vs computer or local / Undo in practice, Hint, Board Themes / Beginner-Hard / move, capture, checkmate / Practice, Puzzle, Local 2P.
37 Ludo (blueprint says "Ludo King": use an original name): dice, tokens home / dice skins, Quick Match / Computer, Local, Online / dice, move, win.
38 Sudoku: 9x9 / Notes, Erase, Hint, Undo / Easy-Expert / tap, correct.
39 Word Connect: letter garden / connect letters into words / Shuffle, Hint, Extra Word / 500 / swipe, complete / longer words, bonus words.
40 Memory Match: card collection / flip and remember pairs / Extra Time, Peek, Shuffle / 300 / flip, match, victory / more cards, less time.

## 6. Every game checklist
Own logo, themed home background, Play, Continue (saved progress), level select (locked/unlocked), visual How to Play, Pause, Restart, Sound controls, Vibration, Hint, Boosters, Stars, Rewards (game progress), auto Save, win and lose screens, animations, readable/colour-friendly, smooth on low-end Android.

## 7. Colours per game
Parking Jam orange/blue/yellow; Traffic Escape red/black/yellow; Bus Wale Bhaiya green/orange/blue; Screw Master steel grey/orange; Rope Master purple/pink/blue; Fruit Blast green/red/yellow; Tile Master teal/gold; Ball Sort rainbow; Number Merge blue/violet; Water Connect aqua/green; Pipe Puzzle blue/orange; Block Escape brown/turquoise; Car Mechanic red/grey/yellow; Bridge Builder brown/blue/green; Hidden Object brown/gold/purple; Animal Match green/yellow/pink; Candy pink/red/blue; Bubble Shooter cyan/purple/pink; Knife Hit red/brown/black; Stack Tower blue/orange; Draw To Save yellow/blue; Pin Rescue orange/gold; House Builder green/brown; Treasure Hunt gold/teal; Maze Escape green/purple; Color Match rainbow; Box Puzzle brown/orange; Chef Master red/cream; Zombie Escape green/orange; Monster Shooter purple/cyan; Ninja Jump black/red; Sky Runner sky blue/yellow; Bike Racing red/black; Mini Golf green/white; Pool Master green/blue; Chess Master black/gold; Ludo red/blue/green/yellow; Sudoku blue/white; Word Connect teal/gold; Memory Match purple/pink.

## 8. Technical
Responsive touch; no accidental double taps; optimized resolution; pause stops timer and play; progress survives app close; offline levels; server-side score validation for online leaderboard; ads only optional rewarded, never forced mid-game; separate sound/music toggles; try to recover progress after crash; test on Android and browser; manually balance difficulty.

## 9. Order (phases)
1 Puzzle: Parking Jam, Traffic Escape, Ball Sort, Fruit Blast, Block Escape.
2 Brain: Sudoku, Chess Master, Memory Match, Word Connect, Tile Master.
3 Physics: Bridge Builder, Rope Master, Screw Master, Pin Rescue, Draw To Save.
4 Arcade: Bubble Shooter, Knife Hit, Stack Tower, Ninja Jump, Sky Runner.
5 Adventure/sim: Treasure Hunt, House Builder, Car Mechanic, Chef Master, Zombie Escape.
6 The rest, testing, publishing.

## 10. Open choices (not answered in the paste)
1 Each game's home: fully unique / same layout different colours / common layout + unique theme.
2 Level complete: 1-3 stars + score / score + progression only / stars + score + badges.
3 Ads: only optional rewarded / rewarded + occasional interstitial / no ads.
Commitment: a game is complete only when home, levels, gameplay, controls, buttons, sounds, animations, rewards, save and testing are all done.
