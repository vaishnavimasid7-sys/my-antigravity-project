# Antigravity continuation prompt — SCHOOL OF ECHOES

You are an experienced indie game developer. Work directly in the currently opened `school-of-echoes` project folder. This folder already contains a working playable HTML Canvas prototype. Read `README.md`, inspect the current source code and run the game before making changes.

## Main goal
Turn SCHOOL OF ECHOES: THE REEF REMEMBERS into a polished, accessible underwater adventure game. Preserve the signature mechanic: the player records their recent swimming path and can spawn a translucent echo that replays that route. Echoes must be real gameplay actors: they can activate coral switches and distract sharks.

## Current project
- `index.html`: application structure and HUD
- `src/styles.css`: responsive layout and styling
- `src/game.js`: Canvas rendering, movement, echo replay, sharks, switches, rescue objectives, levels and UI
- `README.md`: how to run and controls

## First tasks
1. Run the current game and test it before editing.
2. Fix any existing bugs without removing working mechanics.
3. Improve the fish animation, underwater atmosphere, coral animation and hit feedback.
4. Make the mobile directional controls comfortable and prevent page scrolling during gameplay.
5. Add a clear level-introduction screen and a short in-game tutorial for the echo mechanic.
6. Add accessible settings for sound, motion intensity and control sensitivity.
7. Ensure pause, restart, level progression, game-over and victory states all work correctly.
8. Test all three levels with keyboard and touch input.

## Gameplay requirements
- Smooth swimming with inertia and a brief boost.
- A rolling four-second movement history.
- Press E / touch ECHO to create a ghost that replays the recorded path.
- Maximum two active echoes; each echo expires after its life timer.
- Echoes activate coral switches and can attract shark AI.
- Sharks should patrol, detect targets, pursue the nearest visible player or echo, and return to patrol.
- Three lives, three baby-fish rescues per reef, score and a gate that opens only when the rescue and switch objectives are complete.
- Three levels with increasing challenge.

## Visual direction
Use a beautiful, readable, stylized underwater art direction: deep blue water, luminous turquoise coral, warm golden baby fish, clearly distinguishable sharks, floating particles, light shafts and parallax. Keep contrast high enough that gameplay objects remain easy to see. Original procedural Canvas drawing or newly created original assets are preferred. Do not copy characters, art or levels from existing commercial games.

## Engineering requirements
- Keep the project dependency-light and runnable in a browser.
- Organize code into understandable functions or modules.
- Avoid unbounded arrays, duplicate animation loops and event-listener leaks.
- Handle window resize and different aspect ratios correctly.
- Store best score and settings locally, but do not store sensitive data.
- Do not claim online multiplayer exists unless it is actually implemented and tested.
- After changes, run the application, inspect console errors and test each key gameplay loop. Update README with any changed controls or setup steps.

## Future roadmap — do not fake these features
After the single-player game is stable, propose a separate implementation plan for optional online co-op or competitive play. Explain the need for a backend, authoritative game state, matchmaking, privacy and deployment. Do not present local play as online multiplayer.

Begin by inspecting and running the existing game. Make working changes in the project files rather than returning only advice or mockups.
