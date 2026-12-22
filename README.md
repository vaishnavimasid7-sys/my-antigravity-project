# SCHOOL OF ECHOES — The Reef Remembers

A small, playable browser-game prototype for desktop and mobile. You play as a reef fish who can replay its recent swimming path as a glowing echo. Echoes can distract sharks and activate ancient coral switches.

## Run the game

### Easiest option (Windows)
1. Extract `SCHOOL_OF_ECHOES.zip`.
2. Open the extracted `school-of-echoes` folder.
3. Double-click `START_GAME.bat` or open `index.html` in Chrome/Edge.

### Run from a local server (recommended for development)
If Python is installed, open a terminal in this folder and run:

```bash
python -m http.server 8000
```

Then visit <http://localhost:8000>.

No npm install or external game engine is required for this prototype.

## Controls

- **WASD / Arrow keys:** Swim
- **E:** Create an echo from your last four seconds of movement
- **Space:** Short speed boost
- **Escape:** Pause
- **Mobile:** Use the on-screen directional buttons, ECHO and BOOST buttons

## Objective

In each reef, rescue all three baby fish, awaken every echo coral switch, then swim to the exit portal. You have three lives. Sharks chase the nearest visible target, including your echoes.

## Included features

- Three progressively harder reef levels
- Recorded-path echo replay (up to two echoes at once)
- Echoes can activate coral switches and distract sharks
- Shark pursuit and collision/life system
- Baby fish rescue objectives and exit gate
- Score, best score (saved in browser local storage), boost, pause and game-over states
- Keyboard and touch controls
- Canvas-drawn scenery and characters; no downloaded art assets required

## Project structure

```text
school-of-echoes/
  index.html
  START_GAME.bat
  ANTIGRAVITY_PROMPT.md
  README.md
  package.json
  src/
    styles.css
    game.js
```

## Open in Antigravity

1. Extract this ZIP to a folder you can find easily.
2. In Antigravity, choose **Open Folder** (or the equivalent project/workspace command) and select the extracted `school-of-echoes` folder.
3. The playable prototype is `index.html` and the game logic is in `src/game.js`.
4. To ask the coding agent to improve it, open `ANTIGRAVITY_PROMPT.md` and paste its contents into the agent chat. Ask the agent to work in the current folder and preserve the existing playable prototype.

## Scope and limitations

This is a 2D browser prototype, not a finished 3D title. It has local single-player gameplay; it does not yet include online multiplayer, accounts, cloud saves, a backend, or production-ready mobile app packaging. The included Antigravity prompt describes a roadmap for extending it.
