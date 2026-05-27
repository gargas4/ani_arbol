const CONFIG = {
  starCount: 160,
  particleCount: 45,
  shootingStarInterval: 3500,
  starSpeed: 0.18,
  particleSpeed: 0.35,
  nebulaSpeed: 0.00018,
  colors: {
    pink: "#ff3cac",
    purple: "#784ba0",
    blue: "#2b86c5",
    gold: "#ffd166"
  }
};

(() => {
  const canvas = document.getElementById("universeCanvas");

  if (!canvas) {
    return;
  }

  const ctx = canvas.getContext("2d", { alpha: true });
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  let width = 0;
  let height = 0;
  let dpr = 1;
  let stars = [];
  let particles = [];
  let shootingStars = [];
  let lastFrame = 0;
  let lastShootingStar = 0;

  function random(min, max) {
    return Math.random() * (max - min) + min;
  }

  function hexToRgb(hex) {
    const value = hex.replace("#", "");
    const bigint = parseInt(value, 16);

    return {
      r: (bigint >> 16) & 255,
      g: (bigint >> 8) & 255,
      b: bigint & 255
    };
  }

  function rgba(hex, alpha) {
    const color = hexToRgb(hex);
    return `rgba(${color.r}, ${color.g}, ${color.b}, ${alpha})`;
  }

  function isMobile() {
    return Math.min(window.innerWidth, window.innerHeight) < 720;
  }

  function getIntensity() {
    if (reducedMotion.matches) {
      return 0.45;
    }

    return isMobile() ? 0.68 : 1;
  }

  function resizeCanvas() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;

    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    buildScene();
  }

  function buildScene() {
    const intensity = getIntensity();
    const starTotal = Math.floor(CONFIG.starCount * intensity);
    const particleTotal = Math.floor(CONFIG.particleCount * intensity);

    stars = Array.from({ length: starTotal }, () => {
      const depth = random(0.25, 1);

      return {
        x: random(0, width),
        y: random(0, height),
        size: random(0.45, 1.9) * depth,
        alpha: random(0.25, 0.95),
        twinkle: random(0.005, 0.02),
        phase: random(0, Math.PI * 2),
        speed: CONFIG.starSpeed * depth,
        drift: random(-0.05, 0.08) * depth
      };
    });

    particles = Array.from({ length: particleTotal }, () => {
      const colorKeys = ["pink", "purple", "blue", "gold"];
      const colorKey = colorKeys[Math.floor(random(0, colorKeys.length))];

      return {
        x: random(0, width),
        y: random(0, height),
        radius: random(1.2, 3.8),
        alpha: random(0.16, 0.42),
        color: CONFIG.colors[colorKey],
        speedX: random(-0.18, 0.18) * CONFIG.particleSpeed,
        speedY: random(-0.26, -0.06) * CONFIG.particleSpeed,
        pulse: random(0.003, 0.011),
        phase: random(0, Math.PI * 2)
      };
    });
  }

  function drawBackground(time) {
    const gradient = ctx.createLinearGradient(0, 0, width, height);
    gradient.addColorStop(0, "#05040d");
    gradient.addColorStop(0.48, "#0d071b");
    gradient.addColorStop(1, "#02030a");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);

    drawNebula(width * 0.16, height * 0.2, width * 0.52, CONFIG.colors.pink, 0.2, time, 0.9);
    drawNebula(width * 0.82, height * 0.22, width * 0.48, CONFIG.colors.blue, 0.16, time, 1.2);
    drawNebula(width * 0.5, height * 0.78, width * 0.62, CONFIG.colors.purple, 0.17, time, 0.65);
    drawNebula(width * 0.68, height * 0.62, width * 0.34, CONFIG.colors.gold, 0.09, time, 1.45);
  }

  function drawNebula(x, y, radius, color, alpha, time, offset) {
    const motionScale = reducedMotion.matches ? 0.15 : 1;
    const driftX = Math.cos(time * CONFIG.nebulaSpeed * offset) * 34 * motionScale;
    const driftY = Math.sin(time * CONFIG.nebulaSpeed * offset) * 26 * motionScale;
    const nebula = ctx.createRadialGradient(
      x + driftX,
      y + driftY,
      0,
      x + driftX,
      y + driftY,
      radius
    );

    nebula.addColorStop(0, rgba(color, alpha));
    nebula.addColorStop(0.35, rgba(color, alpha * 0.34));
    nebula.addColorStop(1, rgba(color, 0));

    ctx.fillStyle = nebula;
    ctx.fillRect(0, 0, width, height);
  }

  function drawStars(delta, time) {
    stars.forEach((star) => {
      if (!reducedMotion.matches) {
        star.y += star.speed * delta * 0.05;
        star.x += star.drift * delta * 0.05;
      }

      if (star.y > height + 8) {
        star.y = -8;
        star.x = random(0, width);
      }

      if (star.x < -8) {
        star.x = width + 8;
      }

      if (star.x > width + 8) {
        star.x = -8;
      }

      const glow = star.alpha + Math.sin(time * star.twinkle + star.phase) * 0.22;
      ctx.beginPath();
      ctx.fillStyle = `rgba(255, 255, 255, ${Math.max(0.1, glow)})`;
      ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  function drawParticles(delta, time) {
    particles.forEach((particle) => {
      if (!reducedMotion.matches) {
        particle.x += particle.speedX * delta * 0.08;
        particle.y += particle.speedY * delta * 0.08;
      }

      if (particle.y < -20) {
        particle.y = height + 20;
        particle.x = random(0, width);
      }

      if (particle.x < -20) {
        particle.x = width + 20;
      }

      if (particle.x > width + 20) {
        particle.x = -20;
      }

      const alpha = particle.alpha + Math.sin(time * particle.pulse + particle.phase) * 0.12;
      const glow = ctx.createRadialGradient(
        particle.x,
        particle.y,
        0,
        particle.x,
        particle.y,
        particle.radius * 8
      );

      glow.addColorStop(0, rgba(particle.color, Math.max(0.08, alpha)));
      glow.addColorStop(1, rgba(particle.color, 0));

      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(particle.x, particle.y, particle.radius * 8, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  function spawnShootingStar(time) {
    if (reducedMotion.matches || time - lastShootingStar < CONFIG.shootingStarInterval) {
      return;
    }

    lastShootingStar = time + random(-900, 900);

    if (Math.random() > 0.78) {
      shootingStars.push({
        x: random(width * 0.18, width * 0.92),
        y: random(-40, height * 0.36),
        length: random(120, 230),
        speed: random(8, 14),
        life: 0,
        maxLife: random(38, 58),
        color: Math.random() > 0.72 ? CONFIG.colors.gold : "#ffffff"
      });
    }
  }

  function drawShootingStars() {
    shootingStars = shootingStars.filter((star) => {
      star.x -= star.speed;
      star.y += star.speed * 0.42;
      star.life += 1;

      const alpha = 1 - star.life / star.maxLife;
      const trail = ctx.createLinearGradient(
        star.x,
        star.y,
        star.x + star.length,
        star.y - star.length * 0.42
      );

      trail.addColorStop(0, rgba(star.color, Math.max(0, alpha)));
      trail.addColorStop(1, rgba(star.color, 0));

      ctx.strokeStyle = trail;
      ctx.lineWidth = 2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(star.x, star.y);
      ctx.lineTo(star.x + star.length, star.y - star.length * 0.42);
      ctx.stroke();

      return star.life < star.maxLife;
    });
  }

  function animate(time = 0) {
    const delta = Math.min(time - lastFrame || 16, 42);
    lastFrame = time;

    drawBackground(time);
    drawStars(delta, time);
    drawParticles(delta, time);
    spawnShootingStar(time);
    drawShootingStars();

    requestAnimationFrame(animate);
  }

  window.addEventListener("resize", resizeCanvas);

  if (reducedMotion.addEventListener) {
    reducedMotion.addEventListener("change", buildScene);
  } else if (reducedMotion.addListener) {
    reducedMotion.addListener(buildScene);
  }

  resizeCanvas();
  requestAnimationFrame(animate);
})();
