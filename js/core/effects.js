window.TN = window.TN || {};

TN.Effects = (function() {
  let canvas, ctx, particles = [], rafId = null;

  function enabled() {
    const s = TN.State && TN.State.get();
    return !s || s.settings.fxEnabled !== false;
  }

  function initAmbient() {
    canvas = document.getElementById("ambient-canvas");
    if (!canvas) return;
    ctx = canvas.getContext("2d");
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    particles = Array.from({ length: 46 }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      r: 1.1 + Math.random() * 2.2,
      vy: 0.18 + Math.random() * 0.45,
      vx: (Math.random() - 0.5) * 0.25,
      alpha: 0.18 + Math.random() * 0.48,
      hue: Math.random() > 0.35 ? "42, 82%, 68%" : "166, 65%, 60%"
    }));

    function loop() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (enabled()) {
        for (const p of particles) {
          p.y -= p.vy;
          p.x += p.vx;
          if (p.y < -8) { p.y = canvas.height + 8; p.x = Math.random() * canvas.width; }
          if (p.x < -8) p.x = canvas.width + 8;
          if (p.x > canvas.width + 8) p.x = -8;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = `hsla(${p.hue}, ${p.alpha})`;
          ctx.fill();
        }
      }
      rafId = requestAnimationFrame(loop);
    }
    if (!rafId) loop();
  }

  function flash(kind = "gold") {
    if (!enabled()) return;
    const ov = document.getElementById("fx-overlay");
    if (!ov) return;
    const el = document.createElement("div");
    el.className = "fx-flash " + kind;
    ov.appendChild(el);
    setTimeout(() => el.remove(), 700);
  }

  function shockwave(kind = "gold") {
    if (!enabled()) return;
    const ov = document.getElementById("fx-overlay");
    if (!ov) return;
    const el = document.createElement("div");
    el.className = "fx-shockwave " + kind;
    ov.appendChild(el);
    setTimeout(() => el.remove(), 900);
  }

  function shake() {
    if (!enabled()) return;
    const root = document.getElementById("app-root");
    if (!root) return;
    root.classList.remove("fx-shake");
    void root.offsetWidth;
    root.classList.add("fx-shake");
    setTimeout(() => root.classList.remove("fx-shake"), 440);
  }

  function floatText(text, color = "#f4d07d", x = null, y = null) {
    if (!enabled()) return;
    const ov = document.getElementById("fx-overlay");
    if (!ov) return;
    const el = document.createElement("div");
    el.className = "fx-float-text";
    el.textContent = text;
    el.style.color = color;
    const px = x !== null ? x : window.innerWidth * (0.42 + Math.random() * 0.16);
    const py = y !== null ? y : window.innerHeight * (0.38 + Math.random() * 0.14);
    el.style.left = px + "px";
    el.style.top = py + "px";
    ov.appendChild(el);
    setTimeout(() => el.remove(), 1300);
  }

  function toast(msg, kind = "gold", dur = 3600) {
    const box = document.getElementById("toast-container");
    if (!box) return;
    const el = document.createElement("div");
    el.className = `toast ${kind}`;
    el.innerHTML = msg;
    box.appendChild(el);
    setTimeout(() => {
      el.style.opacity = "0";
      el.style.transition = "opacity 0.25s";
      setTimeout(() => el.remove(), 260);
    }, dur);
  }

  function breakthroughFX(isGreat = true) {
    if (isGreat) {
      flash("gold");
      shockwave("gold");
      shake();
      TN.Audio.breakthrough();
    } else {
      flash("jade");
      shockwave("jade");
      TN.Audio.cultivate();
    }
  }

  function tribulationFX(success = true) {
    flash("");
    shake();
    TN.Audio.thunder();
    setTimeout(() => {
      if (success) { shockwave("gold"); floatText("ĐỘ KIẾP THÀNH CÔNG!", "#ffdf80"); }
      else { shockwave("crimson"); floatText("THƯƠNG TỔN ĐẠO CƠ!", "#ff6b6b"); }
    }, 180);
  }

  return { initAmbient, flash, shockwave, shake, floatText, toast, breakthroughFX, tribulationFX };
})();
