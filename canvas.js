let spaceCanvas = null;
let spaceCtx = null;
let activeStars = [];
let spaceDust = [];
let deepGalaxies = [];
let meteors = [];
let hasConfetti = false;
let confettiList = [];
let nebulaTimer = 0;

class Star {
  constructor(w, h) {
    this.x = Math.random() * w;
    this.y = Math.random() * h;
    this.size = Math.random() * 1.5;
    this.maxAlpha = Math.random() * 0.8 + 0.2;
    this.alpha = Math.random() * this.maxAlpha;
    this.fadeSpeed = Math.random() * 0.05 + 0.01;
    this.fadeDir = Math.random() > 0.5 ? 1 : -1;
    this.dx = (Math.random() - 0.5) * 0.08;
    this.dy = (Math.random() - 0.5) * 0.08;
  }
  
  update(w, h) {
    this.alpha += this.fadeSpeed * this.fadeDir;
    if (this.alpha >= this.maxAlpha) {
      this.alpha = this.maxAlpha;
      this.fadeDir = -1;
    } else if (this.alpha <= 0.05) {
      this.alpha = 0.05;
      this.fadeDir = 1;
    }
    
    this.x += this.dx;
    this.y += this.dy;
    if (this.x < 0) this.x = w;
    if (this.x > w) this.x = 0;
    if (this.y < 0) this.y = h;
    if (this.y > h) this.y = 0;
  }
  
  render(ctx) {
    ctx.fillStyle = `rgba(255, 255, 255, ${this.alpha})`;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fill();
  }
}

class DustParticle {
  constructor(w, h) {
    this.x = Math.random() * w;
    this.y = Math.random() * h;
    this.size = Math.random() * 2 + 1;
    this.color = Math.random() > 0.5 ? "rgba(0, 229, 255, 0.25)" : "rgba(139, 92, 246, 0.25)";
    this.speedY = Math.random() * 0.15 + 0.05;
    this.speedX = (Math.random() - 0.5) * 0.06;
  }
  
  update(w, h) {
    this.x += this.speedX;
    this.y += this.speedY;
    if (this.y > h) {
      this.y = 0;
      this.x = Math.random() * w;
    }
  }
  
  render(ctx) {
    ctx.fillStyle = this.color;
    ctx.shadowBlur = 10;
    ctx.shadowColor = this.color;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
  }
}

class Galaxy {
  constructor(w, h) {
    this.x = Math.random() * w;
    this.y = Math.random() * h;
    this.radius = Math.random() * 80 + 40;
    this.angle = Math.random() * Math.PI * 2;
    this.spinSpeed = (Math.random() * 0.0003 + 0.0001);
    this.color = Math.random() > 0.5 ? "rgba(139, 92, 246, 0.08)" : "rgba(26, 79, 255, 0.08)";
  }
  
  update() {
    this.angle += this.spinSpeed;
  }
  
  render(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);
    
