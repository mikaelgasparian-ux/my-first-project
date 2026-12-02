(() => {
  const experience = document.querySelector('#experience');
  const snowCanvas = document.querySelector('#snow');
  const context = snowCanvas?.getContext('2d', { alpha: true });
  const welcome = document.querySelector('#welcome-screen');
  const game = document.querySelector('#game-screen');
  const startButton = document.querySelector('#start-game');
  const backButton = document.querySelector('#back-to-welcome');
  const fullscreenButton = document.querySelector('#fullscreen-toggle');
  const fullscreenLabel = document.querySelector('#fullscreen-label');
  const grid = document.querySelector('#number-grid');
  const toast = document.querySelector('#ui-toast');
  const resetDialog = document.querySelector('#reset-dialog');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  const STORAGE_KEY = 'muzloto-game-state-v2';
  const GAME_SIZE = 40;
  const tracks = Array.from({ length: GAME_SIZE }, (_, index) => {
    const number = index + 1;
    const demoTrack = {
      1: { audioPath: 'assets/audio/001.mp3', artist: 'Фактор 2', title: 'Красавица' },
      2: { audioPath: 'assets/audio/002.mp3', artist: 'Татьяна Буланова', title: 'Мой ненаглядный' },
    }[number];
    return {
      number,
      audioPath: demoTrack?.audioPath || null,
      artist: demoTrack?.artist || null,
      title: demoTrack?.title || null,
    };
  });

  const initialState = () => ({
    currentNumber: null,
    playedNumbers: [],
    answerRevealed: false,
    gameComplete: false,
  });

  function copyState(value) {
    return {
      currentNumber: value.currentNumber,
      playedNumbers: [...value.playedNumbers],
      answerRevealed: value.answerRevealed,
      gameComplete: value.gameComplete,
    };
  }

  function isValidNumber(value) {
    return Number.isInteger(value) && value >= 1 && value <= GAME_SIZE;
  }

  function loadState() {
    try {
      const saved = JSON.parse(window.sessionStorage.getItem(STORAGE_KEY) || 'null');
      if (!saved || typeof saved !== 'object') return initialState();
      const playedNumbers = Array.isArray(saved.playedNumbers)
        ? [...new Set(saved.playedNumbers.filter(isValidNumber))]
        : [];
      const currentNumber = isValidNumber(saved.currentNumber) ? saved.currentNumber : null;
      return {
        currentNumber,
        playedNumbers,
        answerRevealed: Boolean(saved.answerRevealed) && currentNumber !== null,
        gameComplete: Boolean(saved.gameComplete),
      };
    } catch {
      return initialState();
    }
  }

  let state = loadState();
  state.gameComplete = selectedCount() === GAME_SIZE;
  let undoStack = [];
  let activeAudio = null;
  let toastTimer = 0;
  let flakes = [];
  let snowWidth = 0;
  let snowHeight = 0;
  let snowFrame = 0;
  let lastSnowTime = 0;

  const random = (min, max) => min + Math.random() * (max - min);
  const padNumber = number => String(number).padStart(2, '0');

  function saveState() {
    try {
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // The in-memory game remains usable when session storage is blocked.
    }
  }

  function rememberAction() {
    undoStack.push(copyState(state));
    if (undoStack.length > 40) undoStack.shift();
  }

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove('is-visible'), 3000);
  }

  function stopAudio() {
    if (!activeAudio) return;
    activeAudio.pause();
    activeAudio.currentTime = 0;
    activeAudio = null;
  }

  function makeNumberTile(number) {
    const tile = document.createElement('button');
    tile.type = 'button';
    tile.className = 'number-tile';
    tile.dataset.number = String(number);
    tile.setAttribute('aria-pressed', 'false');
    tile.innerHTML = `<span class="tile-number">${padNumber(number)}</span><span class="tile-state">СВОБОДЕН</span>`;
    tile.addEventListener('click', () => selectNumber(number));
    return tile;
  }

  function buildNumberGrid() {
    if (!grid) return;
    const fragment = document.createDocumentFragment();
    for (let number = 1; number <= GAME_SIZE; number += 1) fragment.append(makeNumberTile(number));
    grid.replaceChildren(fragment);
  }

  function selectedCount() {
    return new Set([...state.playedNumbers, ...(state.currentNumber ? [state.currentNumber] : [])]).size;
  }

  function getBarrelStatus() {
    if (state.gameComplete) return 'ИГРА ЗАВЕРШЕНА';
    if (!state.currentNumber) return 'ОЖИДАЕМ ПЕРВЫЙ НОМЕР';
    if (state.playbackStatus === 'paused') return 'КОМПОЗИЦИЯ НА ПАУЗЕ';
    if (state.playbackStatus === 'playing') return 'СЕЙЧАС ИГРАЕТ';
    return `НОМЕР ${padNumber(state.currentNumber)} ВЫБРАН`;
  }

  function renderGame() {
    const currentNumber = state.currentNumber;
    const played = new Set(state.playedNumbers);

    grid?.querySelectorAll('.number-tile').forEach(tile => {
      const number = Number(tile.dataset.number);
      const isCurrent = currentNumber === number;
      const isPlayed = played.has(number) && !isCurrent;
      tile.classList.toggle('is-current', isCurrent);
      tile.classList.toggle('is-played', isPlayed);
      tile.dataset.state = isCurrent ? 'current' : isPlayed ? 'played' : 'free';
      tile.setAttribute('aria-pressed', String(isCurrent));
      tile.setAttribute('aria-label', `Номер ${number}: ${isCurrent ? 'текущий' : isPlayed ? 'сыгран' : 'свободен'}`);
      const status = tile.querySelector('.tile-state');
      if (status) status.textContent = isCurrent ? 'ТЕКУЩИЙ' : isPlayed ? 'СЫГРАН' : 'СВОБОДЕН';
    });

    const numberDisplay = document.querySelector('#current-number');
    if (numberDisplay) {
      numberDisplay.textContent = currentNumber ? padNumber(currentNumber) : '—';
      numberDisplay.classList.remove('is-changing');
      if (currentNumber) requestAnimationFrame(() => numberDisplay.classList.add('is-changing'));
    }

    const barrelStatus = document.querySelector('#barrel-status');
    const barrelHint = document.querySelector('#barrel-hint');
    document.querySelector('.barrel-card')?.classList.toggle('is-lit', Boolean(currentNumber));
    if (barrelStatus) barrelStatus.textContent = getBarrelStatus();
    if (barrelHint) {
      barrelHint.textContent = currentNumber
        ? 'Запуск композиции — отдельной кнопкой'
        : 'Выберите номер на игровом поле';
    }

    const drawnCount = document.querySelector('#drawn-count');
    if (drawnCount) drawnCount.textContent = String(selectedCount());

    const track = tracks.find(item => item.number === currentNumber);
    const answerHidden = document.querySelector('#answer-hidden');
    const answerDetails = document.querySelector('#answer-details');
    const songCard = document.querySelector('.song-card');
    if (answerHidden) answerHidden.hidden = Boolean(state.answerRevealed && track);
    if (answerDetails) answerDetails.hidden = !(state.answerRevealed && track);
    songCard?.classList.toggle('is-revealed', Boolean(state.answerRevealed && track));
    const artist = document.querySelector('#song-artist');
    const title = document.querySelector('#song-title');
    if (artist) artist.textContent = track?.artist || 'Не добавлен';
    if (title) title.textContent = track?.title || 'Данные не внесены';

    const playButton = document.querySelector('#action-play');
    const pauseButton = document.querySelector('#action-pause');
    const repeatButton = document.querySelector('#action-repeat');
    const stopButton = document.querySelector('#action-stop');
    const revealButton = document.querySelector('#action-reveal');
    const undoButton = document.querySelector('#action-undo');
    if (playButton) playButton.disabled = !currentNumber;
    if (pauseButton) pauseButton.disabled = !currentNumber;
    if (repeatButton) repeatButton.disabled = !currentNumber;
    if (stopButton) stopButton.disabled = !currentNumber;
    if (revealButton) {
      revealButton.disabled = !currentNumber;
      const label = state.answerRevealed ? 'Скрыть ответ' : 'Показать ответ';
      revealButton.setAttribute('aria-label', label);
      revealButton.setAttribute('title', label);
    }
    if (undoButton) undoButton.disabled = undoStack.length === 0;
  }

  function updateGameState() {
    state.gameComplete = selectedCount() === GAME_SIZE;
    saveState();
    renderGame();
  }

  function selectNumber(number) {
    if (!isValidNumber(number)) {
      showToast('Выберите бочонок с номером от 1 до 40.');
      return;
    }
    if (state.currentNumber === number) {
      showToast(`Бочонок №${padNumber(number)} уже выбран.`);
      return;
    }

    rememberAction();
    stopAudio();
    state.currentNumber = number;
    state.answerRevealed = false;
    state.playbackStatus = 'idle';
    state.gameComplete = selectedCount() === GAME_SIZE;
    updateGameState();
  }

  function revealAnswer() {
    if (!state.currentNumber) {
      showToast('Сначала выберите номер на игровом поле.');
      return;
    }
    rememberAction();
    state.answerRevealed = !state.answerRevealed;
    updateGameState();
  }

  function playSelectedTrack(repeat = false) {
    if (!state.currentNumber) {
      showToast('Сначала выберите номер композиции.');
      return;
    }
    const track = tracks.find(item => item.number === state.currentNumber);
    if (!track?.audioPath) {
      showToast(`Аудио для номера ${padNumber(state.currentNumber)} пока не подключено.`);
      return;
    }
    if (!activeAudio || activeAudio.src !== new URL(track.audioPath, window.location.href).href) {
      stopAudio();
      activeAudio = new Audio(track.audioPath);
    }
    const audio = activeAudio;
    const number = state.currentNumber;
    audio.loop = repeat;
    audio.currentTime = 0;
    audio.play().then(() => {
      if (activeAudio !== audio || state.currentNumber !== number) return;
      state.playbackStatus = 'playing';
      state.playedNumbers = [...new Set([...state.playedNumbers, number])];
      updateGameState();
    }).catch(() => {
      if (activeAudio !== audio || state.currentNumber !== number) return;
      state.playbackStatus = 'idle';
      renderGame();
      showToast('Не удалось запустить аудиофайл этого номера.');
    });
  }

  function togglePause() {
    if (!state.currentNumber) {
      showToast('Сначала выберите номер композиции.');
      return;
    }
    if (!activeAudio) {
      showToast(`Аудио для номера ${padNumber(state.currentNumber)} пока не подключено.`);
      return;
    }
    if (activeAudio.paused) {
      activeAudio.play().then(() => {
        state.playbackStatus = 'playing';
        renderGame();
      }).catch(() => showToast('Не удалось продолжить воспроизведение.'));
    } else {
      activeAudio.pause();
      state.playbackStatus = 'paused';
      renderGame();
    }
  }

  function stopSelectedTrack() {
    if (!state.currentNumber) {
      showToast('Сначала выберите номер композиции.');
      return;
    }
    if (!activeAudio) {
      showToast(`Аудио для номера ${padNumber(state.currentNumber)} пока не подключено.`);
      return;
    }
    stopAudio();
    state.playbackStatus = 'idle';
    renderGame();
    showToast('Воспроизведение остановлено.');
  }

  function undoLastAction() {
    const previous = undoStack.pop();
    if (!previous) {
      showToast('Пока нечего отменять.');
      return;
    }
    stopAudio();
    state = previous;
    state.playbackStatus = 'idle';
    updateGameState();
  }

  function resetGame() {
    rememberAction();
    stopAudio();
    state = initialState();
    updateGameState();
    resetDialog?.close();
    showToast('Игра сброшена. Можно начинать новый раунд.');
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

  async function toggleFullscreen() {
    const isFullscreen = document.fullscreenElement || document.webkitFullscreenElement;
    try {
      if (isFullscreen) {
        if (document.exitFullscreen) await document.exitFullscreen();
        else document.webkitExitFullscreen?.();
        return;
      }
      if (experience?.requestFullscreen) await experience.requestFullscreen();
      else if (experience?.webkitRequestFullscreen) experience.webkitRequestFullscreen();
      else showToast('Полноэкранный режим не поддерживается этим браузером.');
    } catch {
      showToast('Не удалось включить полноэкранный режим. Попробуйте клавишу F11.');
    }
  }

  function updateFullscreenButton() {
    const active = Boolean(document.fullscreenElement || document.webkitFullscreenElement);
    const label = active ? 'ВЫЙТИ' : 'НА ВЕСЬ ЭКРАН';
    if (fullscreenLabel) fullscreenLabel.textContent = label;
    fullscreenButton?.setAttribute('aria-label', active ? 'Выйти из полноэкранного режима' : 'На весь экран');
    fullscreenButton?.setAttribute('title', active ? 'Выйти из полноэкранного режима' : 'На весь экран');
    fullscreenButton?.setAttribute('aria-pressed', String(active));
  }

  function resizeSnow() {
    if (!snowCanvas || !context) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 1.6);
    snowWidth = window.innerWidth;
    snowHeight = window.innerHeight;
    snowCanvas.width = Math.round(snowWidth * ratio);
    snowCanvas.height = Math.round(snowHeight * ratio);
    snowCanvas.style.width = `${snowWidth}px`;
    snowCanvas.style.height = `${snowHeight}px`;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    flakes = Array.from({ length: Math.min(110, Math.round(snowWidth * snowHeight / 18500)) }, () => ({
      x: random(0, snowWidth),
      y: random(-snowHeight, snowHeight),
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
      snowFrame = 0;
      return;
    }
    const delta = Math.min((time - (lastSnowTime || time)) / 1000, .04);
    lastSnowTime = time;
    context.clearRect(0, 0, snowWidth, snowHeight);
    context.fillStyle = '#fff';
    for (const flake of flakes) {
      flake.y += flake.speed * delta;
      flake.x += (flake.drift + Math.sin(time / 1600 + flake.phase) * 8) * delta;
      if (flake.y > snowHeight + 5) { flake.y = -5; flake.x = random(0, snowWidth); }
      if (flake.x < -5) flake.x = snowWidth + 5;
      if (flake.x > snowWidth + 5) flake.x = -5;
      context.globalAlpha = flake.alpha;
      context.beginPath();
      context.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
      context.fill();
    }
    context.globalAlpha = 1;
    if (reduceMotion.matches) snowFrame = 0;
    else snowFrame = window.requestAnimationFrame(drawSnow);
  }

  function startSnow() {
    if (snowFrame) return;
    if (reduceMotion.matches) {
      drawSnow(0);
      return;
    }
    lastSnowTime = 0;
    snowFrame = window.requestAnimationFrame(drawSnow);
  }

  function stopSnow() {
    if (snowFrame) window.cancelAnimationFrame(snowFrame);
    snowFrame = 0;
  }

  buildNumberGrid();
  renderGame();
  startButton?.addEventListener('click', () => setScreen(game));
  backButton?.addEventListener('click', () => setScreen(welcome));
  fullscreenButton?.addEventListener('click', toggleFullscreen);
  document.querySelector('#action-play')?.addEventListener('click', () => playSelectedTrack());
  document.querySelector('#action-pause')?.addEventListener('click', togglePause);
  document.querySelector('#action-repeat')?.addEventListener('click', () => playSelectedTrack(true));
  document.querySelector('#action-stop')?.addEventListener('click', stopSelectedTrack);
  document.querySelector('#action-reveal')?.addEventListener('click', revealAnswer);
  document.querySelector('#action-undo')?.addEventListener('click', undoLastAction);
  document.querySelector('#action-reset')?.addEventListener('click', () => resetDialog?.showModal());
  document.querySelector('#cancel-reset')?.addEventListener('click', () => resetDialog?.close());
  document.querySelector('#confirm-reset')?.addEventListener('click', resetGame);

  document.addEventListener('fullscreenchange', updateFullscreenButton);
  document.addEventListener('webkitfullscreenchange', updateFullscreenButton);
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
  updateFullscreenButton();
})();
