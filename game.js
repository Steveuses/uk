"use strict";
(() => {
  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d", { alpha: false });
  const mini = document.getElementById("minimap");
  const mctx = mini.getContext("2d");
  const $ = (id) => document.getElementById(id);
  const ui = {
    screen: $("screen"), start: $("startBtn"), toast: $("toast"),
    prompt: $("prompt"), district: $("district"), cash: $("cash"),
    mode: $("mode"), speed: $("speed"), deliveries: $("deliveries"),
    clock: $("clock"), pause: $("pauseBtn"),
    eyebrow: $("menuEyebrow"), title: $("menuTitle"), menuText: $("menuText")
  };

  // Northbridge is a fictional British town. Every building, road marking and prop
  // is drawn by the game; there are no external assets or libraries.
  const WORLD = { w: 3100, h: 2500, road: 132 };
  const roadX = [260, 760, 1260, 1760, 2260, 2760];
  const roadY = [220, 720, 1220, 1720, 2220];
  let width = innerWidth, height = innerHeight, dpr = 1;
  const camera = { x: 0, y: 0 };
  function resize() {
    width = innerWidth; height = innerHeight;
    dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  addEventListener("resize", resize);
  resize();

  let seed = 902104;
  function random() { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }
  function between(a, b) { return a + random() * (b - a); }
  function choose(list) { return list[Math.floor(random() * list.length)]; }
  const buildings = [], trees = [], blocks = [], props = [], points = [];
  const traffic = [], pedestrians = [], parkedCars = [], trafficLights = [];
  const postcards = [];
  const districtNames = {
    "0,0": "MILLBANK ESTATE", "1,0": "MARKET QUARTER",
    "2,0": "NORTH END", "3,0": "SPORTS VILLAGE",
    "4,0": "EAST FIELDS", "0,1": "WEST QUAY",
    "1,1": "OLD TOWN", "2,1": "VICTORIA GARDENS",
    "3,1": "STATION ROAD", "4,1": "EASTERN QUARTER",
    "0,2": "CANAL SIDE", "1,2": "WAREHOUSE ROW",
    "2,2": "CIVIC QUARTER", "3,2": "CENTRAL STATION",
    "4,2": "RIVERSIDE", "0,3": "SOUTH BANK",
    "1,3": "THE HIGH STREET", "2,3": "BACKSTREET",
    "3,3": "RIVER WALK", "4,3": "INDUSTRIAL ESTATE"
  };
  const special = {
    "0,0": "estate", "1,0": "market", "3,0": "sports",
    "2,1": "park", "0,2": "canal", "1,3": "shops",
    "3,2": "station", "4,3": "depot", "3,3": "riverside"
  };

  function addBuilding(x, y, w, h, label, type) {
    const palette = type === "shop"
      ? ["#c6a982", "#b58f74", "#d0b48a", "#a98d77"]
      : type === "industrial"
      ? ["#969b94", "#858f8d", "#a4a49a"]
      : ["#c0b49e", "#aaa99c", "#c7bda9", "#9ea59d", "#b7a58e"];
    buildings.push({
      x, y, w, h, label, type: type || "home",
      wall: choose(palette),
      roof: choose(["#62686a", "#716a63", "#77736c", "#555f62", "#665e59"]),
      detail: random()
    });
  }
  function addTree(x, y, s = 1) { trees.push({ x, y, s, shade: choose(["#446d50", "#527b56", "#3f674b", "#65845b"]) }); }
  function addPoint(x, y, name, kind, description, delivery = false) {
    points.push({ x, y, name, kind, description, delivery });
  }
  function addPostcard(x, y, name) { postcards.push({ x, y, name, found: false }); }

  function buildCity() {
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 5; col++) {
        const x = roadX[col] + WORLD.road / 2 + 6;
        const y = roadY[row] + WORLD.road / 2 + 6;
        const w = roadX[col + 1] - roadX[col] - WORLD.road - 12;
        const h = roadY[row + 1] - roadY[row] - WORLD.road - 12;
        const type = special[col + "," + row] || "ordinary";
        blocks.push({ x, y, w, h, type, label: districtNames[col + "," + row] || "NORTHBRIDGE" });
        const cx = x + w / 2, cy = y + h / 2;

        if (type === "ordinary") {
          const count = 2 + Math.floor(random() * 3);
          for (let i = 0; i < count; i++) {
            const bw = between(76, 142), bh = between(78, 136);
            let bx = x + 22 + random() * (w - bw - 44);
            let by = y + 22 + random() * (h - bh - 44);
            let tries = 0;
            while (buildings.some(b => bx < b.x + b.w + 17 && bx + bw + 17 > b.x && by < b.y + b.h + 17 && by + bh + 17 > b.y) && tries++ < 14) {
              bx = x + 22 + random() * (w - bw - 44);
              by = y + 22 + random() * (h - bh - 44);
            }
            addBuilding(bx, by, bw, bh, choose(["TERRACE HOUSE", "FLATS", "CORNER SHOP", "WORKSHOP", "SOCIAL CLUB", "HMO"]), random() < .2 ? "shop" : "home");
          }
          for (let i = 0; i < 5; i++) addTree(x + between(18, w - 18), y + between(18, h - 18), between(.65, 1.05));
        }

        if (type === "estate") {
          addBuilding(x + 45, y + 38, 135, 175, "MILLBANK HOUSE", "tower");
          addBuilding(x + 205, y + 90, 130, 170, "MILLBANK HOUSE", "tower");
          addBuilding(x + 112, y + 265, 150, 75, "COMMUNITY CENTRE", "shop");
          for (let i = 0; i < 15; i++) addTree(x + between(20, w - 20), y + between(20, h - 20), .8);
          addPoint(cx, cy + 135, "Millbank Estate", "landmark", "A proper old estate: brick towers, a community centre and a little parade of shops.");
        } else if (type === "market") {
          addBuilding(x + 25, y + 30, w - 50, 52, "THE MARKET HALL", "station");
          for (let i = 0; i < 10; i++) {
            const bx = x + 32 + (i % 5) * 66, by = y + 125 + Math.floor(i / 5) * 138;
            addBuilding(bx, by, 52, 58, choose(["BAKER", "GREENGROCER", "BUTCHER", "NEWSAGENT"]), "shop");
            props.push({ type: "stall", x: bx + 26, y: by + 70, color: choose(["#b74d41", "#e0c58b", "#647d87"]) });
          }
          addPoint(cx, cy + 125, "Market Square", "job", "The market traders always need a hand. Press F to pick up a courier delivery.");
          addPostcard(cx - 110, cy - 75, "Market Square");
        } else if (type === "sports") {
          addBuilding(x + 28, y + 25, w - 56, 67, "SPORTS PAVILION", "shop");
          addPoint(cx, cy + 90, "Northbridge Sports Ground", "landmark", "Five-a-side pitches, Sunday league football and a slightly wonky scoreboard.");
          for (let i = 0; i < 10; i++) addTree(x + between(18, w - 18), y + between(18, h - 18), .85);
        } else if (type === "park") {
          for (let i = 0; i < 33; i++) addTree(x + between(24, w - 24), y + between(24, h - 24), between(.72, 1.22));
          addPoint(cx, cy, "Victoria Gardens", "landmark", "A green pocket in the middle of town. The bandstand still hosts Sunday brass.");
          addPostcard(cx + 12, cy - 95, "Victoria Gardens");
        } else if (type === "canal") {
          addPoint(cx, cy, "Canal Walk", "landmark", "A quiet towpath past old brick arches, a lock gate and a pair of moored narrowboats.");
          for (let i = 0; i < 11; i++) addTree(x + between(18, w - 18), y + between(20, h - 20), between(.7, 1));
          props.push({ type: "boat", x: cx - 8, y: cy - 85, angle: Math.PI / 2 });
          props.push({ type: "boat", x: cx + 5, y: cy + 92, angle: Math.PI / 2 });
          addPostcard(cx + 75, cy + 12, "Canal Bridge");
        } else if (type === "shops") {
          const names = ["OFF LICENCE", "CHIPPY", "BARBER", "LAUNDERETTE", "CAFE"];
          for (let i = 0; i < 5; i++) addBuilding(x + 12 + i * 72, y + 95, 62, 105, names[i], "shop");
          addPoint(cx, cy + 145, "The High Street", "landmark", "Takeaways, barbers, charity shops and the number 6 bus. Proper town centre.");
          addPostcard(cx - 100, cy + 25, "The High Street");
        } else if (type === "station") {
          addBuilding(cx - 140, cy - 78, 280, 154, "NORTHBRIDGE CENTRAL", "station");
          addPoint(cx, cy + 112, "Northbridge Central", "landmark", "The old red-brick station connects Northbridge to the rest of the country.");
          addPostcard(cx, cy - 112, "Northbridge Station");
        } else if (type === "depot") {
          addBuilding(x + 28, y + 45, 150, 232, "RIVERSIDE DEPOT", "industrial");
          addBuilding(x + 205, y + 80, 135, 192, "UNIT 04", "industrial");
          addPoint(cx, cy + 150, "Riverside Depot", "job", "A local courier outfit. Pick up a parcel run here and earn £150.");
        } else if (type === "riverside") {
          addPoint(cx, cy, "River Walk", "landmark", "A waterside promenade with old warehouses, benches and a view over the river.");
          for (let i = 0; i < 19; i++) addTree(x + between(18, w - 18), y + between(18, h - 18), .8);
          addPostcard(cx + 110, cy - 85, "Riverside Walk");
        }
        // Street furniture tucked along the pavement around each block.
        props.push({ type: "lamp", x: x + 13, y: y + 14 });
        props.push({ type: "lamp", x: x + w - 13, y: y + h - 14 });
        if (random() > .35) props.push({ type: "bin", x: x + w - 30, y: y + 28 });
        if (random() > .5) props.push({ type: "bench", x: x + 30, y: y + h - 30 });
      }
    }
    addPoint(1030, 450, "The Copper Kettle", "shop", "A cosy corner café. The locals reckon it does the best tea in the borough.", true);
    addPoint(2025, 985, "Northbridge Leisure", "shop", "A slightly tired arcade with a surprisingly good milkshake machine.", true);
    addPoint(480, 1515, "Canal View Stores", "shop", "A little shop that sells absolutely everything.", true);
    addPoint(2530, 2030, "Riverside Motors", "shop", "MOTs, tyres and questionable air fresheners.", true);
    addPoint(1020, 585, "Courier Job Board", "job", "The board is covered in local delivery requests. Press F to take one.");
    addPostcard(1030, 450, "The Copper Kettle");
    addPostcard(2025, 985, "Northbridge Leisure");
    addPostcard(2530, 2030, "Riverside Motors");
    addPostcard(480, 1515, "Canal View Stores");
    // Bus stops, post boxes, phone boxes and crossings give the streets a UK identity.
    for (const [x, y] of [[760, 630], [1260, 1120], [1760, 1620], [2260, 630], [260, 1620], [1260, 2120]]) {
      props.push({ type: "busstop", x: x - 50, y: y + 62 });
    }
    props.push({ type: "phonebox", x: 715, y: 635 }, { type: "postbox", x: 815, y: 630 });
    props.push({ type: "phonebox", x: 1300, y: 1660 }, { type: "postbox", x: 1340, y: 1660 });
    for (const x of roadX) for (const y of roadY) trafficLights.push({ x, y });
  }
  buildCity();

  const player = { x: 340, y: 300, angle: 0, vehicle: null, stamina: 100 };
  const ownCar = { x: 420, y: 300, angle: -Math.PI / 2, speed: 0, color: "#4d9ac6", kind: "hatchback", w: 41, h: 22, own: true, stopped: 0 };
  function spawnTraffic() {
    const paint = ["#d6d1c3", "#9b4c42", "#496d82", "#c8ad6e", "#777c78", "#34434a", "#aeb5ae", "#5d8065", "#e2e0d7"];
    for (let i = 0; i < 30; i++) {
      const horizontal = i % 2 === 0;
      const dir = random() > .5 ? 1 : -1;
      const road = horizontal ? choose(roadY) : choose(roadX);
      const typeRoll = random();
      const kind = typeRoll > .9 ? "bus" : typeRoll > .72 ? "van" : "car";
      const v = {
        x: horizontal ? between(0, WORLD.w) : road + (dir > 0 ? 24 : -24),
        y: horizontal ? road + (dir > 0 ? -24 : 24) : between(0, WORLD.h),
        axis: horizontal ? "h" : "v", dir, speed: between(52, kind === "bus" ? 80 : 105),
        angle: horizontal ? (dir > 0 ? 0 : Math.PI) : (dir > 0 ? Math.PI / 2 : -Math.PI / 2),
        color: choose(paint), kind, w: kind === "bus" ? 61 : kind === "van" ? 46 : 38,
        h: kind === "bus" ? 24 : 21, stopped: 0, own: false
      };
      traffic.push(v);
    }
  }
  function spawnPedestrians() {
    for (let i = 0; i < 70; i++) {
      const b = choose(blocks);
      let x = b.x + between(15, b.w - 15), y = b.y + between(15, b.h - 15), tries = 0;
      while (isBlocked(x, y, 7) && tries++ < 24) { x = b.x + between(15, b.w - 15); y = b.y + between(15, b.h - 15); }
      if (!isBlocked(x, y, 7)) pedestrians.push({
        x, y, angle: between(0, Math.PI * 2), speed: between(10, 21), turn: between(0, 3),
        coat: choose(["#b26f52", "#55798c", "#9d9a80", "#77617b", "#d2c9b1", "#384d4d"])
      });
    }
  }
  spawnTraffic();
  spawnPedestrians();

  const keys = new Set();
  addEventListener("keydown", e => {
    const k = e.key.toLowerCase();
    if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(k)) e.preventDefault();
    const wasDown = keys.has(k);
    keys.add(k);
    if (wasDown) return;
    if (k === "escape" && started) togglePause();
    if (k === "e" && started && !paused) toggleVehicle();
    if (k === "f" && started && !paused) interact();
    if (k === "r" && started && !paused) { rain = !rain; toast(rain ? "Rain rolling in over Northbridge." : "The rain has cleared."); }
  });
  addEventListener("keyup", e => keys.delete(e.key.toLowerCase()));
  addEventListener("blur", () => keys.clear());
  const down = (...names) => names.some(n => keys.has(n));

  let cash = 250, deliveries = 0, mission = null, started = false, paused = false;
  let toastTimer = 0, rain = false, elapsed = 0, gameHour = 9.7, last = 0;
  let particles = [];
  try {
    const saved = JSON.parse(localStorage.getItem("northbridge-save") || "null");
    if (saved && Number.isFinite(saved.x) && Number.isFinite(saved.y)) {
      player.x = saved.x; player.y = saved.y;
      cash = Number(saved.cash) || 250; deliveries = Number(saved.deliveries) || 0;
      if (Array.isArray(saved.postcards)) postcards.forEach((card, i) => { card.found = saved.postcards.includes(i); });
    }
  } catch (_) {}

  // Small extra HUD elements are injected so this file also stays compatible
  // with the original, minimal HTML page.
  const hudStyle = document.createElement("style");
  hudStyle.textContent = `
    #touchControls{position:fixed;left:10px;right:10px;bottom:55px;display:none;justify-content:space-between;align-items:end;pointer-events:none;z-index:5}
    #touchControls .touchPad{display:grid;grid-template-columns:repeat(3,43px);grid-template-rows:repeat(2,43px);gap:4px}
    #touchControls .touchActions{display:grid;grid-template-columns:repeat(2,54px);gap:5px}
    #touchControls button{pointer-events:auto;border:1px solid #ffffff35;background:#132127cc;color:#f2f5ed;border-radius:10px;font-size:11px;font-weight:900;backdrop-filter:blur(8px);touch-action:none;user-select:none;-webkit-user-select:none}
    #touchControls button:active{background:#bde477;color:#172321}
    #touchControls [data-key="w"]{grid-column:2}#touchControls [data-key="a"]{grid-column:1}#touchControls [data-key="s"]{grid-column:2}#touchControls [data-key="d"]{grid-column:3;grid-row:2}
    @media(pointer:coarse){#touchControls{display:flex}}
    @media(max-width:650px){#touchControls{bottom:48px}}

    #objective{position:fixed;left:18px;bottom:18px;max-width:310px;padding:11px 14px;display:none}
    #objective .ohead{font-size:9px;letter-spacing:.16em;color:#bde477;font-weight:900;text-transform:uppercase;margin-bottom:5px}
    #objective .otext{font-size:11px;line-height:1.5;color:#e6eee8}
    #objective .obar{height:3px;background:#ffffff22;margin-top:9px;border-radius:4px;overflow:hidden}
    #objective .obar i{height:100%;display:block;background:#bde477;width:0}
    #weather{position:fixed;right:18px;top:229px;padding:7px 10px;font-size:9px;color:#a1b1ab;letter-spacing:.12em}
    #controlsButton{position:fixed;right:18px;bottom:18px;padding:8px 11px;font-size:9px;color:#a1b1ab}
    #legend{position:fixed;right:18px;bottom:54px;padding:8px 10px;font-size:9px;line-height:1.65;color:#a1b1ab}
    @media(max-width:650px){#objective{left:9px;bottom:48px;max-width:220px;padding:8px 10px}#weather{right:9px;top:166px;font-size:8px}#controlsButton,#legend{display:none}}
  `;
  document.head.appendChild(hudStyle);
  document.body.insertAdjacentHTML("beforeend", `
    <div id="objective" class="panel"><div class="ohead">CITY ACTIVITY</div><div class="otext" id="objectiveText">Explore Northbridge. Find the green £ markers for work.</div><div class="obar"><i id="objectiveBar"></i></div></div>
    <div id="weather" class="panel">☀ CLEAR SKIES</div>
    <div id="touchControls"><div class="touchPad"><button data-key="w">▲</button><button data-key="a">◀</button><button data-key="s">▼</button><button data-key="d">▶</button></div><div class="touchActions"><button data-key="shift">RUN</button><button data-key="e">CAR</button><button data-key="f">USE</button><button data-key=" ">BRAKE</button></div></div>
    <div id="legend" class="panel">● You &nbsp; <span style="color:#bde477">●</span> Job / parcel<br><span style="color:#e8d39c">●</span> Postcard</div>
    <button id="controlsButton" class="panel">CONTROLS · H</button>
  `);
  const objective = $("objective"), objectiveText = $("objectiveText"), objectiveBar = $("objectiveBar"), weatherLabel = $("weather");
  for (const button of document.querySelectorAll("#touchControls button[data-key]")) {
    const key = button.getAttribute("data-key");
    const release = e => { e.preventDefault(); keys.delete(key); };
    button.addEventListener("pointerdown", e => {
      e.preventDefault();
      if (key === "e") { if (started && !paused) toggleVehicle(); }
      else if (key === "f") { if (started && !paused) interact(); }
      else keys.add(key);
      if (button.setPointerCapture) button.setPointerCapture(e.pointerId);
    });
    button.addEventListener("pointerup", release); button.addEventListener("pointercancel", release); button.addEventListener("lostpointercapture", release);
  }
  let showControls = false;
  $("controlsButton").addEventListener("click", () => { showControls = !showControls; toast(showControls ? "WASD move/drive · SHIFT sprint · E enter/exit · F interact · SPACE handbrake · R rain · ESC pause" : "Controls hidden."); });
  addEventListener("keydown", e => { if (e.key.toLowerCase() === "h" && started && !paused) { showControls = !showControls; toast(showControls ? "WASD move/drive · SHIFT sprint · E enter/exit · F interact · SPACE handbrake · R rain · ESC pause" : "Controls hidden."); } });

  function toast(message) { ui.toast.textContent = message; ui.toast.classList.add("show"); toastTimer = 3.4; }
  function save() {
    try {
      const p = player.vehicle || player;
      localStorage.setItem("northbridge-save", JSON.stringify({ x: p.x, y: p.y, cash, deliveries, postcards: postcards.map((card, i) => card.found ? i : null).filter(i => i !== null) }));
    } catch (_) {}
  }
  function togglePause() {
    paused = !paused;
    ui.screen.classList.toggle("hidden", !paused);
    if (paused) {
      ui.eyebrow.textContent = "Take a breather";
      ui.title.innerHTML = "GAME <span>PAUSED</span>";
      ui.menuText.textContent = "Northbridge will be right here when you're ready. Your progress is saved automatically.";
      ui.start.textContent = "Back to the city →";
      save();
    } else {
      ui.eyebrow.textContent = "Your city. Your rules.";
      ui.title.innerHTML = "NORTH<span>BRIDGE</span>";
      ui.menuText.textContent = "A free-roam playground in a fictional UK city. Wander the high street, cruise the ring roads, explore the park and estates, or pick up a few deliveries. No missions required. Just go wherever you fancy.";
      ui.start.textContent = "Enter Northbridge →";
    }
  }
  ui.start.addEventListener("click", () => {
    if (paused) { togglePause(); return; }
    started = true;
    ui.screen.classList.add("hidden");
    ui.pause.style.display = "block";
    objective.style.display = "block";
    toast("Welcome to Northbridge. The city is yours — have a wander.");
    last = performance.now();
  });
  ui.pause.addEventListener("click", () => { if (started) togglePause(); });

  function circleRect(x, y, radius, b) {
    return x + radius > b.x && x - radius < b.x + b.w && y + radius > b.y && y - radius < b.y + b.h;
  }
  function isBlocked(x, y, radius) {
    if (x < radius || y < radius || x > WORLD.w - radius || y > WORLD.h - radius) return true;
    for (const b of buildings) if (circleRect(x, y, radius, b)) return true;
    for (const t of trees) if (Math.hypot(x - t.x, y - t.y) < t.s * 11 + radius * .55) return true;
    return false;
  }
  if (isBlocked(player.x, player.y, 10)) {
    let found = false;
    for (let y = 300; y < 690 && !found; y += 22) for (let x = 335; x < 690; x += 22) {
      if (!isBlocked(x, y, 10)) { player.x = x; player.y = y; found = true; break; }
    }
  }
  if (isBlocked(ownCar.x, ownCar.y, 14)) {
    const candidates = [[player.x + 72, player.y], [player.x - 72, player.y], [player.x, player.y + 72], [player.x, player.y - 72]];
    const clear = candidates.find(([x, y]) => !isBlocked(x, y, 14));
    if (clear) { ownCar.x = clear[0]; ownCar.y = clear[1]; }
  }
  function nearestPoint(x, y, radius = 95) {
    let best = null, bestDistance = radius;
    for (const p of points) {
      const d = Math.hypot(x - p.x, y - p.y);
      if (d < bestDistance) { best = p; bestDistance = d; }
    }
    return best;
  }
  function toggleVehicle() {
    if (player.vehicle) {
      const v = player.vehicle;
      let x = v.x - Math.sin(v.angle) * 34, y = v.y + Math.cos(v.angle) * 34;
      if (isBlocked(x, y, 12)) { x = v.x + Math.sin(v.angle) * 34; y = v.y - Math.cos(v.angle) * 34; }
      player.x = x; player.y = y; player.angle = v.angle; player.vehicle = null;
      toast("Back on foot. Explore the streets.");
      save();
      return;
    }
    let nearest = null, distance = 93;
    for (const v of [ownCar, ...traffic]) {
      const d = Math.hypot(player.x - v.x, player.y - v.y);
      if (d < distance) { nearest = v; distance = d; }
    }
    if (nearest) {
      if (!nearest.own) nearest.stopped = 999;
      player.vehicle = nearest;
      toast(nearest.kind === "bus" ? "You have the bus. Big responsibility." : "You're in the car. Remember, we drive on the left.");
    } else toast("No vehicle close enough. Find your blue hatchback.");
  }
  function interact() {
    const p = player.vehicle || player;
    if (mission && Math.hypot(mission.x - p.x, mission.y - p.y) < 105) {
      cash += 150; deliveries++;
      toast("Parcel delivered. +£150. Nice one.");
      mission = null; save(); return;
    }
    const collectible = postcards.find(card => !card.found && Math.hypot(card.x - p.x, card.y - p.y) < 50);
    if (collectible) {
      collectible.found = true; cash += 35;
      toast("Northbridge postcard found: " + collectible.name + ". +£35");
      save(); return;
    }
    const point = nearestPoint(p.x, p.y, 112);
    if (!point) { toast("Nothing to interact with here. Keep exploring."); return; }
    if (point.kind === "job") {
      if (mission) { toast("Finish your current delivery first."); return; }
      const options = points.filter(q => q.delivery);
      mission = choose(options);
      toast("Parcel collected. Deliver it to " + mission.name + " for £150.");
      return;
    }
    toast(point.description);
  }

  function trafficIsGreen(axis) {
    const phase = elapsed % 14;
    return axis === "h" ? phase < 6.2 : phase >= 7.1;
  }
  function nextJunction(vehicle) {
    if (vehicle.axis === "h") {
      const candidates = roadX.filter(x => vehicle.dir > 0 ? x > vehicle.x + 1 : x < vehicle.x - 1);
      if (!candidates.length) return null;
      return Math.min(...candidates.map(x => Math.abs(x - vehicle.x)));
    }
    const candidates = roadY.filter(y => vehicle.dir > 0 ? y > vehicle.y + 1 : y < vehicle.y - 1);
    if (!candidates.length) return null;
    return Math.min(...candidates.map(y => Math.abs(y - vehicle.y)));
  }
  function update(dt) {
    elapsed += dt;
    gameHour = (gameHour + dt * .045) % 24;
    if (!player.vehicle) {
      let dx = (down("d", "arrowright") ? 1 : 0) - (down("a", "arrowleft") ? 1 : 0);
      let dy = (down("s", "arrowdown") ? 1 : 0) - (down("w", "arrowup") ? 1 : 0);
      const moving = dx !== 0 || dy !== 0;
      if (moving) {
        const len = Math.hypot(dx, dy); dx /= len; dy /= len;
        const sprinting = down("shift") && player.stamina > 1;
        const speed = sprinting ? 292 : 188;
        if (sprinting) player.stamina = Math.max(0, player.stamina - 28 * dt);
        else player.stamina = Math.min(100, player.stamina + 19 * dt);
        const nx = player.x + dx * speed * dt, ny = player.y + dy * speed * dt;
        if (!isBlocked(nx, player.y, 10)) player.x = nx;
        if (!isBlocked(player.x, ny, 10)) player.y = ny;
        player.angle = Math.atan2(dy, dx);
      } else player.stamina = Math.min(100, player.stamina + 24 * dt);
    } else {
      const v = player.vehicle;
      const accel = down("w", "arrowup") ? (v.kind === "bus" ? 310 : 390) : down("s", "arrowdown") ? -300 : 0;
      v.speed += accel * dt;
      v.speed *= Math.pow(down(" ") ? .86 : .989, dt * 60);
      const maxSpeed = v.kind === "bus" ? 370 : v.kind === "van" ? 440 : 540;
      v.speed = Math.max(-165, Math.min(maxSpeed, v.speed));
      const steer = (down("d", "arrowright") ? 1 : 0) - (down("a", "arrowleft") ? 1 : 0);
      if (Math.abs(v.speed) > 7) v.angle += steer * (v.kind === "bus" ? 1.55 : 2.05) * dt * Math.sign(v.speed) * Math.min(1, Math.abs(v.speed) / 105);
      const nx = v.x + Math.cos(v.angle) * v.speed * dt, ny = v.y + Math.sin(v.angle) * v.speed * dt;
      if (!isBlocked(nx, ny, v.kind === "bus" ? 18 : 14)) { v.x = nx; v.y = ny; }
      else { v.speed *= -.18; toastTimer = Math.max(toastTimer, .35); }
      // A little give when clipping another road user.
      for (const other of traffic) {
        if (other === v) continue;
        if (Math.hypot(v.x - other.x, v.y - other.y) < 25) { v.speed *= -.42; other.speed *= .35; break; }
      }
      player.x = v.x; player.y = v.y; player.angle = v.angle;
    }

    for (const v of traffic) {
      if (v === player.vehicle || v.own) continue;
      if (v.stopped > 0) { v.stopped -= dt; continue; }
      const distance = nextJunction(v);
      let desired = v.kind === "bus" ? 54 : v.kind === "van" ? 75 : 88;
      if (distance !== null && distance < 54 && !trafficIsGreen(v.axis)) desired = distance < 27 ? 0 : 25;
      if (v.speed > desired) v.speed = Math.max(desired, v.speed - 170 * dt);
      else v.speed = Math.min(desired, v.speed + 35 * dt);
      if (v.axis === "h") {
        v.x += v.speed * v.dir * dt;
        if (v.x > WORLD.w + 55) v.x = -48;
        if (v.x < -55) v.x = WORLD.w + 48;
      } else {
        v.y += v.speed * v.dir * dt;
        if (v.y > WORLD.h + 55) v.y = -48;
        if (v.y < -55) v.y = WORLD.h + 48;
      }
    }
    for (const person of pedestrians) {
      person.turn -= dt;
      if (person.turn <= 0) { person.angle += between(-1.55, 1.55); person.turn = between(1, 4); }
      const nx = person.x + Math.cos(person.angle) * person.speed * dt;
      const ny = person.y + Math.sin(person.angle) * person.speed * dt;
      if (!isBlocked(nx, ny, 6)) { person.x = nx; person.y = ny; }
      else person.angle += Math.PI * .72;
    }
    const follow = player.vehicle || player;
    camera.x += (follow.x - width / 2 - camera.x) * Math.min(1, dt * 5);
    camera.y += (follow.y - height / 2 - camera.y) * Math.min(1, dt * 5);
    camera.x = Math.max(0, Math.min(WORLD.w - width, camera.x));
    camera.y = Math.max(0, Math.min(WORLD.h - height, camera.y));
    if (toastTimer > 0) { toastTimer -= dt; if (toastTimer <= 0) ui.toast.classList.remove("show"); }
    if (rain) {
      while (particles.length < 125) particles.push({ x: Math.random() * width, y: Math.random() * height, speed: between(380, 640), drift: between(-130, -70) });
      for (const p of particles) { p.x += p.drift * dt; p.y += p.speed * dt; if (p.y > height + 15) { p.y = -15; p.x = Math.random() * width; } }
    } else particles.length = 0;
  }

  function roundedRect(c, x, y, w, h, r) {
    c.beginPath(); c.roundRect(x, y, w, h, r);
  }
  function drawRoads() {
    ctx.fillStyle = "#343c40";
    for (const x of roadX) ctx.fillRect(x - WORLD.road / 2, 0, WORLD.road, WORLD.h);
    for (const y of roadY) ctx.fillRect(0, y - WORLD.road / 2, WORLD.w, WORLD.road);
    // Kerbs and the UK double-yellow parking restrictions.
    ctx.strokeStyle = "#a6a69a"; ctx.lineWidth = 3;
    for (const x of roadX) {
      ctx.beginPath(); ctx.moveTo(x - WORLD.road / 2 + 3, 0); ctx.lineTo(x - WORLD.road / 2 + 3, WORLD.h);
      ctx.moveTo(x + WORLD.road / 2 - 3, 0); ctx.lineTo(x + WORLD.road / 2 - 3, WORLD.h); ctx.stroke();
      ctx.strokeStyle = "#d5b94f"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x - WORLD.road / 2 + 9, 0); ctx.lineTo(x - WORLD.road / 2 + 9, WORLD.h);
      ctx.moveTo(x + WORLD.road / 2 - 9, 0); ctx.lineTo(x + WORLD.road / 2 - 9, WORLD.h); ctx.stroke();
      ctx.strokeStyle = "#a6a69a"; ctx.lineWidth = 3;
    }
    for (const y of roadY) {
      ctx.beginPath(); ctx.moveTo(0, y - WORLD.road / 2 + 3); ctx.lineTo(WORLD.w, y - WORLD.road / 2 + 3);
      ctx.moveTo(0, y + WORLD.road / 2 - 3); ctx.lineTo(WORLD.w, y + WORLD.road / 2 - 3); ctx.stroke();
      ctx.strokeStyle = "#d5b94f"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, y - WORLD.road / 2 + 9); ctx.lineTo(WORLD.w, y - WORLD.road / 2 + 9);
      ctx.moveTo(0, y + WORLD.road / 2 - 9); ctx.lineTo(WORLD.w, y + WORLD.road / 2 - 9); ctx.stroke();
      ctx.strokeStyle = "#a6a69a"; ctx.lineWidth = 3;
    }
    // Broken centre lines, lane guides and stop bars.
    ctx.setLineDash([20, 22]); ctx.lineWidth = 2; ctx.strokeStyle = "#e1dfc5a8";
    for (const x of roadX) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, WORLD.h); ctx.stroke(); }
    for (const y of roadY) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(WORLD.w, y); ctx.stroke(); }
    ctx.setLineDash([]);
    ctx.fillStyle = "#ece9d5c9";
    for (const x of roadX) for (const y of roadY) {
      for (let i = 0; i < 7; i++) {
        ctx.fillRect(x - 64 + i * 8, y - 62, 4, 25);
        ctx.fillRect(x + 8 + i * 8, y + 37, 4, 25);
        ctx.fillRect(x - 62, y + 8 + i * 8, 25, 4);
        ctx.fillRect(x + 37, y - 64 + i * 8, 25, 4);
      }
      ctx.fillRect(x - 66, y - 35, 25, 3); ctx.fillRect(x + 41, y + 32, 25, 3);
    }
    // Road names: painted in restrained, local-authority lettering.
    ctx.save(); ctx.fillStyle = "#d0d0bd68"; ctx.font = "800 10px system-ui"; ctx.textAlign = "center";
    for (const y of roadY) ctx.fillText("A 6142  ·  NORTHBRIDGE RING", 1475, y - 45);
    for (const x of roadX) { ctx.save(); ctx.translate(x + 46, 1280); ctx.rotate(-Math.PI / 2); ctx.fillText("STATION ROAD", 0, 0); ctx.restore(); }
    ctx.restore();
  }
  function drawGround() {
    ctx.fillStyle = "#68785d"; ctx.fillRect(0, 0, WORLD.w, WORLD.h);
    // Fine flecks make the grass, yards and concrete less flat.
    ctx.fillStyle = "#ffffff08";
    for (let i = 0; i < 850; i++) ctx.fillRect((i * 173) % WORLD.w, (i * 97) % WORLD.h, 2, 2);
    for (const b of blocks) {
      ctx.fillStyle = "#777b68"; ctx.fillRect(b.x, b.y, b.w, b.h);
      ctx.fillStyle = "#aaa590"; ctx.fillRect(b.x + 4, b.y + 4, b.w - 8, b.h - 8);
      ctx.fillStyle = b.type === "park" || b.type === "sports" ? "#78946d" : b.type === "canal" || b.type === "riverside" ? "#71846d" : "#6c8063";
      ctx.fillRect(b.x + 11, b.y + 11, b.w - 22, b.h - 22);
      if (b.type === "canal") {
        ctx.fillStyle = "#4c8790"; ctx.fillRect(b.x + b.w * .43, b.y + 8, b.w * .14, b.h - 16);
        ctx.fillStyle = "#a8c7c0"; ctx.fillRect(b.x + b.w * .39, b.y + 8, 4, b.h - 16); ctx.fillRect(b.x + b.w * .61, b.y + 8, 4, b.h - 16);
        ctx.fillStyle = "#c0b28f"; ctx.fillRect(b.x + b.w * .34, b.y + b.h * .48, b.w * .32, 24);
      }
      if (b.type === "riverside") {
        ctx.fillStyle = "#528997"; ctx.fillRect(b.x + b.w * .73, b.y + 5, b.w * .23, b.h - 10);
        ctx.fillStyle = "#b6aa8e"; ctx.fillRect(b.x + b.w * .68, b.y + 5, 9, b.h - 10);
        ctx.fillStyle = "#d2c7ab"; ctx.fillRect(b.x + 25, b.y + b.h * .45, b.w * .62, 12);
      }
      if (b.type === "sports") {
        ctx.fillStyle = "#56804d"; ctx.fillRect(b.x + 24, b.y + 126, b.w - 48, b.h - 150);
        ctx.strokeStyle = "#dce2c5"; ctx.lineWidth = 2; ctx.strokeRect(b.x + 38, b.y + 140, b.w - 76, b.h - 178);
        ctx.beginPath(); ctx.moveTo(b.x + b.w / 2, b.y + 140); ctx.lineTo(b.x + b.w / 2, b.y + b.h - 38); ctx.stroke();
        ctx.beginPath(); ctx.arc(b.x + b.w / 2, b.y + b.h / 2 + 48, 31, 0, Math.PI * 2); ctx.stroke();
      }
      if (b.type === "park") {
        // Meandering tan footpaths, a duck pond and a bandstand.
        ctx.strokeStyle = "#c5b895"; ctx.lineWidth = 17; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(b.x + 30, b.y + b.h * .72); ctx.quadraticCurveTo(b.x + b.w * .38, b.y + b.h * .35, b.x + b.w - 30, b.y + b.h * .28); ctx.stroke();
        ctx.fillStyle = "#528f9d"; ctx.beginPath(); ctx.ellipse(b.x + b.w * .72, b.y + b.h * .69, 50, 27, -.2, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#c6d2b6"; ctx.lineWidth = 3; ctx.stroke();
        ctx.fillStyle = "#ded1ae"; ctx.beginPath(); ctx.arc(b.x + b.w * .3, b.y + b.h * .33, 25, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#59615b"; ctx.fillRect(b.x + b.w * .3 - 3, b.y + b.h * .33 - 20, 6, 40);
      }
      if (b.label) {
        ctx.fillStyle = "#e8e8d3a6"; ctx.font = "900 10px system-ui"; ctx.textAlign = "center";
        ctx.fillText(b.label, b.x + b.w / 2, b.y + 19);
      }
    }
    drawRoads();
  }
  function drawBuilding(b) {
    // Soft shadow and a slightly raised perimeter give each roof a readable silhouette.
    ctx.fillStyle = "#0004"; ctx.fillRect(b.x + 8, b.y + 10, b.w, b.h);
    ctx.fillStyle = "#676a63"; ctx.fillRect(b.x - 3, b.y - 3, b.w + 6, b.h + 6);
    ctx.fillStyle = b.wall; ctx.fillRect(b.x, b.y, b.w, b.h);
    ctx.fillStyle = b.roof; ctx.fillRect(b.x + 6, b.y + 6, b.w - 12, b.h - 12);
    ctx.fillStyle = "#ffffff13"; ctx.fillRect(b.x + 8, b.y + 8, b.w - 16, 3);
    // Roof equipment, access hatches and vents.
    ctx.fillStyle = "#d1c8ae55"; ctx.fillRect(b.x + 13, b.y + 13, Math.max(14, b.w * .2), 7);
    ctx.fillStyle = "#303b3e66"; ctx.fillRect(b.x + b.w * .68, b.y + 12, Math.max(12, b.w * .19), Math.max(12, b.h * .18));
    ctx.fillStyle = "#9a9b8f"; ctx.fillRect(b.x + b.w * .45, b.y + b.h * .48, 13, 10);
    const vents = Math.max(2, Math.floor(b.w / 36));
    for (let i = 0; i < vents; i++) {
      const xx = b.x + 12 + i * (b.w - 24) / vents;
      ctx.fillStyle = "#b8b7a8"; ctx.fillRect(xx, b.y + b.h - 11, 9, 5);
      ctx.fillStyle = "#41494a"; ctx.fillRect(xx + 1, b.y + b.h - 12, 7, 2);
    }
    if (b.type === "tower") {
      ctx.strokeStyle = "#9b9b8b"; ctx.lineWidth = 2;
      for (let xx = b.x + 18; xx < b.x + b.w - 10; xx += 25) { ctx.beginPath(); ctx.moveTo(xx, b.y + 9); ctx.lineTo(xx, b.y + b.h - 9); ctx.stroke(); }
      ctx.fillStyle = "#d4c4a2"; ctx.fillRect(b.x + 12, b.y + b.h - 18, b.w - 24, 8);
    }
    if (b.type === "shop" || b.type === "station") {
      // Shopfronts, awnings and windows face the pavement at the lower edge.
      ctx.fillStyle = "#dfd1ae"; ctx.fillRect(b.x + b.w * .17, b.y + b.h - 6, b.w * .66, 6);
      ctx.fillStyle = "#41625f"; ctx.fillRect(b.x + b.w * .2, b.y + b.h - 19, b.w * .6, 11);
      ctx.fillStyle = "#d8e0d6"; ctx.fillRect(b.x + b.w * .48, b.y + b.h - 19, 2, 11);
      if (b.label) {
        ctx.fillStyle = "#e7dfc7"; ctx.font = "900 7px system-ui"; ctx.textAlign = "center";
        ctx.fillText(b.label, b.x + b.w / 2, b.y + b.h - 23);
      }
    }
    if (b.type === "industrial") {
      ctx.fillStyle = "#3b484b"; ctx.fillRect(b.x + b.w * .18, b.y + b.h - 30, b.w * .64, 25);
      ctx.fillStyle = "#889391"; ctx.fillRect(b.x + b.w * .2, b.y + b.h - 28, b.w * .6, 3);
    }
  }
  function drawTree(t) {
    ctx.fillStyle = "#0003"; ctx.beginPath(); ctx.ellipse(t.x + 5, t.y + 9, 11 * t.s, 7 * t.s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#584938"; ctx.fillRect(t.x - 2 * t.s, t.y - 1 * t.s, 4 * t.s, 12 * t.s);
    ctx.fillStyle = t.shade; ctx.beginPath(); ctx.arc(t.x, t.y, 10 * t.s, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ffffff18"; ctx.beginPath(); ctx.arc(t.x - 3 * t.s, t.y - 4 * t.s, 5.5 * t.s, 0, Math.PI * 2); ctx.fill();
  }
  function drawProp(p, night) {
    if (p.type === "lamp") {
      ctx.fillStyle = "#414b4b"; ctx.fillRect(p.x - 2, p.y - 12, 4, 25);
      ctx.fillStyle = "#c3c0a9"; ctx.fillRect(p.x - 6, p.y - 14, 12, 4);
      if (night > .22) { const g = ctx.createRadialGradient(p.x, p.y - 9, 1, p.x, p.y - 9, 48); g.addColorStop(0, "#ffe5a02b"); g.addColorStop(1, "#ffe5a000"); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y - 9, 48, 0, Math.PI * 2); ctx.fill(); }
    } else if (p.type === "bin") {
      ctx.fillStyle = "#3d5653"; roundedRect(ctx, p.x - 5, p.y - 7, 10, 14, 2); ctx.fill(); ctx.fillStyle = "#a6aaa0"; ctx.fillRect(p.x - 6, p.y - 8, 12, 3);
    } else if (p.type === "bench") {
      ctx.fillStyle = "#66523d"; ctx.fillRect(p.x - 13, p.y - 4, 26, 8); ctx.fillStyle = "#c2b18f"; ctx.fillRect(p.x - 13, p.y - 5, 26, 3);
    } else if (p.type === "busstop") {
      ctx.fillStyle = "#394b4c"; ctx.fillRect(p.x - 1, p.y - 16, 3, 30); ctx.fillStyle = "#d9d5bf"; ctx.fillRect(p.x - 8, p.y - 17, 17, 10); ctx.fillStyle = "#5c8e91"; ctx.font = "900 9px system-ui"; ctx.textAlign = "center"; ctx.fillText("BUS", p.x, p.y - 9);
      ctx.fillStyle = "#65736e"; ctx.fillRect(p.x - 12, p.y + 8, 24, 3);
    } else if (p.type === "phonebox") {
      ctx.fillStyle = "#8e3029"; roundedRect(ctx, p.x - 7, p.y - 13, 14, 26, 2); ctx.fill(); ctx.fillStyle = "#d8d2b4"; ctx.fillRect(p.x - 4, p.y - 10, 8, 11); ctx.fillStyle = "#263b3b"; ctx.fillRect(p.x - 3, p.y - 8, 6, 7);
    } else if (p.type === "postbox") {
      ctx.fillStyle = "#9c3329"; roundedRect(ctx, p.x - 5, p.y - 8, 10, 16, 5); ctx.fill(); ctx.fillStyle = "#e8d6b8"; ctx.fillRect(p.x - 3, p.y - 3, 6, 2);
    } else if (p.type === "stall") {
      ctx.fillStyle = "#665747"; ctx.fillRect(p.x - 25, p.y - 13, 50, 25); ctx.fillStyle = p.color; ctx.fillRect(p.x - 25, p.y - 13, 50, 7); for (let i = 0; i < 5; i++) { ctx.fillStyle = "#eee1c4"; ctx.fillRect(p.x - 25 + i * 10, p.y - 13, 5, 7); }
    } else if (p.type === "boat") {
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.angle); ctx.fillStyle = "#3c4644"; ctx.beginPath(); ctx.moveTo(-39, -8); ctx.lineTo(30, -8); ctx.lineTo(40, 0); ctx.lineTo(30, 8); ctx.lineTo(-39, 8); ctx.closePath(); ctx.fill(); ctx.fillStyle = "#9b473c"; ctx.fillRect(-15, -5, 27, 10); ctx.restore();
    }
  }
  function drawCar(v) {
    ctx.save(); ctx.translate(v.x, v.y); ctx.rotate(v.angle);
    const w = v.w, h = v.h;
    ctx.fillStyle = "#0005"; roundedRect(ctx, -w / 2 + 3, -h / 2 + 4, w, h, 5); ctx.fill();
    ctx.fillStyle = "#202b2f"; roundedRect(ctx, -w / 2, -h / 2, w, h, 5); ctx.fill();
    ctx.fillStyle = v.color; roundedRect(ctx, -w / 2 + 1, -h / 2 + 1, w - 2, h - 2, 5); ctx.fill();
    ctx.fillStyle = "#293b40"; roundedRect(ctx, -w * .14, -h * .39, w * .37, h * .78, 4); ctx.fill();
    ctx.fillStyle = "#a9c2c0"; ctx.fillRect(-w * .1, -h * .35, w * .29, h * .29);
    ctx.fillStyle = "#819c9e"; ctx.fillRect(-w * .1, h * .08, w * .29, h * .27);
    ctx.fillStyle = "#f3e6bc"; ctx.fillRect(w / 2 - 4, -h * .34, 3, 4); ctx.fillRect(w / 2 - 4, h * .14, 3, 4);
    ctx.fillStyle = "#ba4438"; ctx.fillRect(-w / 2 + 1, -h * .34, 3, 4); ctx.fillRect(-w / 2 + 1, h * .14, 3, 4);
    ctx.fillStyle = "#23292b"; ctx.fillRect(-w * .31, -h / 2 - 1, 8, 3); ctx.fillRect(w * .15, -h / 2 - 1, 8, 3); ctx.fillRect(-w * .31, h / 2 - 2, 8, 3); ctx.fillRect(w * .15, h / 2 - 2, 8, 3);
    if (v.kind === "bus") { ctx.fillStyle = "#d4d3bd"; ctx.fillRect(-w * .38, -h * .32, w * .68, 4); ctx.fillStyle = "#e0d8bf"; ctx.font = "900 6px system-ui"; ctx.fillText("NORTHBRIDGE", -w * .34, 2); }
    ctx.restore();
  }
  function drawPedestrian(p) {
    ctx.fillStyle = "#0004"; ctx.beginPath(); ctx.ellipse(p.x + 2, p.y + 4, 5, 3, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = p.coat; roundedRect(ctx, p.x - 4, p.y - 2, 8, 9, 3); ctx.fill();
    ctx.fillStyle = "#d5ac8b"; ctx.beginPath(); ctx.arc(p.x, p.y - 5, 3.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#263538"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(p.x - 2, p.y + 6); ctx.lineTo(p.x - 3, p.y + 10); ctx.moveTo(p.x + 2, p.y + 6); ctx.lineTo(p.x + 3, p.y + 10); ctx.stroke();
  }
  function drawPlayer() {
    if (player.vehicle) return;
    ctx.save(); ctx.translate(player.x, player.y); ctx.rotate(player.angle);
    ctx.fillStyle = "#0005"; ctx.beginPath(); ctx.ellipse(2, 5, 9, 5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#e2e9d9"; roundedRect(ctx, -6, -7, 12, 15, 4); ctx.fill();
    ctx.fillStyle = "#24363a"; ctx.fillRect(-5, 2, 4, 5); ctx.fillRect(2, 2, 4, 5);
    ctx.fillStyle = "#d9ad8b"; ctx.beginPath(); ctx.arc(0, -7, 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#594334"; ctx.beginPath(); ctx.arc(0, -9, 4, Math.PI, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  function drawTrafficLights() {
    const phase = elapsed % 14, horizontalGreen = phase < 6.2;
    for (const light of trafficLights) {
      const x = light.x + 73, y = light.y - 70;
      ctx.fillStyle = "#283334"; ctx.fillRect(x - 4, y - 13, 8, 25);
      ctx.fillStyle = horizontalGreen ? "#67b77a" : "#a84439"; ctx.beginPath(); ctx.arc(x, y - 7, 3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = !horizontalGreen ? "#67b77a" : "#a84439"; ctx.beginPath(); ctx.arc(x, y + 3, 3, 0, Math.PI * 2); ctx.fill();
    }
  }
  function drawMarkers() {
    for (const p of points) if (p.kind === "job") {
      ctx.fillStyle = "#bde477"; ctx.beginPath(); ctx.arc(p.x, p.y, 8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#26352c"; ctx.font = "900 10px system-ui"; ctx.textAlign = "center"; ctx.fillText("£", p.x, p.y + 4);
    }
    for (const c of postcards) if (!c.found) {
      const pulse = 7 + Math.sin(elapsed * 3 + c.x) * 2;
      ctx.strokeStyle = "#f0d99b"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(c.x, c.y, pulse, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = "#f0d99b"; ctx.beginPath(); ctx.arc(c.x, c.y, 3, 0, Math.PI * 2); ctx.fill();
    }
    if (mission) {
      ctx.strokeStyle = "#bde477"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(mission.x, mission.y, 18 + Math.sin(elapsed * 4) * 3, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = "#bde477"; ctx.font = "900 10px system-ui"; ctx.textAlign = "center"; ctx.fillText("DROP", mission.x, mission.y - 27);
    }
  }
  function drawLightsAndRain(night) {
    if (night > .02) {
      ctx.fillStyle = "rgba(11,22,40," + Math.min(.56, night) + ")";
      ctx.fillRect(0, 0, width, height);
    }
    if (rain) {
      ctx.strokeStyle = "#c3d9e044"; ctx.lineWidth = 1;
      ctx.beginPath();
      for (const p of particles) { ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - 5, p.y + 13); }
      ctx.stroke();
    }
  }
  function drawMinimap() {
    const mw = mini.width, mh = mini.height, sx = mw / WORLD.w, sy = mh / WORLD.h;
    mctx.clearRect(0, 0, mw, mh); mctx.fillStyle = "#53694f"; mctx.fillRect(0, 0, mw, mh);
    for (const b of blocks) {
      mctx.fillStyle = b.type === "park" ? "#80a875" : b.type === "canal" || b.type === "riverside" ? "#6a9690" : "#7e856f";
      mctx.fillRect(b.x * sx, b.y * sy, b.w * sx, b.h * sy);
    }
    mctx.fillStyle = "#343d41";
    for (const x of roadX) mctx.fillRect((x - WORLD.road / 2) * sx, 0, WORLD.road * sx, mh);
    for (const y of roadY) mctx.fillRect(0, (y - WORLD.road / 2) * sy, mw, WORLD.road * sy);
    for (const p of points) if (p.kind === "job") { mctx.fillStyle = "#bde477"; mctx.beginPath(); mctx.arc(p.x * sx, p.y * sy, 3, 0, Math.PI * 2); mctx.fill(); }
    for (const c of postcards) if (!c.found) { mctx.fillStyle = "#f0d99b"; mctx.fillRect(c.x * sx - 2, c.y * sy - 2, 4, 4); }
    if (mission) { mctx.fillStyle = "#bde477"; mctx.beginPath(); mctx.arc(mission.x * sx, mission.y * sy, 5, 0, Math.PI * 2); mctx.fill(); }
    const p = player.vehicle || player;
    mctx.fillStyle = "#fff"; mctx.beginPath(); mctx.arc(p.x * sx, p.y * sy, 5, 0, Math.PI * 2); mctx.fill();
    mctx.strokeStyle = "#1b2425"; mctx.lineWidth = 2; mctx.stroke();
  }
  function districtAt(x, y) {
    let best = "NORTHBRIDGE", distance = Infinity;
    for (const b of blocks) {
      const d = Math.hypot(x - (b.x + b.w / 2), y - (b.y + b.h / 2));
      if (d < distance) { distance = d; best = b.label; }
    }
    return best;
  }
  function updateHud() {
    const p = player.vehicle || player;
    ui.district.textContent = districtAt(p.x, p.y);
    ui.cash.textContent = "£" + cash;
    ui.mode.textContent = player.vehicle ? (player.vehicle.kind === "bus" ? "IN THE BUS" : "DRIVING") : "ON FOOT";
    ui.speed.textContent = player.vehicle ? Math.round(Math.abs(player.vehicle.speed) * .17) + " mph" : "0 mph";
    ui.deliveries.textContent = String(deliveries);
    const hour = Math.floor(gameHour), minute = Math.floor((gameHour % 1) * 60);
    const pad = n => String(n).padStart(2, "0");
    ui.clock.textContent = "MON " + pad(hour) + ":" + pad(minute) + " · " + (hour < 6 || hour > 20 ? "NIGHT" : hour < 11 ? "MORNING" : hour < 17 ? "DAYTIME" : "EVENING");
    weatherLabel.textContent = rain ? "☂ RAIN OVER NORTHBRIDGE" : (hour < 6 || hour > 20 ? "☾ CLEAR NIGHT" : "☀ CLEAR SKIES");
    const nearest = nearestPoint(p.x, p.y, 112);
    const collectible = postcards.find(c => !c.found && Math.hypot(c.x - p.x, c.y - p.y) < 58);
    let prompt = player.vehicle
      ? '<span class="key">WASD</span> Drive <span class="key">E</span> Exit <span class="key">SPACE</span> Handbrake'
      : '<span class="key">WASD</span> Move <span class="key">SHIFT</span> Sprint <span class="key">E</span> Enter car';
    if (nearest) prompt += ' <span style="opacity:.45">·</span> <span class="key">F</span> ' + (nearest.kind === "job" ? "Take a job" : "Look around");
    if (mission && Math.hypot(mission.x - p.x, mission.y - p.y) < 115) prompt += ' <span style="opacity:.45">·</span> <span class="key">F</span> Deliver parcel';
    if (collectible) prompt += ' <span style="opacity:.45">·</span> <span class="key">F</span> Collect postcard';
    ui.prompt.innerHTML = prompt;
    if (mission) {
      const d = Math.round(Math.hypot(mission.x - p.x, mission.y - p.y));
      objectiveText.textContent = "DELIVER TO " + mission.name.toUpperCase() + " · " + d + " M AWAY";
      objectiveBar.style.width = Math.max(0, Math.min(100, 100 - d / 34)) + "%";
    } else {
      objectiveText.textContent = "FREE ROAM · " + postcards.filter(c => c.found).length + "/" + postcards.length + " POSTCARDS FOUND · TAKE A JOB AT A £ MARKER";
      objectiveBar.style.width = (postcards.filter(c => c.found).length / postcards.length * 100) + "%";
    }
  }

  function render() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    ctx.save();
    ctx.translate(-Math.round(camera.x), -Math.round(camera.y));
    drawGround();
    const night = Math.max(0, Math.min(.52, gameHour < 6 ? .52 - gameHour * .065 : gameHour > 19 ? (gameHour - 19) * .1 : 0));
    for (const b of buildings) if (b.x > camera.x - 170 && b.x < camera.x + width + 170 && b.y > camera.y - 170 && b.y < camera.y + height + 170) drawBuilding(b);
    for (const t of trees) if (t.x > camera.x - 30 && t.x < camera.x + width + 30 && t.y > camera.y - 30 && t.y < camera.y + height + 30) drawTree(t);
    for (const p of props) if (p.x > camera.x - 60 && p.x < camera.x + width + 60 && p.y > camera.y - 60 && p.y < camera.y + height + 60) drawProp(p, night);
    drawMarkers();
    for (const p of pedestrians) if (p.x > camera.x - 20 && p.x < camera.x + width + 20 && p.y > camera.y - 20 && p.y < camera.y + height + 20) drawPedestrian(p);
    for (const v of traffic) if (v.x > camera.x - 90 && v.x < camera.x + width + 90 && v.y > camera.y - 90 && v.y < camera.y + height + 90) drawCar(v);
    drawCar(ownCar);
    drawPlayer();
    drawTrafficLights();
    ctx.restore();
    drawLightsAndRain(night);
    drawMinimap();
    updateHud();
  }

  function frame(now) {
    const dt = Math.min(.04, Math.max(0, (now - last) / 1000 || 0));
    last = now;
    if (started && !paused) update(dt);
    render();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();