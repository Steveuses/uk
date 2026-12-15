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
  const camera = { x: 0, y: 0, vx: 0, vy: 0 };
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
  const skidMarks = [];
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
    addPoint(1030, 490, "The Copper Kettle", "cafe", "A cosy corner café. Mo knows everybody in Northbridge, and the tea is legendary.", true);
    addPoint(2025, 985, "Northbridge Leisure", "arcade", "A slightly tired arcade with a surprisingly good milkshake machine.", true);
    addPoint(480, 1515, "Canal View Stores", "shop", "A little shop that sells absolutely everything. The owner keeps a jar of dog biscuits by the till.", true);
    addPoint(2530, 2030, "Riverside Motors", "garage", "MOTs, tyres, repairs and questionable air fresheners.", true);
    addPoint(1115, 500, "Courier Job Board", "job", "The board is covered in local delivery requests. Press F to take one.");
    addPoint(350, 310, "Your Flat", "home", "Your little place on Millbank. It is not much, but it is yours.");
    addPostcard(1145, 390, "The Copper Kettle");
    addPostcard(2125, 900, "Northbridge Leisure");
    addPostcard(2630, 2115, "Riverside Motors");
    addPostcard(550, 1430, "Canal View Stores");
    // Bus stops, post boxes, phone boxes and crossings give the streets a UK identity.
    for (const [x, y] of [[760, 630], [1260, 1120], [1760, 1620], [2260, 630], [260, 1620], [1260, 2120]]) {
      props.push({ type: "busstop", x: x - 50, y: y + 62 });
    }
    props.push({ type: "phonebox", x: 715, y: 635 }, { type: "postbox", x: 815, y: 630 });
    props.push({ type: "phonebox", x: 1300, y: 1660 }, { type: "postbox", x: 1340, y: 1660 });
    for (const x of roadX) for (const y of roadY) trafficLights.push({ x, y });
  }
  buildCity();

  const player = { x: 340, y: 300, angle: 0, vehicle: null, stamina: 100, vx: 0, vy: 0, walkPhase: 0 };
  const ownCar = { x: 420, y: 300, angle: -Math.PI / 2, speed: 0, vx: 0, vy: 0, impactCooldown: 0, color: "#4d9ac6", kind: "hatchback", w: 41, h: 22, own: true, stopped: 0 };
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
        coat: choose(["#b26f52", "#55798c", "#9d9a80", "#77617b", "#d2c9b1", "#384d4d"]),
        vx: 0, vy: 0, down: 0, invulnerable: 0, hitCooldown: 0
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
    if (k === "escape" && started) {
      if (currentInterior) closeInterior();
      else if (overlay) closeInfo();
      else togglePause();
    }
    if (k === "e" && started && !paused) { if (currentInterior) closeInterior(); else toggleVehicle(); }
    if (k === "f" && started && !paused && !currentInterior && !overlay) interact();
    if (k === "m" && started && !paused) { if(overlay==="map") closeInfo(); else showInfo("map"); }
    if (k === "j" && started && !paused) { if(overlay==="journal") closeInfo(); else showInfo("journal"); }
    if (k === "h" && started && !paused) { if(overlay==="help") closeInfo(); else showInfo("help"); }
    if (k === "r" && started && !paused) { rain = !rain; toast(rain ? "Rain rolling in over Northbridge." : "The rain has cleared."); playSound(520,.06); }
  });
  addEventListener("keyup", e => keys.delete(e.key.toLowerCase()));
  addEventListener("blur", () => keys.clear());
  const down = (...names) => names.some(n => keys.has(n));

  const campaign = [
    { title:"A Friendly Face", target:"The Copper Kettle", x:1030, y:490, detail:"Head into the Copper Kettle and say hello to Mo. It has been a while since you were in the city centre.", reward:0, line:"Mo: Look who it is! Northbridge has missed you. The place is changing, but the people are still the same." },
    { title:"A Small Favour", target:"Canal View Stores", x:480, y:1515, detail:"Mo has a parcel for the owner of Canal View Stores. Take it across town and lend a hand.", reward:120, line:"Mo: Knew I could count on you. The shopkeeper says thanks — and the whole street has heard you are back." },
    { title:"The Station Clock", target:"Northbridge Central", x:2010, y:1582, detail:"Meet railway volunteer Arthur by the old station clock. He has an idea for bringing people together.", reward:130, line:"Arthur: The station used to be the beating heart of this town. Maybe it can be again. Start by showing up." },
    { title:"Market Day", target:"Market Square", x:1010, y:495, detail:"The traders are short-handed. Visit the market and help get the square ready for the weekend.", reward:140, line:"Market trader: That's the spirit. A town is its people, not the signs over the shops." },
    { title:"A Greener Northbridge", target:"Victoria Gardens", x:1510, y:970, detail:"The volunteers at Victoria Gardens need another pair of hands. Go and check in with them.", reward:150, line:"Volunteer: Look at this place. A few neighbours, a few hours and a lot of pride. Thank you." },
    { title:"A Lift for Len", target:"Riverside Motors", x:2526, y:2030, detail:"Len at Riverside Motors has been keeping an old community van alive. Drop by and see what he needs.", reward:160, line:"Len: She's not pretty, but she gets there. You've helped more than you know. Take this for the road." },
    { title:"The Last Letter", target:"Northbridge Central", x:2010, y:1582, detail:"One last trip to the station. The community has left something there for you.", reward:250, line:"Arthur: This is from everyone. Northbridge is better with you in it. Welcome home." }
  ];
  let cash=250,deliveries=0,mission=null,started=false,paused=false;
  let campaignStep=0,campaignComplete=false,reputation=0,engineLevel=0,visitedDistricts=new Set();
  let carHealth=100,food=0,currentInterior=null,overlay=null,soundOn=true,audioContext=null;
  let toastTimer=0,rain=false,elapsed=0,gameHour=9.7,last=0,lastAutosave=0,particles=[];
  try {
    const saved = JSON.parse(localStorage.getItem("northbridge-save") || "null");
    if (saved && Number.isFinite(saved.x) && Number.isFinite(saved.y)) {
      player.x = saved.x; player.y = saved.y;
      cash=Number.isFinite(Number(saved.cash))?Number(saved.cash):250;deliveries=Number(saved.deliveries)||0;
      campaignStep=Math.max(0,Math.min(campaign.length,Number(saved.campaignStep)||0));campaignComplete=!!saved.campaignComplete||campaignStep>=campaign.length;
      reputation=Number(saved.reputation)||0;engineLevel=Math.max(0,Math.min(2,Number(saved.engineLevel)||0));carHealth=Math.max(0,Math.min(100,Number.isFinite(Number(saved.carHealth))?Number(saved.carHealth):100));
      if(Array.isArray(saved.postcards))postcards.forEach((card,i)=>{card.found=saved.postcards.includes(i);});if(Array.isArray(saved.visitedDistricts))visitedDistricts=new Set(saved.visitedDistricts);
      if(saved.car&&Number.isFinite(saved.car.x)&&Number.isFinite(saved.car.y)){ownCar.x=saved.car.x;ownCar.y=saved.car.y;ownCar.angle=Number(saved.car.angle)||ownCar.angle;ownCar.color=saved.car.color||ownCar.color;ownCar.kind=saved.car.kind||ownCar.kind;}
    }
  } catch (_) {}

  // Small extra HUD elements are injected so this file also stays compatible
  // with the original, minimal HTML page.
  const hudStyle = document.createElement("style");
  hudStyle.textContent = `
    #interiorPanel,#infoPanel{position:fixed;inset:0;z-index:30;display:none;align-items:center;justify-content:center;padding:16px;background:#071116cc;backdrop-filter:blur(9px)}
    #interiorPanel.show,#infoPanel.show{display:flex}
    .roomCard,.infoCard{width:min(660px,96vw);max-height:92vh;overflow:auto;padding:20px;border:1px solid #dce8df28;border-radius:17px;background:linear-gradient(145deg,#18282d,#0b171c);box-shadow:0 25px 90px #0009}
    .roomCard h2,.infoCard h2{font-size:clamp(24px,4vw,38px);letter-spacing:-.04em;margin:7px 0 5px}
    .roomCard p,.infoCard p{color:#b9c8c0;font-size:12px;line-height:1.65}
    #roomCanvas{width:100%;height:auto;display:block;margin:14px 0;border-radius:10px;border:1px solid #ffffff18;background:#34413c}
    #roomActions{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:12px 0}
    .gameAction{padding:12px;border-radius:9px;background:#25373b;color:#edf4ed;border:1px solid #ffffff20;text-align:left;font-weight:800;font-size:11px}
    .gameAction small{display:block;color:#9eb0a8;font-size:9px;font-weight:500;margin-top:4px}
    .gameAction.primary{background:#bde477;color:#1a2a23}.gameAction.primary small{color:#40533c}
    .panelClose{width:100%;padding:11px;border-radius:9px;background:#ffffff12;color:#e6eee8;font-weight:900}
    #infoText{white-space:pre-line}.infoRow{display:flex;justify-content:space-between;gap:14px;border-bottom:1px solid #ffffff14;padding:9px 0;font-size:11px;color:#c5d2ca}.infoRow b{color:#f2f4ed}
    #menuActions{display:flex;gap:7px;flex-wrap:wrap;margin-top:10px}#menuActions button{flex:1;min-width:100px;padding:9px 10px;border-radius:7px;background:#ffffff12;color:#e9f0e8;font-size:9px;font-weight:900}#menuActions button:hover{background:#ffffff22}
    @media(max-width:650px){#roomActions{grid-template-columns:1fr 1fr}.roomCard,.infoCard{padding:14px}}
    #touchControls{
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
    <div id="interiorPanel"><div class="roomCard"><div class="eyebrow">NORTHBRIDGE · INSIDE</div><h2 id="roomTitle">The Copper Kettle</h2><p id="roomDescription"></p><canvas id="roomCanvas" width="620" height="220"></canvas><div id="roomActions"></div><button class="panelClose" id="roomExit">Leave location · E / ESC</button></div></div>
    <div id="infoPanel"><div class="infoCard"><div class="eyebrow" id="infoEyebrow">NORTHBRIDGE · CITY GUIDE</div><h2 id="infoTitle">City Map</h2><div id="infoText"></div><button class="panelClose" id="infoClose">Close · ESC</button></div></div>
  `);
  const objective=$("objective"),objectiveText=$("objectiveText"),objectiveBar=$("objectiveBar"),weatherLabel=$("weather");
  const interiorPanel=$("interiorPanel"),infoPanel=$("infoPanel"),roomTitle=$("roomTitle"),roomDescription=$("roomDescription"),roomActions=$("roomActions"),roomCanvas=$("roomCanvas"),roomCtx=roomCanvas.getContext("2d");
  const infoTitle=$("infoTitle"),infoText=$("infoText"),infoEyebrow=$("infoEyebrow");
  const statsExtra=document.createElement("div");statsExtra.innerHTML='<div class="statline"><span>Reputation</span><b id="repValue">0</b></div><div class="statline"><span>Vehicle condition</span><b id="carValue">100%</b></div><div class="statline"><span>Districts explored</span><b id="districtValue">1/20</b></div>';$("stats").appendChild(statsExtra);
  const roomSpecs={
    home:{title:"Your Flat",desc:"Your own little place on Millbank. Put your feet up, save your progress and get ready for another day.",actions:[["rest","Get some rest","Skip to morning · restore stamina"],["save","Save your game","Keep your story, money and discoveries"]]},
    cafe:{title:"The Copper Kettle",desc:"A warm little café with steamed-up windows, strong tea and Mo behind the counter.",actions:[["tea","A proper cuppa · £5","Restore your energy"],["snack","Toastie and tea · £12","Restore stamina and get a little extra food"]]},
    shop:{title:"Canal View Stores",desc:"A corner shop with a bell above the door and shelves full of useful odds and ends.",actions:[["snack","Buy a snack · £8","Restore stamina"],["postcard","Buy a souvenir postcard · £15","A little keepsake from Northbridge"]]},
    garage:{title:"Riverside Motors",desc:"Len's garage. The radio is always on, the kettle is always boiling and there is usually a spare part somewhere.",actions:[["repair","Repair your vehicle · £75","Restore vehicle condition"],["engine","Engine tune-up · £300 / £550","Increase your vehicle's top speed"],["van","Convert to a delivery van · £450","A tougher, roomier vehicle"],["paint","Fresh respray · £40","Give your car a new colour"]]},
    arcade:{title:"Northbridge Leisure",desc:"A handful of arcade cabinets, a noisy fruit machine and a milkshake machine that may or may not work.",actions:[["arcade","Play the high-score challenge · £10","A quick chance to win a little cash"],["snack","Milkshake · £7","Restore stamina"]]}
  };
  const menuActions=document.createElement("div");menuActions.id="menuActions";menuActions.innerHTML='<button id="menuSave">SAVE GAME</button><button id="menuMap">CITY MAP</button><button id="menuJournal">JOURNAL</button><button id="menuSound">SOUND: ON</button><button id="menuReset">RESET SAVE</button>';$("menu").appendChild(menuActions);
  $("roomExit").addEventListener("click",closeInterior);$("infoClose").addEventListener("click",closeInfo);
  roomActions.addEventListener("click",e=>{const b=e.target.closest("[data-room-action]");if(b)doRoomAction(b.dataset.roomAction);});
  $("menuSave").addEventListener("click",()=>{save();toast("Game saved.");});
  $("menuMap").addEventListener("click",()=>{if(paused)togglePause();showInfo("map");});
  $("menuJournal").addEventListener("click",()=>{if(paused)togglePause();showInfo("journal");});
  $("menuSound").addEventListener("click",()=>{soundOn=!soundOn;$("menuSound").textContent="SOUND: "+(soundOn?"ON":"OFF");if(soundOn)playSound(620,.08);});
  $("menuReset").addEventListener("click",()=>{if(confirm("Start a new game? This deletes your Northbridge save.")){localStorage.removeItem("northbridge-save");location.reload();}});
  for (const button of document.querySelectorAll("#touchControls button[data-key]")) {
    const key = button.getAttribute("data-key");
    const release = e => { e.preventDefault(); keys.delete(key); };
    button.addEventListener("pointerdown", e => {
      e.preventDefault();
      if (key === "e") { if (started && !paused) { if(currentInterior) closeInterior(); else if(!overlay) toggleVehicle(); } }
      else if (key === "f") { if (started && !paused && !currentInterior && !overlay) interact(); }
      else keys.add(key);
      if (button.setPointerCapture) button.setPointerCapture(e.pointerId);
    });
    button.addEventListener("pointerup", release); button.addEventListener("pointercancel", release); button.addEventListener("lostpointercapture", release);
  }
  let showControls = false;
  $("controlsButton").addEventListener("click", () => { showControls = !showControls; toast(showControls ? "WASD move/drive · SHIFT sprint · E enter/exit · F interact · SPACE handbrake / drift · R rain · ESC pause" : "Controls hidden."); });
  addEventListener("keydown", e => { if (e.key.toLowerCase() === "h" && started && !paused) { showControls = !showControls; toast(showControls ? "WASD move/drive · SHIFT sprint · E enter/exit · F interact · SPACE handbrake / drift · R rain · ESC pause" : "Controls hidden."); } });

  function toast(message) { ui.toast.textContent = message; ui.toast.classList.add("show"); toastTimer = 3.4; }
  function playSound(frequency=520,duration=.09){if(!soundOn)return;try{const AudioCtx=window.AudioContext||window.webkitAudioContext;if(!AudioCtx)return;const ac=window.__northbridgeAudio||(window.__northbridgeAudio=new AudioCtx());if(ac.state==="suspended")ac.resume();const osc=ac.createOscillator(),gain=ac.createGain();osc.type="sine";osc.frequency.value=frequency;gain.gain.setValueAtTime(.0001,ac.currentTime);gain.gain.exponentialRampToValueAtTime(.045,ac.currentTime+.012);gain.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+duration);osc.connect(gain);gain.connect(ac.destination);osc.start();osc.stop(ac.currentTime+duration+.02);}catch(_){}}
  function save(){try{const p=player.vehicle||player;localStorage.setItem("northbridge-save",JSON.stringify({x:p.x,y:p.y,cash,deliveries,campaignStep,campaignComplete,reputation,engineLevel,carHealth,postcards:postcards.map((c,i)=>c.found?i:null).filter(i=>i!==null),visitedDistricts:Array.from(visitedDistricts),car:{x:ownCar.x,y:ownCar.y,angle:ownCar.angle,color:ownCar.color,kind:ownCar.kind}}));}catch(_){toast("Save unavailable in this browser session.");}}
  function togglePause(){if(currentInterior||overlay)return;paused=!paused;ui.screen.classList.toggle("hidden",!paused);if(paused){ui.eyebrow.textContent="Take a breather";ui.title.innerHTML="GAME <span>PAUSED</span>";ui.menuText.textContent="Your Northbridge adventure is saved automatically. Use the quick tools below or head back into the city.";ui.start.textContent="Back to the city →";$("menuSound").textContent="SOUND: "+(soundOn?"ON":"OFF");save();}else{ui.eyebrow.textContent="Your city. Your story.";ui.title.innerHTML="NORTH<span>BRIDGE</span>";ui.menuText.textContent="A complete free-roam story set in a fictional UK city. Help the neighbours, explore every district, find the postcards and make Northbridge feel like home.";ui.start.textContent="Enter Northbridge →";}}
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
  // Exact circle-vs-box tests avoid the old square hitbox snagging on corners.
  function circleHitsBox(x, y, radius, box) {
    const px = Math.max(box.x, Math.min(x, box.x + box.w));
    const py = Math.max(box.y, Math.min(y, box.y + box.h));
    const dx = x - px, dy = y - py;
    return dx * dx + dy * dy < radius * radius;
  }
  function isBlocked(x, y, radius) {
    if (x < radius || y < radius || x > WORLD.w - radius || y > WORLD.h - radius) return true;
    for (const b of buildings) if (circleHitsBox(x, y, radius, b)) return true;
    for (const t of trees) {
      const r = t.s * 9 + radius;
      const dx = x - t.x, dy = y - t.y;
      if (dx * dx + dy * dy < r * r) return true;
    }
    return false;
  }
  // Swept movement in small steps prevents tunnelling through thin obstacles.
  // When one axis is blocked, the other is still allowed, giving natural wall sliding.
  function moveBody(body, dx, dy, radius) {
    const distance = Math.hypot(dx, dy);
    if (distance < .0001) return { hitX: false, hitY: false };
    const steps = Math.max(1, Math.ceil(distance / 4));
    const sx = dx / steps, sy = dy / steps;
    let hitX = false, hitY = false;
    for (let i = 0; i < steps; i++) {
      const nx = body.x + sx, ny = body.y + sy;
      if (!isBlocked(nx, ny, radius)) {
        body.x = nx; body.y = ny;
        continue;
      }
      let moved = false;
      if (Math.abs(sx) > .0001 && !isBlocked(nx, body.y, radius)) {
        body.x = nx; moved = true;
      } else if (Math.abs(sx) > .0001) hitX = true;
      if (Math.abs(sy) > .0001 && !isBlocked(body.x, ny, radius)) {
        body.y = ny; moved = true;
      } else if (Math.abs(sy) > .0001) hitY = true;
      if (!moved) { hitX = true; hitY = true; }
    }
    return { hitX, hitY };
  }
  function damp(value, amount, dt) { return value * Math.exp(-amount * dt); }
  function clampMagnitude(x, y, maximum) {
    const length = Math.hypot(x, y);
    if (length > maximum && length > 0) return { x: x / length * maximum, y: y / length * maximum };
    return { x, y };
  }
  function angleDifference(from, to) {
    return Math.atan2(Math.sin(to - from), Math.cos(to - from));
  }
  function localToWorld(vehicle, localX, localY) {
    const c = Math.cos(vehicle.angle), s = Math.sin(vehicle.angle);
    return { x: vehicle.x + localX * c - localY * s, y: vehicle.y + localX * s + localY * c };
  }
  function addSkidMarks(vehicle, lateralSpeed, forwardSpeed, handbrake, steer) {
    const slip = Math.abs(lateralSpeed) / Math.max(65, Math.abs(forwardSpeed));
    const marking = Math.abs(forwardSpeed) > 60 && (slip > .13 || handbrake);
    if (!marking) { vehicle._skidWheels = null; return; }
    const wheels = [
      localToWorld(vehicle, -vehicle.w * .34, -vehicle.h * .39),
      localToWorld(vehicle, -vehicle.w * .34, vehicle.h * .39)
    ];
    if (!vehicle._skidWheels) {
      vehicle._skidWheels = wheels;
      return;
    }
    const opacity = Math.min(.58, .22 + slip * .72 + (handbrake ? .16 : 0));
    for (let i = 0; i < 2; i++) {
      const previous = vehicle._skidWheels[i], next = wheels[i];
      if (Math.hypot(next.x - previous.x, next.y - previous.y) > 1.7) {
        skidMarks.push({ x1: previous.x, y1: previous.y, x2: next.x, y2: next.y, age: 0, life: 26, opacity });
      }
    }
    vehicle._skidWheels = wheels;
    if (skidMarks.length > 1500) skidMarks.splice(0, skidMarks.length - 1500);
  }
  function updateSkidMarks(dt) {
    for (let i = skidMarks.length - 1; i >= 0; i--) {
      skidMarks[i].age += dt;
      if (skidMarks[i].age >= skidMarks[i].life) skidMarks.splice(i, 1);
    }
  }
  function hitPedestrians(vehicle) {
    const speed = Math.hypot(vehicle.vx || 0, vehicle.vy || 0);
    if (speed < 12) return;
    const c = Math.cos(vehicle.angle), s = Math.sin(vehicle.angle);
    for (const person of pedestrians) {
      if (person.invulnerable > 0) continue;
      const dx = person.x - vehicle.x, dy = person.y - vehicle.y;
      const localX = dx * c + dy * s, localY = -dx * s + dy * c;
      if (Math.abs(localX) > vehicle.w * .5 + 5 || Math.abs(localY) > vehicle.h * .5 + 5) continue;
      let nx = dx, ny = dy, distance = Math.hypot(nx, ny);
      if (distance < .001) { nx = vehicle.vx; ny = vehicle.vy; distance = Math.hypot(nx, ny) || 1; }
      nx /= distance; ny /= distance;
      person.vx = (vehicle.vx || 0) * .55 + nx * 58;
      person.vy = (vehicle.vy || 0) * .55 + ny * 58;
      person.down = Math.max(person.down || 0, speed > 105 ? 1.5 : .62);
      person.invulnerable = 1.5;
      person.hitCooldown = 1.5;
      person.angle = Math.atan2(person.vy, person.vx);
      // Clear the full body of the vehicle so the NPC does not remain trapped under it.
      const push = moveBody(person, nx * 25, ny * 25, 5.5);
      if (push.hitX) person.vx *= -.18;
      if (push.hitY) person.vy *= -.18;
      vehicle.vx *= .985;
      vehicle.vy *= .985;
      if (vehicle.own) {
        toast(speed > 105 ? "Pedestrian knocked aside — take care on the streets." : "You clipped a pedestrian. Watch your speed.");
      }
    }
  }
  function bumpPlayerIntoPedestrians() {
    if (player.vehicle) return;
    for (const person of pedestrians) {
      const dx = person.x - player.x, dy = person.y - player.y;
      const distance = Math.hypot(dx, dy);
      if (distance < 13 && distance > .001 && person.down <= 0) {
        const nx = dx / distance, ny = dy / distance, push = (13 - distance) * .72;
        moveBody(person, nx * push, ny * push, 5.5);
        person.angle = Math.atan2(ny, nx);
        person.turn = 1.1;
        player.vx -= nx * 9;
        player.vy -= ny * 9;
      }
    }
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
      if (Math.abs(v.speed || 0) > 28) { toast("Slow down before getting out."); return; }
      let x = v.x - Math.sin(v.angle) * 35, y = v.y + Math.cos(v.angle) * 35;
      if (isBlocked(x, y, 11)) { x = v.x + Math.sin(v.angle) * 35; y = v.y - Math.cos(v.angle) * 35; }
      if (isBlocked(x, y, 11)) { toast("There's no safe space to get out here."); return; }
      player.x = x; player.y = y; player.angle = v.angle;
      player.vx = 0; player.vy = 0; player.vehicle = null;
      v.vx = 0; v.vy = 0; v.speed = 0;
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
      if (!nearest.own) { nearest.stopped = 999; nearest.speed = 0; }
      nearest.vx = 0; nearest.vy = 0; nearest.speed = 0;
      nearest.impactCooldown = 0;
      player.vx = 0; player.vy = 0;
      player.vehicle = nearest;
      toast(nearest.kind === "bus" ? "You have the bus. Big responsibility." : "You're in the car. Remember, we drive on the left.");
    } else toast("No vehicle close enough. Find your blue hatchback.");
  }
  function currentCampaign(){return campaignComplete?null:campaign[campaignStep];}
  function finishCampaignStep(){const ch=currentCampaign();if(!ch)return;if(ch.reward)cash+=ch.reward;reputation++;campaignStep++;if(campaignStep>=campaign.length){campaignComplete=true;save();toast("NORTHBRIDGE IS HOME — story complete. The city is yours.");playSound(880,.2);showInfo("ending");}else{save();toast(ch.line+(ch.reward?"  +£"+ch.reward:""));playSound(720,.12);}}
  function openInterior(point){if(player.vehicle){toast("Park up and step out before going inside.");return;}const spec=roomSpecs[point.kind];if(!spec){toast(point.description);return;}currentInterior=point;roomTitle.textContent=spec.title;roomDescription.textContent=spec.desc;roomActions.innerHTML=spec.actions.map((a,i)=>'<button class="gameAction '+(i===0?'primary':'')+'" data-room-action="'+a[0]+'">'+a[1]+'<small>'+a[2]+'</small></button>').join("");interiorPanel.classList.add("show");drawInterior();playSound(480,.06);}
  function closeInterior(){currentInterior=null;interiorPanel.classList.remove("show");}
  function drawInterior(){const c=roomCtx,w=roomCanvas.width,h=roomCanvas.height;c.clearRect(0,0,w,h);c.fillStyle="#4b4940";c.fillRect(0,0,w,h);c.fillStyle="#827761";c.fillRect(0,0,w,82);c.fillStyle="#b7aa8f";c.fillRect(0,82,w,h-82);c.fillStyle="#d9cfb4";c.fillRect(0,78,w,7);for(let x=0;x<w;x+=58){c.fillStyle="#756d5c";c.fillRect(x,84,2,h-84);}const k=currentInterior?.kind;
    if(k==="cafe"){c.fillStyle="#3a2924";c.fillRect(55,35,510,26);c.fillStyle="#a96f49";c.fillRect(70,38,480,16);c.fillStyle="#e4d4b0";c.fillRect(82,17,95,34);c.fillStyle="#24383a";c.font="bold 17px Georgia";c.fillText("THE COPPER KETTLE",91,40);c.fillStyle="#765038";c.fillRect(335,102,205,23);c.fillStyle="#aa784e";c.fillRect(335,100,205,6);for(let i=0;i<3;i++){c.fillStyle="#3d554f";c.fillRect(365+i*55,138,28,27);c.fillStyle="#8b6e4d";c.fillRect(358+i*55,164,42,5);}c.fillStyle="#d8c49b";c.fillRect(70,106,110,75);c.fillStyle="#6f8880";c.fillRect(78,113,94,59);c.fillStyle="#e9dfc8";c.font="15px Georgia";c.fillText("TEA · CAKE · CHAT",74,202);}
    else if(k==="garage"){c.fillStyle="#5d6260";c.fillRect(35,32,160,124);c.fillStyle="#28373b";c.fillRect(45,42,140,105);c.strokeStyle="#abb3a8";c.lineWidth=4;for(let y=47;y<145;y+=15){c.beginPath();c.moveTo(45,y);c.lineTo(185,y);c.stroke();}c.fillStyle="#d6c29d";c.fillRect(220,32,340,22);c.fillStyle="#253337";c.font="bold 17px system-ui";c.fillText("RIVERSIDE MOTORS",232,48);c.fillStyle="#454f4e";c.fillRect(240,108,260,35);c.fillStyle="#b7b6a4";c.fillRect(255,96,230,12);c.fillStyle=ownCar.color;c.fillRect(290,124,150,25);c.fillStyle="#253a40";c.fillRect(317,110,90,30);}
    else if(k==="home"){c.fillStyle="#425b62";c.fillRect(55,27,110,72);c.fillStyle="#9db5b2";c.fillRect(62,34,96,59);c.fillStyle="#d7c9a9";c.fillRect(260,40,300,8);c.fillStyle="#73523e";c.fillRect(220,108,210,48);c.fillStyle="#987455";c.fillRect(205,154,240,13);c.fillStyle="#d8d0b9";c.fillRect(470,95,70,80);c.fillStyle="#8a9a8e";c.fillRect(480,105,50,60);c.fillStyle="#28383a";c.font="bold 14px system-ui";c.fillText("HOME SWEET HOME",65,192);}
    else if(k==="arcade"){for(let i=0;i<5;i++){c.fillStyle=["#a14f43","#4c8492","#8b6d9d","#b68d4e","#51816b"][i];c.fillRect(35+i*112,55,78,116);c.fillStyle="#19282d";c.fillRect(43+i*112,63,62,58);c.fillStyle="#d9e4d2";c.fillRect(49+i*112,70,50,43);c.fillStyle="#292f34";c.fillRect(63+i*112,135,24,20);}c.fillStyle="#d9d1bb";c.font="bold 18px system-ui";c.fillText("NORTHBRIDGE LEISURE",195,29);}
    else{c.fillStyle="#8c6b4b";c.fillRect(55,45,510,18);c.fillStyle="#3b4d4c";c.fillRect(90,90,440,76);c.fillStyle="#d4c29f";c.fillRect(100,99,420,58);c.fillStyle="#405c52";c.font="bold 17px system-ui";c.fillText("OPEN EVERY DAY",225,133);}c.fillStyle="#ffffff1a";c.fillRect(0,h-8,w,8);}
  function doRoomAction(a){if(a==="rest"){gameHour=8;player.stamina=100;carHealth=Math.min(100,carHealth+10);toast("A good rest. Fresh start, fresh morning.");}
    else if(a==="save"){save();toast("Your progress is safely saved.");}
    else if(["tea","snack"].includes(a)){const price=a==="tea"?5:currentInterior.kind==="shop"?8:currentInterior.kind==="arcade"?7:12;if(cash<price){toast("Not enough cash for that.");return;}cash-=price;player.stamina=100;food++;toast(a==="tea"?"A proper cuppa. Energy restored.":"That hit the spot. Energy restored.");}
    else if(a==="postcard"){if(cash<15){toast("You need £15 for a souvenir.");return;}cash-=15;toast("A Northbridge souvenir for the mantelpiece.");}
    else if(a==="repair"){if(carHealth>=100){toast("Your vehicle is already in good shape.");return;}if(cash<75){toast("Repairs cost £75. Come back when you have enough.");return;}cash-=75;carHealth=100;toast("Len has patched it up. Vehicle condition restored.");}
    else if(a==="engine"){if(engineLevel>=2){toast("Engine tune-up is already at its best.");return;}const price=engineLevel===0?300:550;if(cash<price){toast("You need £"+price+" for the next tune-up.");return;}cash-=price;engineLevel++;toast("Engine tune-up installed. Better top speed unlocked.");}
    else if(a==="van"){if(ownCar.kind==="van"){toast("You already have the delivery van.");return;}if(cash<450){toast("The van conversion costs £450.");return;}cash-=450;ownCar.kind="van";ownCar.w=47;ownCar.h=24;ownCar.color="#d8d6c7";toast("Your hatchback has been converted into a delivery van.");}
    else if(a==="paint"){if(cash<40){toast("A respray costs £40.");return;}cash-=40;const colours=["#4d9ac6","#b64e42","#d0ad62","#5e826a","#77718d","#e0dfd5"];const at=colours.indexOf(ownCar.color);ownCar.color=colours[(at+1)%colours.length];toast("Fresh paint. Looking smart.");}
    else if(a==="arcade"){if(cash<10){toast("The arcade challenge costs £10.");return;}cash-=10;const prize=Math.floor(Math.random()*51);cash+=prize;toast(prize>=30?"New high score! You won £"+prize+".":"Not your day. You won £"+prize+".");}
    save();drawInterior();updateHud();if(a!=="save")playSound(640,.1);}
  function closeInfo(){overlay=null;infoPanel.classList.remove("show");}
  function showInfo(kind){overlay=kind;infoPanel.classList.add("show");
    if(kind==="map"){infoEyebrow.textContent="NORTHBRIDGE · STREET MAP";infoTitle.textContent="Explore the city";infoText.innerHTML='<p>Green markers are work boards, gold markers are postcards, and the pale star is your current story destination.</p><canvas id="infoMap" width="620" height="500" style="width:100%;height:auto;background:#53694f;border-radius:10px"></canvas><p>Millbank Estate · Market Quarter · Old Town · Victoria Gardens · Canal Side · High Street · Central Station · Riverside.</p>';drawMinimap();const big=$("infoMap");if(big){const c=big.getContext("2d");c.drawImage(mini,0,0,big.width,big.height);const t=currentCampaign();if(t){c.fillStyle="#fff";c.beginPath();c.arc(t.x/WORLD.w*big.width,t.y/WORLD.h*big.height,9,0,Math.PI*2);c.fill();}}}
    else if(kind==="journal"){infoEyebrow.textContent="NORTHBRIDGE · YOUR JOURNAL";infoTitle.textContent="The story so far";const t=currentCampaign();infoText.innerHTML='<div class="infoRow"><span>Story chapters</span><b>'+campaignStep+'/'+campaign.length+'</b></div><div class="infoRow"><span>Neighbourhood reputation</span><b>'+reputation+'</b></div><div class="infoRow"><span>Deliveries completed</span><b>'+deliveries+'</b></div><div class="infoRow"><span>Postcards found</span><b>'+postcards.filter(c=>c.found).length+'/'+postcards.length+'</b></div><div class="infoRow"><span>Districts explored</span><b>'+visitedDistricts.size+'/20</b></div><div class="infoRow"><span>Cash</span><b>£'+cash+'</b></div><div class="infoRow"><span>Vehicle condition</span><b>'+carHealth+'%</b></div><div class="infoRow"><span>Engine tune-ups</span><b>'+engineLevel+'/2</b></div><h3>Achievements</h3><p>'+(campaignComplete?"★ Northbridge Neighbour · ":"")+(postcards.every(c=>c.found)?"★ Postcard Collector · ":"")+(deliveries>=5?"★ Courier Regular · ":"")+(visitedDistricts.size>=20?"★ City Explorer":"")+(campaignComplete||postcards.every(c=>c.found)||deliveries>=5||visitedDistricts.size>=20?"":"Your next milestone is waiting.")+'</p><h3>'+(t?t.title:"The Northbridge story is complete")+'</h3><p>'+(t?t.detail:"You have helped bring the neighbourhood together. Keep exploring and taking local jobs.")+'</p><p>Use the job board for repeatable courier work. Visit Riverside Motors to repair or improve your vehicle.</p>';}
    else if(kind==="help"){infoEyebrow.textContent="NORTHBRIDGE · FIELD GUIDE";infoTitle.textContent="How to play";infoText.innerHTML='<div class="infoRow"><span>W A S D / arrows</span><b>Move / drive</b></div><div class="infoRow"><span>SHIFT</span><b>Sprint</b></div><div class="infoRow"><span>E</span><b>Enter / leave vehicle or interior</b></div><div class="infoRow"><span>F</span><b>Talk, use, collect or deliver</b></div><div class="infoRow"><span>M</span><b>City map</b></div><div class="infoRow"><span>J</span><b>Journal</b></div><div class="infoRow"><span>R</span><b>Toggle rain</b></div><div class="infoRow"><span>SPACE</span><b>Handbrake / drift when steering</b></div><div class="infoRow"><span>ESC</span><b>Pause / close</b></div><p>Park before entering a shop. Your flat is a safe place to rest and save. The garage repairs and tunes your car. At speed, hold SPACE and steer to swing the rear out and leave tyre marks. Pedestrians react to vehicle contact, then recover.</p>';}
    else if(kind==="ending"){infoEyebrow.textContent="NORTHBRIDGE · THE END";infoTitle.textContent="A city feels like home";infoText.innerHTML='<p>When you arrived, Northbridge felt like somewhere you used to know. Through small favours, long drives and familiar faces, you helped the neighbours find their pride in it again.</p><p>Mo, Arthur, the market traders and Len all have a reason to smile. The story is complete — but the city is still open.</p><div class="infoRow"><span>Campaign</span><b>Complete</b></div><div class="infoRow"><span>Reputation earned</span><b>'+reputation+'</b></div><div class="infoRow"><span>Deliveries</span><b>'+deliveries+'</b></div><p>Thank you for making Northbridge yours.</p><button class="gameAction primary" id="endingContinue">CONTINUE FREE ROAM</button>';const b=$("endingContinue");if(b)b.addEventListener("click",closeInfo);}
  }
  function interact(){
    const p=player.vehicle||player;
    if(mission&&Math.hypot(mission.x-p.x,mission.y-p.y)<108){cash+=150;deliveries++;reputation++;const bonus=deliveries%5===0?100:0;if(bonus)cash+=bonus;toast("Parcel delivered. +£150."+(bonus?" +£100 five-job bonus.":" Nice one."));mission=null;save();playSound(820,.14);return;}
    const chapter=currentCampaign();
    if(chapter&&Math.hypot(chapter.x-p.x,chapter.y-p.y)<115){finishCampaignStep();return;}
    const card=postcards.find(c=>!c.found&&Math.hypot(c.x-p.x,c.y-p.y)<56);
    if(card){card.found=true;cash+=35;reputation++;const all=postcards.every(c=>c.found);if(all){cash+=250;reputation+=5;toast("All 10 Northbridge postcards found! Explorer bonus +£250.");}else toast("Postcard collected: "+card.name+". +£35");save();playSound(920,.13);return;}
    const point=nearestPoint(p.x,p.y,112);
    if(!point){toast("Nothing to interact with here. Have a look around.");return;}
    if(point.kind==="job"){if(mission){toast("Finish your current delivery first.");return;}mission=choose(points.filter(q=>q.delivery));toast("Parcel collected. Deliver it to "+mission.name+" for £150.");playSound(560,.08);return;}
    if(["home","cafe","shop","garage","arcade"].includes(point.kind)){openInterior(point);return;}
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
    const traveller = player.vehicle || player;
    const districtNow = districtAt(traveller.x, traveller.y);
    if (!visitedDistricts.has(districtNow)) {
      const first = visitedDistricts.size === 0;
      visitedDistricts.add(districtNow);
      if (!first) { cash += 25; reputation++; toast("District discovered: " + districtNow + " · +£25"); }
      save();
    }

    // ON FOOT: acceleration, momentum, braking, smooth facing and wall sliding.
    if (!player.vehicle) {
      let ix = (down("d", "arrowright") ? 1 : 0) - (down("a", "arrowleft") ? 1 : 0);
      let iy = (down("s", "arrowdown") ? 1 : 0) - (down("w", "arrowup") ? 1 : 0);
      const inputLength = Math.hypot(ix, iy);
      const moving = inputLength > .001;
      if (moving) { ix /= inputLength; iy /= inputLength; }

      const sprinting = moving && down("shift") && player.stamina > 1;
      const maxWalk = sprinting ? 226 : 154;
      const accel = sprinting ? 1320 : 1180;
      if (sprinting) player.stamina = Math.max(0, player.stamina - 23 * dt);
      else player.stamina = Math.min(100, player.stamina + (moving ? 13 : 22) * dt);

      if (moving) {
        // Build speed progressively rather than snapping straight to the input vector.
        player.vx += ix * accel * dt;
        player.vy += iy * accel * dt;
        const velocity = clampMagnitude(player.vx, player.vy, maxWalk);
        player.vx = velocity.x; player.vy = velocity.y;
        // Turning against your current movement should brake more firmly.
        const against = player.vx * ix + player.vy * iy;
        if (against < 0) { player.vx = damp(player.vx, 2.5, dt); player.vy = damp(player.vy, 2.5, dt); }
      } else {
        player.vx = damp(player.vx, 8.5, dt);
        player.vy = damp(player.vy, 8.5, dt);
        if (Math.hypot(player.vx, player.vy) < 2) { player.vx = 0; player.vy = 0; }
      }

      const footMove = moveBody(player, player.vx * dt, player.vy * dt, 8.5);
      if (footMove.hitX) player.vx = 0;
      if (footMove.hitY) player.vy = 0;
      const footSpeed = Math.hypot(player.vx, player.vy);
      if (footSpeed > 5) player.walkPhase += footSpeed * dt / 17;
      if (moving) {
        // Face the direction the player is asking to go, not residual sliding momentum.
        const targetAngle = Math.atan2(iy, ix);
        player.angle += angleDifference(player.angle, targetAngle) * (1 - Math.exp(-18 * dt));
      }
      player.movingSpeed = footSpeed;
      bumpPlayerIntoPedestrians();
    } else {
      // VEHICLES: separate front steering, rear grip and handbrake-induced oversteer.
      const v = player.vehicle;
      const isBus = v.kind === "bus", isVan = v.kind === "van";
      const headingX = Math.cos(v.angle), headingY = Math.sin(v.angle);
      let forwardSpeed = (v.vx || 0) * headingX + (v.vy || 0) * headingY;
      let lateralSpeed = -(v.vx || 0) * headingY + (v.vy || 0) * headingX;
      const throttle = (down("w", "arrowup") ? 1 : 0) - (down("s", "arrowdown") ? 1 : 0);
      const steer = (down("d", "arrowright") ? 1 : 0) - (down("a", "arrowleft") ? 1 : 0);
      const handbrake = down(" ");
      const baseMax = isBus ? 315 : isVan ? 370 : 425;
      const maxSpeed = (baseMax + (v.own ? engineLevel * 55 : 0)) * (v.own && carHealth < 30 ? .65 : 1);

      if (throttle > 0) {
        if (forwardSpeed < -5) forwardSpeed = Math.min(0, forwardSpeed + 620 * dt);
        else forwardSpeed = Math.min(maxSpeed, forwardSpeed + (isBus ? 255 : 340) * dt);
      } else if (throttle < 0) {
        if (forwardSpeed > 5) forwardSpeed = Math.max(0, forwardSpeed - 690 * dt);
        else forwardSpeed = Math.max(-115, forwardSpeed - 220 * dt);
      } else {
        forwardSpeed = damp(forwardSpeed, .42, dt);
      }

      const wetGrip = rain ? .68 : 1;
      if (handbrake) {
        // The rear axle lets go: speed is scrubbed gently while the car can swing wide.
        forwardSpeed = Math.abs(forwardSpeed) < 12 ? 0 : forwardSpeed - Math.sign(forwardSpeed) * 285 * dt;
        lateralSpeed = damp(lateralSpeed, isBus ? 1.35 : isVan ? .95 : .72, dt);
      } else {
        lateralSpeed = damp(lateralSpeed, (isBus ? 5.8 : isVan ? 4.6 : 3.8) * wetGrip, dt);
      }

      const speedFactor = Math.min(1, Math.abs(forwardSpeed) / 115);
      const steerRate = isBus ? .78 : isVan ? 1.2 : 1.58;
      if (!handbrake && Math.abs(steer) > .05 && Math.abs(forwardSpeed) > 80) {
        lateralSpeed += -steer * Math.abs(forwardSpeed) * (rain ? .22 : .13) * speedFactor * dt;
      }
      if (Math.abs(forwardSpeed) > 3) {
        const yaw = steer * steerRate * (.12 + .88 * speedFactor) * Math.sign(forwardSpeed);
        v.angle += yaw * (handbrake ? 1.2 : 1) * dt;
        // A locked rear axle creates a controllable outward slide through a corner.
        if (handbrake && Math.abs(steer) > .05) {
          lateralSpeed += -steer * Math.abs(forwardSpeed) * (isBus ? .27 : isVan ? .48 : .62) * speedFactor * dt;
        } else if (rain && Math.abs(steer) > .05) {
          lateralSpeed += -steer * Math.abs(forwardSpeed) * .045 * speedFactor * dt;
        }
      }
      v.steerVisual = steer;
      const hx = Math.cos(v.angle), hy = Math.sin(v.angle);
      v.vx = hx * forwardSpeed - hy * lateralSpeed;
      v.vy = hy * forwardSpeed + hx * lateralSpeed;
      const velocity = clampMagnitude(v.vx, v.vy, maxSpeed);
      v.vx = velocity.x; v.vy = velocity.y;
      const radius = isBus ? 20 : isVan ? 16 : 14;
      const vehicleMove = moveBody(v, v.vx * dt, v.vy * dt, radius);
      if (vehicleMove.hitX || vehicleMove.hitY) {
        const impact = Math.abs(forwardSpeed);
        if (vehicleMove.hitX) v.vx = 0;
        if (vehicleMove.hitY) v.vy = 0;
        if (v.own && impact > 70 && (v.impactCooldown || 0) <= 0) {
          carHealth = Math.max(0, carHealth - Math.min(16, Math.round(impact / 45)));
          v.impactCooldown = .8;
          toast("Bump! Vehicle condition: " + carHealth + "%");
        }
      }
      v.impactCooldown = Math.max(0, (v.impactCooldown || 0) - dt);
      for (const other of traffic) {
        if (other === v) continue;
        const minDistance = (v.kind === "bus" ? 31 : 25);
        const dx = v.x - other.x, dy = v.y - other.y, d = Math.hypot(dx, dy);
        if (d > .001 && d < minDistance) {
          const nx = dx / d, ny = dy / d;
          v.vx += nx * 45; v.vy += ny * 45;
          if (v.own && Math.abs(forwardSpeed) > 90 && (v.impactCooldown || 0) <= 0) {
            carHealth = Math.max(0, carHealth - 4); v.impactCooldown = .8;
            toast("Traffic collision. Vehicle condition: " + carHealth + "%");
          }
          break;
        }
      }
      const forwardNow = v.vx * Math.cos(v.angle) + v.vy * Math.sin(v.angle);
      const lateralNow = -v.vx * Math.sin(v.angle) + v.vy * Math.cos(v.angle);
      v.speed = forwardNow;
      if (v === player.vehicle) {
        addSkidMarks(v, lateralNow, forwardNow, handbrake, steer);
        hitPedestrians(v);
      }
      player.x = v.x; player.y = v.y; player.angle = v.angle;
    }

    // Ambient traffic follows its lane and eases into junction stops.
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

    // Pedestrians react to contact, tumble briefly, then get back on their feet.
    for (const person of pedestrians) {
      person.invulnerable = Math.max(0, (person.invulnerable || 0) - dt);
      person.hitCooldown = Math.max(0, (person.hitCooldown || 0) - dt);
      if (person.down > 0) {
        person.down = Math.max(0, person.down - dt);
        const knocked = moveBody(person, person.vx * dt, person.vy * dt, 5.5);
        if (knocked.hitX) person.vx *= -.2;
        if (knocked.hitY) person.vy *= -.2;
        person.vx = damp(person.vx, 3.2, dt);
        person.vy = damp(person.vy, 3.2, dt);
        if (person.down === 0) { person.vx = 0; person.vy = 0; person.turn = .5; }
        continue;
      }
      person.turn -= dt;
      if (person.turn <= 0) { person.angle += between(-1.1, 1.1); person.turn = between(1.4, 4); }
      const moveX = Math.cos(person.angle) * person.speed * dt;
      const moveY = Math.sin(person.angle) * person.speed * dt;
      const moved = moveBody(person, moveX, moveY, 5.5);
      if (moved.hitX || moved.hitY) {
        person.angle += Math.PI * between(.55, .95);
        person.turn = between(.5, 1.2);
      }
    }
    updateSkidMarks(dt);

    // A spring camera with a gentle look-ahead removes the old hard follow / lag wobble.
    const follow = player.vehicle || player;
    const look = player.vehicle ? .2 : .11;
    const targetX = follow.x + (player.vehicle ? (follow.vx || 0) : player.vx) * look - width / 2;
    const targetY = follow.y + (player.vehicle ? (follow.vy || 0) : player.vy) * look - height / 2;
    const spring = 42, damping = 12.5;
    camera.vx += (targetX - camera.x) * spring * dt;
    camera.vy += (targetY - camera.y) * spring * dt;
    camera.vx = damp(camera.vx, damping, dt);
    camera.vy = damp(camera.vy, damping, dt);
    camera.x += camera.vx * dt; camera.y += camera.vy * dt;
    const maxCameraX = Math.max(0, WORLD.w - width), maxCameraY = Math.max(0, WORLD.h - height);
    if (camera.x < 0) { camera.x = 0; camera.vx = 0; }
    if (camera.y < 0) { camera.y = 0; camera.vy = 0; }
    if (camera.x > maxCameraX) { camera.x = maxCameraX; camera.vx = 0; }
    if (camera.y > maxCameraY) { camera.y = maxCameraY; camera.vy = 0; }

    if (toastTimer > 0) { toastTimer -= dt; if (toastTimer <= 0) ui.toast.classList.remove("show"); }
    if (elapsed - lastAutosave > 30) { save(); lastAutosave = elapsed; }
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
  function drawSkidMarks() {
    if (!skidMarks.length) return;
    ctx.save();
    ctx.lineCap = "round";
    for (const mark of skidMarks) {
      const fade = Math.max(0, 1 - mark.age / mark.life);
      ctx.strokeStyle = "rgba(22,27,27," + (mark.opacity * fade) + ")";
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(mark.x1, mark.y1);
      ctx.lineTo(mark.x2, mark.y2);
      ctx.stroke();
    }
    ctx.restore();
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
    ctx.fillStyle = "#23292b";
    ctx.fillRect(-w * .34, -h / 2 - 1, 8, 4); ctx.fillRect(-w * .34, h / 2 - 3, 8, 4);
    ctx.save();
    ctx.translate(w * .29, -h * .43); ctx.rotate((v.steerVisual || 0) * .34); ctx.fillRect(-4, -2, 8, 4);
    ctx.restore();
    ctx.save();
    ctx.translate(w * .29, h * .43); ctx.rotate((v.steerVisual || 0) * .34); ctx.fillRect(-4, -2, 8, 4);
    ctx.restore();
    if (v.kind === "bus") { ctx.fillStyle = "#d4d3bd"; ctx.fillRect(-w * .38, -h * .32, w * .68, 4); ctx.fillStyle = "#e0d8bf"; ctx.font = "900 6px system-ui"; ctx.fillText("NORTHBRIDGE", -w * .34, 2); }
    ctx.restore();
  }
  function drawPedestrian(p) {
    ctx.save();
    ctx.translate(p.x, p.y);
    if (p.down > 0) {
      ctx.rotate(p.angle || 0);
      ctx.fillStyle = "#0004"; ctx.beginPath(); ctx.ellipse(1, 4, 9, 4, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = p.coat; roundedRect(ctx, -6, -3, 13, 6, 3); ctx.fill();
      ctx.fillStyle = "#d5ac8b"; ctx.beginPath(); ctx.arc(8, 0, 3.5, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      return;
    }
    ctx.fillStyle = "#0004"; ctx.beginPath(); ctx.ellipse(1, 4, 5, 3, 0, 0, Math.PI * 2); ctx.fill();
    ctx.rotate(p.angle + Math.PI / 2);
    const stride = Math.sin(elapsed * 7 + p.x * .03) * 1.2;
    ctx.strokeStyle = "#263538"; ctx.lineWidth = 2; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(-2, 5); ctx.lineTo(-3 - stride, 10); ctx.moveTo(2, 5); ctx.lineTo(3 + stride, 10); ctx.stroke();
    ctx.fillStyle = p.coat; roundedRect(ctx, -4, -2, 8, 9, 3); ctx.fill();
    ctx.fillStyle = "#d5ac8b"; ctx.beginPath(); ctx.arc(0, -5, 3.5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  function drawPlayer() {
    if (player.vehicle) return;
    const speed = Math.hypot(player.vx, player.vy);
    const moving = speed > 5;
    const gait = moving ? Math.sin(player.walkPhase) : Math.sin(elapsed * 1.8) * .04;
    const bob = moving ? Math.abs(Math.sin(player.walkPhase * 2)) * .8 : 0;
    ctx.save();
    ctx.translate(player.x, player.y + bob);
    // Keep the ground shadow world-aligned; only the character rotates.
    ctx.fillStyle = "#0005";
    ctx.beginPath(); ctx.ellipse(1, 5, 8.5, 4.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.rotate(player.angle + Math.PI / 2);
    ctx.lineCap = "round";
    // Feet and legs swing opposite each other, with arms counter-swinging.
    ctx.strokeStyle = "#25343a"; ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(-3, 3); ctx.lineTo(-3 + gait * 3.2, 10);
    ctx.moveTo(3, 3); ctx.lineTo(3 - gait * 3.2, 10);
    ctx.stroke();
    ctx.strokeStyle = "#d9ad8b"; ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-6, -3); ctx.lineTo(-7 - gait * 2, 2);
    ctx.moveTo(6, -3); ctx.lineTo(7 + gait * 2, 2);
    ctx.stroke();
    ctx.fillStyle = "#17272b";
    roundedRect(ctx, -6.5, -7, 13, 14, 4); ctx.fill();
    ctx.fillStyle = "#6b8e7b";
    roundedRect(ctx, -5.5, -8, 11, 13, 4); ctx.fill();
    ctx.fillStyle = "#d9ad8b";
    ctx.beginPath(); ctx.arc(0, -8.5, 4.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#594334";
    ctx.beginPath(); ctx.arc(0, -10.2, 4, Math.PI, Math.PI * 2); ctx.fill();
    // Eyes/nose sit on the leading edge of the head, making facing direction readable.
    ctx.fillStyle = "#25363b";
    ctx.fillRect(-1, -11.3, 2, 1.5);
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
      ctx.strokeStyle="#bde477";ctx.lineWidth=3;ctx.beginPath();ctx.arc(mission.x,mission.y,18+Math.sin(elapsed*4)*3,0,Math.PI*2);ctx.stroke();
      ctx.fillStyle="#bde477";ctx.font="900 10px system-ui";ctx.textAlign="center";ctx.fillText("DROP",mission.x,mission.y-27);
    }
    const story=currentCampaign();if(story){ctx.strokeStyle="#fff3a6";ctx.lineWidth=3;ctx.beginPath();ctx.arc(story.x,story.y,24+Math.sin(elapsed*3)*4,0,Math.PI*2);ctx.stroke();ctx.fillStyle="#fff3a6";ctx.font="900 12px system-ui";ctx.textAlign="center";ctx.fillText("★",story.x,story.y+4);ctx.font="900 10px system-ui";ctx.fillText(story.target.toUpperCase(),story.x,story.y-34);}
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
    if (mission) { mctx.fillStyle="#bde477";mctx.beginPath();mctx.arc(mission.x*sx,mission.y*sy,5,0,Math.PI*2);mctx.fill(); }
    const story=currentCampaign();if(story){mctx.fillStyle="#fff2a0";mctx.beginPath();mctx.arc(story.x*sx,story.y*sy,5,0,Math.PI*2);mctx.fill();}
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
    ui.mode.textContent = player.vehicle ? (player.vehicle.kind === "bus" ? "IN THE BUS" : player.vehicle.own ? (player.vehicle.kind==="van"?"YOUR VAN":"YOUR CAR") : "BORROWED CAR") : "ON FOOT";
    $("repValue").textContent=String(reputation);$("carValue").textContent=carHealth+"%";$("districtValue").textContent=Math.max(1,visitedDistricts.size)+"/20";
    ui.speed.textContent = player.vehicle ? Math.round(Math.abs(player.vehicle.speed) * .17) + " mph" : "0 mph";
    ui.deliveries.textContent = String(deliveries);
    const chapter=currentCampaign();
    const hour = Math.floor(gameHour), minute = Math.floor((gameHour % 1) * 60);
    const pad = n => String(n).padStart(2, "0");
    ui.clock.textContent = "MON " + pad(hour) + ":" + pad(minute) + " · " + (hour < 6 || hour > 20 ? "NIGHT" : hour < 11 ? "MORNING" : hour < 17 ? "DAYTIME" : "EVENING");
    weatherLabel.textContent = rain ? "☂ RAIN OVER NORTHBRIDGE" : (hour < 6 || hour > 20 ? "☾ CLEAR NIGHT" : "☀ CLEAR SKIES");
    const nearest = nearestPoint(p.x, p.y, 112);
    const collectible = postcards.find(c => !c.found && Math.hypot(c.x - p.x, c.y - p.y) < 58);
    let prompt = player.vehicle
      ? '<span class="key">WASD</span> Drive <span class="key">E</span> Exit <span class="key">SPACE</span> Handbrake / drift'
      : '<span class="key">WASD</span> Move <span class="key">SHIFT</span> Sprint <span class="key">E</span> Enter car';
    if (nearest) prompt += ' <span style="opacity:.45">·</span> <span class="key">F</span> ' + (nearest.kind === "job" ? "Take a job" : "Look around");
    if (mission && Math.hypot(mission.x - p.x, mission.y - p.y) < 115) prompt += ' <span style="opacity:.45">·</span> <span class="key">F</span> Deliver parcel';
    if (collectible) prompt += ' <span style="opacity:.45">·</span> <span class="key">F</span> Collect postcard';
    ui.prompt.innerHTML = prompt;
    if(mission){const d=Math.round(Math.hypot(mission.x-p.x,mission.y-p.y));objectiveText.textContent="COURIER JOB · "+mission.name.toUpperCase()+" · "+d+" M AWAY";objectiveBar.style.width=Math.max(0,Math.min(100,100-d/34))+"%";}
    else if(chapter){const d=Math.round(Math.hypot(chapter.x-p.x,chapter.y-p.y));objectiveText.textContent="CHAPTER "+(campaignStep+1)+"/"+campaign.length+" · "+chapter.title.toUpperCase()+" · "+d+" M";objectiveBar.style.width=(campaignStep/campaign.length*100)+"%";}
    else{objectiveText.textContent="FREE ROAM · "+postcards.filter(c=>c.found).length+"/"+postcards.length+" POSTCARDS · "+reputation+" REPUTATION";objectiveBar.style.width=(postcards.filter(c=>c.found).length/postcards.length*100)+"%";}
    if(currentInterior||overlay)ui.prompt.innerHTML='<span class="key">ESC</span> Close panel';
    else if(nearest&&["home","cafe","shop","garage","arcade"].includes(nearest.kind))ui.prompt.innerHTML+='<span style="opacity:.45"> · </span><span class="key">F</span> Enter '+nearest.name;
    else if(chapter&&Math.hypot(chapter.x-p.x,chapter.y-p.y)<125)ui.prompt.innerHTML+='<span style="opacity:.45"> · </span><span class="key">F</span> Continue story';
  }

  function render() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    ctx.save();
    ctx.translate(-Math.round(camera.x), -Math.round(camera.y));
    drawGround();
    drawSkidMarks();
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
    if (started && !paused && !currentInterior && !overlay) update(dt);
    render();
    requestAnimationFrame(frame);
  }
  addEventListener("beforeunload",save);
  requestAnimationFrame(frame);
})();