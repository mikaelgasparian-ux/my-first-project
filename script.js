const start = document.getElementById('start');
start.addEventListener('click', () => {
  start.textContent = '🎵  ЗАСТАВКА ГОТОВА';
  start.classList.add('clicked');
  document.querySelector('.scene').classList.add('celebrate');
  setTimeout(() => { start.textContent = '▶  НАЧАТЬ ИГРУ'; start.classList.remove('clicked'); document.querySelector('.scene').classList.remove('celebrate'); }, 1800);
});
