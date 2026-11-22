/**
 * Celebration & Reward Visual Effects
 * Floating coins, confetti bursts, sticker award badges
 */

import { sound } from '../audio.js';

export function showRewardModal({ title, subtitle, icon, coins, onDismiss }) {
  sound.playVictory();

  const overlay = document.createElement('div');
  overlay.className = 'reward-overlay';

  overlay.innerHTML = `
    <div class="reward-card bounce-in">
      <div class="reward-sparkles">✨ 🎉 ✨</div>
      <h2 class="reward-title">${title}</h2>
      ${icon ? `<div class="reward-icon-box"><img src="${icon}" class="reward-icon" alt="Hadiah" /></div>` : ''}
      <p class="reward-subtitle">${subtitle || ''}</p>
      ${coins ? `
        <div class="reward-coins-pill">
          <img src="public/assets/items/coin.svg" class="coin-icon-small" alt="Koin" />
          <span>+${coins} Koin!</span>
        </div>
      ` : ''}
      <button class="btn btn-primary btn-large reward-btn" id="btn-claim-reward">
        Hore! Terima Kasih! 💖
      </button>
    </div>
  `;

  document.body.appendChild(overlay);
  createConfettiBurst();

  const claimBtn = overlay.querySelector('#btn-claim-reward');
  claimBtn.addEventListener('click', () => {
    sound.playPop();
    overlay.classList.add('fade-out');
    setTimeout(() => {
      overlay.remove();
      if (onDismiss) onDismiss();
    }, 300);
  });
}

export function createConfettiBurst() {
  const container = document.createElement('div');
  container.className = 'confetti-container';
  document.body.appendChild(container);

  const colors = ['#F59E0B', '#EF4444', '#10B981', '#3B82F6', '#EC4899', '#8B5CF6'];
  const count = 35;

  for (let i = 0; i < count; i++) {
    const el = document.createElement('div');
    el.className = 'confetti-piece';
    el.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
    el.style.left = `${Math.random() * 100}%`;
    el.style.top = `${-10 - Math.random() * 20}px`;
    el.style.width = `${10 + Math.random() * 12}px`;
    el.style.height = `${12 + Math.random() * 14}px`;
    el.style.animationDuration = `${1.5 + Math.random() * 1.5}s`;
    el.style.animationDelay = `${Math.random() * 0.4}s`;
    container.appendChild(el);
  }

  setTimeout(() => container.remove(), 3200);
}

export function animateCoinFly(startX, startY) {
  sound.playCoin();
  const coinCounter = document.getElementById('coin-counter-pill');
  if (!coinCounter) return;

  const targetRect = coinCounter.getBoundingClientRect();
  const targetX = targetRect.left + targetRect.width / 2;
  const targetY = targetRect.top + targetRect.height / 2;

  const coin = document.createElement('img');
  coin.src = 'public/assets/items/coin.svg';
  coin.className = 'flying-coin';
  coin.style.left = `${startX}px`;
  coin.style.top = `${startY}px`;

  document.body.appendChild(coin);

  // Animate with requestAnimationFrame or CSS transition
  setTimeout(() => {
    coin.style.transform = `translate(${targetX - startX}px, ${targetY - startY}px) scale(0.6)`;
    coin.style.opacity = '0.9';
  }, 20);

  setTimeout(() => {
    coin.remove();
    coinCounter.classList.add('coin-pulse');
    setTimeout(() => coinCounter.classList.remove('coin-pulse'), 400);
  }, 750);
}
