// -- PHYSICS ENGINE --
// js/physics.js

// Circle-vs-AABB helper for net and player collisions.
function hitRect(rx, ry, rw, rh, b) {
  const cx = Math.max(rx, Math.min(ball.x, rx + rw));
  const cy = Math.max(ry, Math.min(ball.y, ry + rh));
  const dx = ball.x - cx;
  const dy = ball.y - cy;
  const d = Math.hypot(dx, dy);

  if (d < BR) {
    const nx = d ? dx / d : (ball.x > rx + rw / 2 ? 1 : -1);
    const ny = d ? dy / d : -1;
    ball.x += nx * (BR - d);
    ball.y += ny * (BR - d);
    const dot = ball.vx * nx + ball.vy * ny;
    if (dot < 0) {
      ball.vx -= (1 + b) * dot * nx;
      ball.vy -= (1 + b) * dot * ny;
    }
  }
}

// Updates player movement, net HP, collisions, and ball physics.
function step() {
  const nl = W / 2 - NW / 2;
  const nr = W / 2 + NW / 2;
  const now = performance.now();

  if (netHp <= 0) rage = true;

  // 1. Update grounded/airborne players, holding-jump boost, and net interactions.
  for (const p of players) {
    if (keys[p.key] && p.hold > 0 && p.vy < 0) {
      p.vy -= rage ? 0.74 : 0.58;
      p.vx += p.jDir * (rage ? 0.40 : 0.30);
      p.hold--;
    } else {
      p.hold = 0;
    }

    p.prevY = p.y;
    p.vy += G;
    p.x += p.vx;
    p.y += p.vy;
    p.g = false;

    if (p.y >= FLOOR - PH / 2) {
      p.y = FLOOR - PH / 2;
      p.vy = 0;
      p.vx *= 0.82;
      p.g = true;
      p.hold = 0;
    }

    if (netHp > 0) {
      const hitNet = (p.team === "blue" && p.x + PW / 2 > nl) || (p.team === "red" && p.x - PW / 2 < nr);
      if (hitNet && p.y + PH / 2 > FLOOR - NH && now > p.netCd) {
        netHp = Math.max(0, netHp - 1);
        p.netCd = now + 300;
        p.vx = p.team === "blue" ? -5 : 5;
      }
      if (netHp > 0) {
        p.x = p.team === "blue"
          ? Math.max(PW / 2, Math.min(nl - PW / 2, p.x))
          : Math.max(nr + PW / 2, Math.min(W - PW / 2, p.x));
      }
    }

    p.x = Math.max(PW / 2, Math.min(W - PW / 2, p.x));
  }

  //2. Allow players to land/stack on top of other players' heads by treating it as the ground.
  for (let i = 0; i < players.length; i++) {
    for (let j = 0; j < players.length; j++) {
      if (i === j) continue;
      const top = players[i];
      const base = players[j];
      const topFeet = top.y + PH / 2;
      const prevFeet = top.prevY + PH / 2;
      const baseHead = base.y - PH / 2;
      if (Math.abs(top.x - base.x) < PW * 0.95 && top.vy >= 0 && prevFeet <= baseHead + 12 && topFeet >= baseHead) {
        top.y = baseHead - PH / 2;
        top.vy = 0;
        top.vx *= 0.82;
        top.g = true;
        top.hold = 0;
      }
    }
  }

  // 3. Separate overlapping players horizontally.
  for (let i = 0; i < players.length; i++) {
    for (let j = i + 1; j < players.length; j++) {
      const a = players[i];
      const b = players[j];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      if (Math.abs(dx) < PW && Math.abs(dy) < PH * 0.85) {
        const push = (PW - Math.abs(dx)) / 2;
        const dir = dx >= 0 ? 1 : -1;
        a.x -= dir * push;
        b.x += dir * push;
        [a.vx, b.vx] = [b.vx * 0.8, a.vx * 0.8];
      }
    }
  }

  // 4. Alternate jumpdirection arrows at a constant rate. 
  for (const p of players) {
    if (!p.g && (p.t += 0.85) > 40) {
      p.dir = p.dir === "left" ? "right" : "left";
      p.t = 0;
    }
  }

  //5. Sub-stepped ball movement, arena walls, net, arm capsule, and body collisions.
  ball.vy = Math.max(-16, ball.vy + BALL_G);
  const sub = 4;
  for (let s = 0; s < sub; s++) {
    ball.x += ball.vx / sub;
    ball.y += ball.vy / sub;

    if (ball.x < BR || ball.x > W - BR) {
      ball.x = Math.max(BR, Math.min(W - BR, ball.x));
      ball.vx *= -0.82;
    }
    if (ball.y < BR) {
      ball.y = BR;
      ball.vy = Math.abs(ball.vy) * 0.7;
    }
    if (netHp > 0) hitRect(nl, FLOOR - NH, NW, NH, 0.65);

    for (const p of players) {
      const py = p.y + PH / 3;
      const r = (p.ang * Math.PI) / 180;
      const ux = Math.cos(r);
      const uy = Math.sin(r);
      const px = -uy;
      const pyN = ux;
      const relX = ball.x - p.x;
      const relY = ball.y - py;
      const along = Math.max(0, Math.min(AL, relX * ux + relY * uy));
      const perp = Math.max(-AW / 2, Math.min(AW / 2, relX * px + relY * pyN));
      const cpX = p.x + ux * along + px * perp;
      const cpY = py + uy * along + pyN * perp;
      const dx = ball.x - cpX;
      const dy = ball.y - cpY;
      const dist = Math.hypot(dx, dy);

      if (dist < BR) {
        const nx = dist > 0.001 ? dx / dist : (p.team === "blue" ? 1 : -1);
        const ny = dist > 0.001 ? dy / dist : -1;
        ball.x = cpX + nx * BR;
        ball.y = cpY + ny * BR;

        const swinging = !!keys[p.key];
        const power = rage ? 1.65 : 1.0;
        const dot = ball.vx * nx + ball.vy * ny;
        if (dot < 0) {
          const bounce = swinging ? (rage ? 1.45 : 1.0) : (rage ? 1.15 : 0.8);
          ball.vx -= (1 + bounce) * dot * nx;
          ball.vy -= (1 + bounce) * dot * ny;
        }

        if (swinging) {
          const dirSign = p.team === "blue" ? 1 : -1;
          ball.vx = Math.max(Math.abs(ball.vx), 7.2 * power) * dirSign + ux * 3.8 * power;
          ball.vy = Math.min(ball.vy, -9.8 * power) + uy * 2.2;
        } else {
          ball.vx += nx * (rage ? 2.4 : 1.1);
          ball.vy = Math.min(ball.vy, rage ? -6.5 : -4.2);
        }

        const spd = Math.hypot(ball.vx, ball.vy);
        const cap = rage ? 24 : 13;
        if (spd > cap) {
          ball.vx = (ball.vx / spd) * cap;
          ball.vy = (ball.vy / spd) * cap;
        }
      } else {
        hitRect(p.x - PW / 2, p.y - PH / 2, PW, PH, rage ? 1.05 : 0.8);
      }
    }

    if (ball.y > FLOOR - 5) break;
  }

  // 6. Award points when ball hits the floor and either end match or start next round.
  if (ball.y > FLOOR - 5) {
    const ptsEarned = rage ? 2 : 1;
    if (ball.x > W / 2) {
      sr += ptsEarned;
      loser = "blue";
    } else {
      sb += ptsEarned;
      loser = "red";
    }

    if (sb >= maxS || sr >= maxS) {
      state = "OVER";
      document.getElementById("winTxt").textContent = (sb >= maxS ? "BLUE" : "RED") + " TEAM WINS!";
      overEl.classList.remove("hide");
    } else {
      startRound();
    }
  }
}