/**
 * surprises.js
 * Screen 6: Locked gift box animation, lightweight canvas confetti,
 * heartfelt personalized message, and final chance ruling.
 */

export class SurpriseController {
  constructor({ effects, onReplay }) {
    this.effects = effects;
    this.onReplay = onReplay;
    this.isOpened = false;
    this.confettiFrame = null;

    this.giftStage = document.getElementById('gift-stage');
    this.giftBox = document.getElementById('gift-box');
    this.openBtn = document.getElementById('open-surprise-btn');
    this.letterCard = document.getElementById('letter-card');
    this.yesBtn = document.getElementById('verdict-yes-btn');
    this.noBtn = document.getElementById('verdict-no-btn');
    this.verdictResult = document.getElementById('verdict-result');
    this.replayBtn = document.getElementById('replay-court-btn');
    this.canvas = document.getElementById('confetti-canvas');

    this.bindEvents();
  }

  bindEvents() {
    const handleOpen = () => this.openSurprise();
    if (this.giftBox) this.giftBox.addEventListener('click', handleOpen);
    if (this.openBtn) this.openBtn.addEventListener('click', handleOpen);

    if (this.yesBtn) {
      this.yesBtn.addEventListener('click', () => this.handleVerdict(true));
    }

    if (this.noBtn) {
      this.noBtn.addEventListener('click', () => this.handleVerdict(false));
    }

    if (this.replayBtn) {
      this.replayBtn.addEventListener('click', () => {
        if (typeof this.onReplay === 'function') {
          this.onReplay();
        }
      });
    }
  }

  openSurprise() {
    if (this.isOpened) return;
    this.isOpened = true;

    this.effects.playTone('surprise');
    if (this.giftBox) this.giftBox.classList.add('is-opening');

    window.setTimeout(() => {
      if (this.giftStage) this.giftStage.hidden = true;
      if (this.letterCard) {
        this.letterCard.hidden = false;
        this.letterCard.classList.add('animate-pop-in');
      }
      this.launchConfetti();
      this.effects.nextMeme('Heartfelt exhibit unsealed for Little Princess Shivani ❤️');
    }, 360);
  }

  handleVerdict(granted) {
    if (!this.verdictResult) return;
    this.verdictResult.hidden = false;
    this.verdictResult.classList.remove('is-yes', 'is-no');

    if (granted) {
      this.verdictResult.classList.add('is-yes');
      this.verdictResult.innerHTML =
        'PROBATION GRANTED! 🎉<span class="verdict-sub">Thank you, Little Princess. Bhaiya promises slightly less drama and extra snacks! ❤️</span>';
      this.effects.setSurvival(100);
      this.effects.playTone('trophy');
      this.launchConfetti();
    } else {
      this.verdictResult.classList.add('is-no');
      this.verdictResult.innerHTML =
        'CASE REOPENED. BHAIYA IS COOKED. 💀<span class="verdict-sub">Fair ruling, Your Honour. Bhaiya accepts his fate and still loves his Little Princess anyway!</span>';
      this.effects.setSurvival(0);
      this.effects.playTone('reject');
    }
  }

  launchConfetti() {
    if (!this.canvas) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = this.canvas.getContext('2d');
    if (!ctx) return;

    this.stopConfetti();

    const width = (this.canvas.width = window.innerWidth);
    const height = (this.canvas.height = window.innerHeight);
    const colors = ['#C28BFF', '#FF82C6', '#FFC1E1', '#FFE49A', '#F8EFFF'];

    const particles = Array.from({ length: 72 }, () => ({
      x: Math.random() * width,
      y: -20 - Math.random() * height * 0.35,
      size: 6 + Math.random() * 6,
      speedY: 2.2 + Math.random() * 3.4,
      speedX: (Math.random() - 0.5) * 2.4,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.16,
      color: colors[Math.floor(Math.random() * colors.length)]
    }));

    const startTime = performance.now();
    const duration = 3400;

    const tick = (now) => {
      const elapsed = now - startTime;
      ctx.clearRect(0, 0, width, height);

      particles.forEach((p) => {
        p.x += p.speedX;
        p.y += p.speedY;
        p.angle += p.spin;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = Math.max(0, 1 - elapsed / duration);
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
        ctx.restore();
      });

      if (elapsed < duration) {
        this.confettiFrame = window.requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, width, height);
        this.confettiFrame = null;
      }
    };

    this.confettiFrame = window.requestAnimationFrame(tick);
  }

  stopConfetti() {
    if (this.confettiFrame !== null) {
      window.cancelAnimationFrame(this.confettiFrame);
      this.confettiFrame = null;
    }
    if (this.canvas) {
      const ctx = this.canvas.getContext('2d');
      if (ctx) ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }
  }

  reset() {
    this.isOpened = false;
    this.stopConfetti();
    if (this.giftStage) this.giftStage.hidden = false;
    if (this.giftBox) this.giftBox.classList.remove('is-opening');
    if (this.letterCard) this.letterCard.hidden = true;
    if (this.verdictResult) {
      this.verdictResult.hidden = true;
      this.verdictResult.innerHTML = '';
      this.verdictResult.classList.remove('is-yes', 'is-no');
    }
  }
}