    const grad = ctx.createRadialGradient(0, 0, 5, 0, 0, this.radius);
    grad.addColorStop(0, "rgba(255, 255, 255, 0.15)");
    grad.addColorStop(0.3, this.color);
    grad.addColorStop(0.7, "rgba(0, 229, 255, 0.02)");
    grad.addColorStop(1, "rgba(0, 0, 0, 0)");
    
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(0, 0, this.radius, this.radius * 0.45, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

class Meteor {
  constructor(w, h) {
    this.w = w;
    this.h = h;
    this.reset();
  }
  
  reset() {
    this.x = Math.random() * this.w * 0.8;
    this.y = Math.random() * this.h * 0.5;
    this.len = Math.random() * 80 + 45;
    this.speed = Math.random() * 8 + 6;
    this.angle = Math.PI / 6 + (Math.random() - 0.5) * 0.1;
    this.opacity = 1.0;
    this.fade = Math.random() * 0.015 + 0.015;
    this.delay = Math.random() * 600;
  }
  
  update() {
    if (this.delay > 0) {
      this.delay--;
      return;
    }
    
    this.x += Math.cos(this.angle) * this.speed;
    this.y += Math.sin(this.angle) * this.speed;
    this.opacity -= this.fade;
    
    if (this.opacity <= 0) {
      this.reset();
    }
  }
  
  render(ctx) {
    if (this.delay > 0 || this.opacity <= 0) return;
    
    ctx.strokeStyle = `rgba(0, 229, 255, ${this.opacity})`;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(this.x, this.y);
    ctx.lineTo(
      this.x - Math.cos(this.angle) * this.len,
      this.y - Math.sin(this.angle) * this.len
    );
    ctx.stroke();
  }
}

class Confetti {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.size = Math.random() * 4 + 1.5;
    this.color = `hsla(${Math.random() * 50 + 180}, 100%, 70%, ${Math.random() * 0.7 + 0.3})`;
    this.vx = (Math.random() - 0.5) * 8;
    this.vy = (Math.random() - 0.5) * 8 - 4;
    this.gravity = 0.12;
    this.alpha = 1.0;
    this.decay = Math.random() * 0.015 + 0.01;
  }
  
  update() {
    this.x += this.vx;
    this.y += this.vy;
    this.vy += this.gravity;
    this.alpha -= this.decay;
  }
  
  render(ctx) {
    ctx.save();
    ctx.globalAlpha = this.alpha;
    ctx.fillStyle = this.color;
    ctx.shadowBlur = 8;
    ctx.shadowColor = this.color;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function initUniverseBackground() {
  spaceCanvas = document.getElementById("space-canvas");
  if (!spaceCanvas) return;
  
  spaceCtx = spaceCanvas.getContext("2d");
  resizeSpaceCanvas();
  window.addEventListener("resize", resizeSpaceCanvas);
  
  activeStars = [];
  for (let i = 0; i < 160; i++) {
    activeStars.push(new Star(spaceCanvas.width, spaceCanvas.height));
  }
  
  spaceDust = [];
  for (let i = 0; i < 45; i++) {
    spaceDust.push(new DustParticle(spaceCanvas.width, spaceCanvas.height));
  }
  
  deepGalaxies = [];
  for (let i = 0; i < 3; i++) {
    deepGalaxies.push(new Galaxy(spaceCanvas.width, spaceCanvas.height));
  }
  
  meteors = [
    new Meteor(spaceCanvas.width, spaceCanvas.height),
    new Meteor(spaceCanvas.width, spaceCanvas.height)
  ];
  
  requestAnimationFrame(loopUniverse);
}

function resizeSpaceCanvas() {
  if (spaceCanvas) {
    spaceCanvas.width = window.innerWidth;
    spaceCanvas.height = window.innerHeight;
  }
}

function triggerVictoryConfetti() {
  hasConfetti = true;
  confettiList = [];
  const startX = spaceCanvas.width / 2;
  const startY = spaceCanvas.height / 2;
  for (let i = 0; i < 150; i++) {
    confettiList.push(new Confetti(startX, startY));
  }
}

function loopUniverse() {
  if (!spaceCtx || !spaceCanvas) return;
  
  spaceCtx.clearRect(0, 0, spaceCanvas.width, spaceCanvas.height);
  
  const spaceGrad = spaceCtx.createLinearGradient(0, 0, 0, spaceCanvas.height);
  spaceGrad.addColorStop(0, "#050816");
  spaceGrad.addColorStop(0.5, "#0b0c20");
  spaceGrad.addColorStop(1, "#050816");
  spaceCtx.fillStyle = spaceGrad;
  spaceCtx.fillRect(0, 0, spaceCanvas.width, spaceCanvas.height);
  
  drawNebulae();
  
  deepGalaxies.forEach(gal => {
    gal.update();
    gal.render(spaceCtx);
  });
  
  activeStars.forEach(star => {
    star.update(spaceCanvas.width, spaceCanvas.height);
    star.render(spaceCtx);
  });
  
  spaceDust.forEach(p => {
    p.update(spaceCanvas.width, spaceCanvas.height);
    p.render(spaceCtx);
  });
  
  meteors.forEach(s => {
    s.update();
    s.render(spaceCtx);
  });
  
  if (hasConfetti) {
    for (let i = confettiList.length - 1; i >= 0; i--) {
      const p = confettiList[i];
      p.update();
      p.render(spaceCtx);
      if (p.alpha <= 0) {
        confettiList.splice(i, 1);
      }
    }
    if (confettiList.length === 0) {
      hasConfetti = false;
    }
  }
  
  requestAnimationFrame(loopUniverse);
}

function drawNebulae() {
  nebulaTimer += 0.001;
  const cx1 = spaceCanvas.width * 0.25 + Math.sin(nebulaTimer) * 80;
  const cy1 = spaceCanvas.height * 0.35 + Math.cos(nebulaTimer) * 60;
  const r1 = 300 + Math.sin(nebulaTimer * 2) * 50;
  
  const cx2 = spaceCanvas.width * 0.75 + Math.cos(nebulaTimer * 0.7) * 90;
  const cy2 = spaceCanvas.height * 0.65 + Math.sin(nebulaTimer * 0.7) * 70;
  const r2 = 350 + Math.cos(nebulaTimer * 1.5) * 60;

  spaceCtx.save();
  spaceCtx.globalCompositeOperation = "screen";
  
  const grad1 = spaceCtx.createRadialGradient(cx1, cy1, 10, cx1, cy1, r1);
  grad1.addColorStop(0, "rgba(139, 92, 246, 0.08)");
  grad1.addColorStop(0.5, "rgba(26, 79, 255, 0.04)");
  grad1.addColorStop(1, "rgba(0, 0, 0, 0)");
  spaceCtx.fillStyle = grad1;
  spaceCtx.beginPath();
  spaceCtx.arc(cx1, cy1, r1, 0, Math.PI * 2);
  spaceCtx.fill();
  
  const grad2 = spaceCtx.createRadialGradient(cx2, cy2, 10, cx2, cy2, r2);
  grad2.addColorStop(0, "rgba(236, 72, 153, 0.05)");
  grad2.addColorStop(0.4, "rgba(0, 229, 255, 0.04)");
  grad2.addColorStop(1, "rgba(0, 0, 0, 0)");
  spaceCtx.fillStyle = grad2;
  spaceCtx.beginPath();
  spaceCtx.arc(cx2, cy2, r2, 0, Math.PI * 2);
  spaceCtx.fill();
  
  spaceCtx.restore();
}
