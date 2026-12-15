# NORTHBRIDGE — The City Is Yours

**A complete, self-contained 2D open-world UK city sandbox.** This is a finished small indie-style browser game with a beginning, seven story chapters, a proper ending and a continuing free-roam mode. The city, people, buildings, vehicles, interiors and UI are drawn by the game itself.

## Download and play

**[Download Northbridge (ZIP)](https://github.com/Steveuses/uk/archive/refs/heads/main.zip)**

1. Download the ZIP above.
2. Extract the folder anywhere.
3. Open `index.html` in a modern desktop browser.
4. Press **Enter Northbridge**.

No installer, game engine, build tools, external assets or internet connection are required after downloading.

### Optional local server

From the extracted folder, run:

```bash
python -m http.server 8000
```

Then visit http://localhost:8000.

## Game features

**Latest update: Version 2.2 — drifting, tyre marks, pedestrian collisions and character facing.**

### A complete story
Seven connected chapters take you through Northbridge and introduce its residents: Mo at the Copper Kettle, Arthur at the station, the market traders, the Victoria Gardens volunteers and Len at Riverside Motors. Complete the final chapter to reach the story ending. After the ending screen, continue playing in open free roam.

### Open city
Explore a hand-built 20-block town with distinct neighbourhoods and landmarks: Millbank Estate, Market Quarter, Old Town, Victoria Gardens, Canal Side, The High Street, Central Station, Riverside and the industrial quarter. The city has a minimap, street names, shops, parks, a canal, sports ground, railway station and market.

### Vehicles and driving
Walk or drive around town. Enter your blue hatchback, borrow traffic vehicles, take the wheel of vans and buses, use the handbrake, and drive on the left. Collisions damage your own vehicle. Riverside Motors can repair it, upgrade the engine twice, respray it or convert it to a delivery van.

### Enterable locations
Visit your flat, The Copper Kettle café, Canal View Stores, Riverside Motors and Northbridge Leisure. Each interior has its own illustrated room and useful actions: rest, save, buy refreshments, repair, tune, respray, convert your vehicle or play the arcade prize challenge.

### Things to do
- Complete repeatable courier jobs for **£150** each.
- Find all **10 Northbridge postcards** for **£35** each; collecting the full set awards a £250 explorer bonus.
- Discover all **20 districts**; each new district after your first pays £25 and contributes to the City Explorer achievement.
- Complete five courier runs for an extra £100 milestone bonus.
- Build reputation by helping people and discovering the city.
- Earn and spend cash on refreshments, repairs and upgrades.
- Watch the time pass, explore after dark and toggle rain when you fancy a change.

### Movement and driving feel (Version 2.1)
- Character movement now accelerates and slows naturally instead of snapping instantly to full speed.
- Diagonal movement is normalised, so moving diagonally is not faster than moving straight.
- The character turns smoothly to face the direction of travel and has an animated walking/running gait.
- Circle-based collision checks and swept movement prevent clipping through walls and let the character slide along edges.
- Vehicle handling models acceleration, braking, tyre grip and lateral slip, with different steering and weight for cars, vans and buses.
- Hold **SPACE** while steering at speed to break rear traction, swing the car into a handbrake drift and leave fading twin tyre marks. Hard corners and wet roads can also produce smaller slides.
- Vehicle impacts preserve movement along kerbs and walls. Collisions with pedestrians now trigger a visible knockdown, push the NPC clear of the vehicle, then let them recover; on-foot contact also nudges pedestrians aside.
- Character facing follows the direction of player input with smoother turning, clearer face orientation and a separate ground shadow.
- The camera uses a damped spring and movement look-ahead for a smoother follow.

### World life and visuals
The city features moving traffic, buses, vans, pedestrians, traffic lights, road crossings, double-yellow kerb lines, bus stops, red telephone and post boxes, street lamps, benches, bins, detailed rooftops, a day/night cycle, rain effects and layered lighting.

### Save system
Progress is saved automatically every 30 seconds, when completing activities, when pausing and when leaving the page. The save includes your location, cash, story chapter, reputation, completed deliveries, collected postcards, car condition and vehicle upgrades. The save lives in your browser's local storage on that device.

## Controls

| Key | Action |
| --- | --- |
| W / A / S / D or arrow keys | Walk / drive |
| Shift | Sprint on foot |
| E | Enter / leave a vehicle; leave an interior |
| F | Interact, talk, collect, deliver or enter a location |
| Space | Handbrake / drift |
| M | City map |
| J | Journal and progress |
| H | Field guide |
| R | Toggle rain |
| Esc | Pause / close a panel |

Touch controls appear automatically on supported touchscreen devices.

## Tips

- Follow the pale star marker for the main story.
- Green markers identify courier job boards.
- Gold rings mark collectible postcards.
- Park near a door and press **F** to enter a business.
- Your flat is a safe place to rest and save.
- If your car takes too much damage, visit Riverside Motors.

## Files

- `index.html` — game launch screen, HUD and styling.
- `game.js` — city generation, rendering, controls, traffic, pedestrians, campaign, interiors, economy and saving.
- `README.md` — this guide.
- `.nojekyll` — static-hosting compatibility.

## Technical notes

Built with HTML, CSS and vanilla JavaScript using the Canvas 2D API. No third-party libraries or external art/audio files are used. Everything runs locally in the browser.

**Northbridge is fictional.** It is an original stylised top-down game, not a 3D simulation or a recreation of a specific real UK city.
