// -- MAIN CONTROLLER --
// js/main.js

// DOM references and state variables for match/round.
const ctx = document.getElementById("c").getContext("2d");
const menuEl = document.getElementById("menu");
const overEl = document.getElementById("over");
const modeEl = document.getElementById("mode");
const ptsEl = document.getElementById("pts");
const nhpEl = document.getElementById("nhp");

let state = "MENU";
let sb = 0;
let sr = 0;
let maxS = 5;
let count = 6;
let maxNetHp = 10;
let netHp = 10;
let rage = false;
let loser = Math.random() < 0.5 ? "blue" : "red";
let cd = 0;
let tmr;
let keys = {};
let ball;
let players = [];

// Handle jump and arm-swing input when key pressed.
window.addEventListener("keydown", (e) => {
  const k = e.key.toLowerCase();
  if (!keys[k] && state === "PLAYING") {
    players.forEach((p) => {
      if (p.key === k && p.g) {
        const boost = rage ? 1.18 : 1.0;
        p.vy = -10.1 * boost;
        p.jDir = p.dir === "left" ? -1 : 1;
        p.vx = p.jDir * 5.0 * boost;
        p.hold = rage ? 20 : 17;
      }
    });
  }
  keys[k] = true;
});

// Release jump boost when key is held and released.
window.addEventListener("keyup", (e) => {
  const k = e.key.toLowerCase();
  keys[k] = false;
  players.forEach((p) => {
    if (p.key === k) p.hold = 0;
  });
});

//Reset net, ball serve, player positions, and 3-second countdown after a point was scored and the match is still continuing.
function startRound() {
  clearTimeout(tmr);
  netHp = maxNetHp;
  rage = false;

  const isBlue = loser === "blue";
  const arcServe = count === 2 || count === 4;
  ball = {
    x: isBlue ? 250 : W - 250,
    y: arcServe ? 260 : 230,
    vx: arcServe ? (isBlue ? 5.5 : -5.5) : 0,
    vy: arcServe ? -8.2 : -1.5,
    cd: 0
  };

  players = CFGS[count].map(([x, team, key, img]) => ({
    x,
    y: FLOOR - PH / 2,
    vx: 0,
    vy: 0,
    team,
    key,
    img,
    g: true,
    ang: 90,
    dir: team === "blue" ? "right" : "left",
    t: 0,
    netCd: 0,
    hold: 0,
    jDir: team === "blue" ? 1 : -1
  }));

  state = "CD";
  cd = 3;
  (function tick() {
    if (cd > 0) {
      tmr = setTimeout(() => {
        cd--;
        tick();
      }, 1000);
    } else {
      state = "PLAYING";
    }
  })();
}

// Start match based on data from menu inputs.
document.getElementById("startBtn").onclick = () => {
  if (document.activeElement) document.activeElement.blur();
  maxS = Math.max(1, parseInt(ptsEl.value, 10) || 5);
  maxNetHp = Math.max(1, parseInt(nhpEl.value, 10) || 10);
  count = parseInt(modeEl.value, 10) || 6;
  sb = sr = 0;
  menuEl.classList.add("hide");
  overEl.classList.add("hide");
  startRound();
};

//Return to main menu from the game over screen.
document.getElementById("menuBtn").onclick = () => {
  clearTimeout(tmr);
  state = "MENU";
  overEl.classList.add("hide");
  menuEl.classList.remove("hide");
};

// Main ~60fps animation and physics loop.
let last = 0;
(function loop(t) {
  if (t - last >= 16) {
    last = t;
    if (state === "PLAYING") step();
    draw();
  }
  requestAnimationFrame(loop);
})(0);