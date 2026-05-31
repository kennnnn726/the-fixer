# The Fixer

A browser-based 2D puzzle platformer prototype built with JavaScript Canvas.

## How to Play

Open `index.html` in a browser, or run a local server from this folder:

```powershell
python -m http.server 8082 --bind 127.0.0.1
```

Then visit `http://127.0.0.1:8082`.

## Controls

- `A` / `D`: Move
- `W` / `Space`: Jump
- `Shift`: Dash
- `R`: Restart

## Core Rule

The Fixer cannot defeat enemies by default. Touching a defender while unpowered fails the mission. Collect the green power core to temporarily make enemies vulnerable, defeat all required defenders, then reach the exit.
