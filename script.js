(() => {
  const snowCanvas = document.querySelector('#snow');
  const context = snowCanvas?.getContext('2d', { alpha: true });
  const welcome = document.querySelector('#welcome-screen');
  const game = document.querySelector('#game-screen');
  const startButton = document.querySelector('#start-game');
  const backButton = document.querySelector('#back-to-welcome');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let flakes = [];
  let width = 0;
  let height = 0;
  let frame = 0;
  let lastTime = 0;
  const flakeCount = 110;

  const random = (min, max) => min + Math.random() * (max - min);

  function resizeSnow() {
    if (!snowCanvas || !context) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 1.6);
    width = window.innerWidth;
    height = window.innerHeight;
    snowCanvas.width = Math.round(width * ratio);
    snowCanvas.height = Math.round(height * ratio);
    snowCanvas.style.width = `${width}px`;
    snowCanvas.style.height = `${height}px`;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    flakes = Array.from({ length: Math.min(flakeCount, Math.round(width * height / 18500)) }, () => ({
      x: random(0, width),
      y: random(-height, height),
      radius: random(.65, 2.4),
      speed: random(15, 52),
      drift: random(-10, 10),
      phase: random(0, Math.PI * 2),
      alpha: random(.3, .83),
    }));
    if (reduceMotion.matches) drawSnow(0);
  }

  function drawSnow(time = 0) {
    if (!context || document.hidden) {
      frame = 0;
      return;
    }
    const delta = Math.min((time - (lastTime || time)) / 1000, .04);
    lastTime = time;
    context.clearRect(0, 0, width, height);
    context.fillStyle = '#fff';
    for (const flake of flakes) {
      flake.y += flake.speed * delta;
      flake.x += (flake.drift + Math.sin(time / 1600 + flake.phase) * 8) * delta;
      if (flake.y > height + 5) { flake.y = -5; flake.x = random(0, width); }
      if (flake.x < -5) flake.x = width + 5;
      if (flake.x > width + 5) flake.x = -5;
      context.globalAlpha = flake.alpha;
      context.beginPath();
      context.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
      context.fill();
    }
    context.globalAlpha = 1;
    if (reduceMotion.matches) frame = 0;
    else frame = window.requestAnimationFrame(drawSnow);
  }

  function startSnow() {
    if (frame) return;
    if (reduceMotion.matches) {
      drawSnow(0);
      return;
    }
    lastTime = 0;
    frame = window.requestAnimationFrame(drawSnow);
  }

  function stopSnow() {
    if (frame) window.cancelAnimationFrame(frame);
    frame = 0;
  }

  function setScreen(nextScreen) {
    const currentScreen = nextScreen === game ? welcome : game;
    const focusedButton = nextScreen === game ? backButton : startButton;
    nextScreen.hidden = false;
    nextScreen.setAttribute('aria-hidden', 'false');
    nextScreen.inert = false;
    currentScreen.inert = true;
    currentScreen.classList.remove('is-active');
    window.requestAnimationFrame(() => nextScreen.classList.add('is-active'));
    window.setTimeout(() => {
      currentScreen.hidden = true;
      currentScreen.setAttribute('aria-hidden', 'true');
      focusedButton?.focus({ preventScroll: true });
    }, 1000);
  }

  startButton?.addEventListener('click', () => setScreen(game));
  backButton?.addEventListener('click', () => setScreen(welcome));

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopSnow();
    else startSnow();
  });

  reduceMotion.addEventListener?.('change', () => {
    if (reduceMotion.matches) stopSnow();
    else startSnow();
  });

  window.addEventListener('resize', resizeSnow, { passive: true });
  resizeSnow();
  startSnow();
})();
