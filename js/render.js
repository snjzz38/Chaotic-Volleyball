// -- RENDERER --
// js/render.js

// Renders the court, net, Cranked-to-11 mode and banner, score, ball, rotating arms, players, and countdown.
function draw() {
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = "#27ae60";
  ctx.fillRect(0, FLOOR, W, H - FLOOR);

  if (state === "MENU") return;
  ctx.textAlign = "center";

  // Draw net with remaining HP or CT11 banner when it's destroyed.
  if (netHp > 0) {
    if (imgs.net) ctx.drawImage(imgs.net, W / 2 - NW / 2, FLOOR - NH, NW, NH);
    ctx.fillStyle = "#ff0";
    ctx.strokeStyle = "#000";
    ctx.lineWidth = 4;
    ctx.font = "bold 36px Arial";
    ctx.strokeText(netHp, W / 2, FLOOR - NH / 2);
    ctx.fillText(netHp, W / 2, FLOOR - NH / 2);
  } else {
    ctx.fillStyle = "#ff4757";
    ctx.strokeStyle = "#000";
    ctx.lineWidth = 3;
    ctx.font = "bold 24px Arial";
    const banner = "CRANKED TO 11! GOLDEN BALL = 2 PTS!";
    ctx.strokeText(banner, W / 2, 102);
    ctx.fillText(banner, W / 2, 102);
  }

  //Display scoreboard
  ctx.fillStyle = "#fff";
  ctx.font = "bold 40px Arial";
  ctx.fillText(`${sb} - ${sr}`, W / 2, 65);

  // Active volleyball (switches to golden vb in CT11 mode).
  const activeBall = rage && imgs.ballGold ? imgs.ballGold : imgs.ball;
  if (activeBall) {
    ctx.drawImage(activeBall, ball.x - BR, ball.y - BR, BR * 2, BR * 2);
  }

  // Draw arms, player bodies, rage AURA, and jump arrows when the player is on ground.
  for (const p of players) {
    if (state === "PLAYING") {
      const targetAng = keys[p.key] ? (p.team === "blue" ? -90 : 270) : 90;
      p.ang += (targetAng - p.ang) * (rage ? 0.28 : 0.18);
    }

    const py = p.y + PH / 3;
    const r = (p.ang * Math.PI) / 180;

    if (rage) {
      ctx.save();
      ctx.strokeStyle = "#ff5252";
      ctx.lineWidth = 5;
      ctx.strokeRect(p.x - PW / 2 - 4, p.y - PH / 2 - 4, PW + 8, PH + 8);
      ctx.restore();
    }

    const armImg = p.team === "blue" ? imgs.blueArm : imgs.redArm;
    ctx.save();
    ctx.translate(p.x, py);
    ctx.rotate(r - Math.PI / 2);
    if (armImg) {
      ctx.drawImage(armImg, -AW / 2, 0, AW, AL);
    } else {
      ctx.fillStyle = p.team === "blue" ? "#3498db" : "#e74c3c";
      ctx.fillRect(-AW / 2, 0, AW, AL);
      ctx.strokeRect(-AW / 2, 0, AW, AL);
    }
    ctx.restore();

    const spriteKey = rage && imgs[p.img + "_11"] ? p.img + "_11" : p.img;
    if (imgs[spriteKey]) {
      ctx.drawImage(imgs[spriteKey], p.x - PW / 2, p.y - PH / 2, PW, PH);
    }

    const arr = imgs[p.dir === "left" ? "leftArrow" : "rightArrow"];
    if (p.g && arr) {
      ctx.drawImage(arr, p.x - 24, p.y + PH / 2 + 1, 48, 48);
    }
  }

  // Countdown!
  if (state === "CD" && cd > 0) {
    ctx.fillStyle = "#ff0";
    ctx.font = "bold 100px Arial";
    ctx.fillText(cd, W / 2, H / 2 + 30);
  }
}
