# Northbridge — UK City Free Roam

A small, self-contained open-world sandbox set in a fictional British city. It is built from scratch with Canvas 2D and vanilla JavaScript: no frameworks, no asset downloads, no build step and no dependencies.

## Play it

**Quickest:** download the repository ZIP, extract it, then open `index.html` in a modern desktop browser (Chrome, Edge, Firefox or Safari).

[Download the latest game ZIP](https://github.com/Steveuses/uk/archive/refs/heads/main.zip)

You can also clone it:

```bash
git clone https://github.com/Steveuses/uk.git
cd uk
```

For a local web server, run:

```bash
python -m http.server 8000
```

Then open http://localhost:8000.

## Controls

| Input | Action |
| --- | --- |
| W / A / S / D or arrow keys | Walk or drive |
| Shift | Sprint on foot |
| E | Enter or leave a nearby vehicle |
| F | Interact, collect a postcard or deliver a parcel |
| Space | Handbrake |
| R | Toggle rain |
| H | Show controls reminder |
| Esc | Pause |

Touch controls appear on devices with a touchscreen.

## What is in the game

- A hand-built, multi-district UK town with a high street, market, Victorian park, canal, railway station, estate, sports ground and industrial quarter.
- Left-hand traffic, buses, vans, traffic lights, zebra crossings, double-yellow kerb lines and bus stops.
- Pedestrians, street furniture, red telephone boxes, post boxes, shopfronts and roof details.
- Free roaming on foot or in a vehicle, a minimap, day/night lighting and optional rain.
- Courier jobs paying £150, collectible city postcards paying £35, and automatic local save data.

## Project files

- `index.html` — launch screen, HUD and styling.
- `game.js` — world generation, rendering, vehicle physics, traffic, pedestrians, activities and save system.

Everything is fictional and procedurally drawn. There are no external assets or third-party libraries.
