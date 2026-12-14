/**
 * achievements.js
 * Handles achievements, Web Audio sound effects (no autoplay), toast alerts,
 * random meme ticker messages, and Bhaiya's survival meter.
 */

export const MEME_MESSAGES = [
  "Sister's patience has left the chat.",
  "Bhaiya needs a software update.",
  "Only 2–3 years older, but acting 200 years older.",
  "Little Princess has entered the courtroom.",
  "Respect your judge, peasant.",
  "Bhaiya's overprotective mode has been activated.",
  "Shivani is growing up. Bhaiya refuses to update his mental image.",
  "Age difference: 2–3 years. Overprotectiveness: 200 years.",
  "Bhaiya's age is increasing slowly, but his maturity is still buffering.",
  "Only 2–3 years older, yet acting like her personal security department."
];

const ACHIEVEMENT_DEFS = [
  {
    id: 'royal-judge',
    title: 'Royal Judge Activated',
    desc: 'Entered The Sister Court and claimed the bench.',
    icon: '👑'
  },
  {
    id: 'drama-queen',
    title: 'Certified Drama Queen',
    desc: 'Exposed Bhaiya’s unnecessary sibling drama.',
    icon: '🎭'
  },
  {
    id: 'overprotective-exposed',
    title: 'Overprotective Brother Exposed',
    desc: 'Caught Bhaiya acting 200 years older despite a 2–3 year gap.',
    icon: '🛡️'
  },
  {
    id: 'failed-lawyer',
    title: 'Failed Defence Lawyer',
    desc: 'Rejected all three of Bhaiya’s desperate excuses.',
    icon: '📉'
  },
  {
    id: 'survived-anger',
    title: "Survived Sister's Anger",
    desc: 'Completed the Little Princess Mood Scanner with 0.01% odds.',
    icon: '🔥'
  },
  {
    id: 'pro-annoyance',
    title: 'Professional Annoyance',
    desc: 'Locked in Bhaiya’s official snack & royalty sentence.',
    icon: '🍫'
  }
];

export class CourtEffects {
  constructor() {
    this.unlocked = new Set();
    this.survival = 100;
    this.soundEnabled = this.loadSoundPref();
    this.audioCtx = null;
    this.lastMemeIndex = -1;

    this.elements = {
      achievementCount: document.getElementById('achievement-count'),
      achievementsList: document.getElementById('achievements-list'),
      achievementsModal: document.getElementById('achievements-modal'),
      toastRegion: document.getElementById('toast-region'),
      memeText: document.getElementById('meme-text'),
      survivalPct: document.getElementById('survival-pct'),
      survivalFill: document.getElementById('survival-fill'),
      soundBtn: document.getElementById('sound-toggle-btn'),
      soundIcon: document.getElementById('sound-icon')
    };

    this.renderAchievements();
    this.updateSoundUI();
    this.setSurvival(100);
  }

  loadSoundPref() {
    try {
      const saved = localStorage.getItem('sister_court_sound');
      return saved === null ? true : saved === 'true';
    } catch {
      return true;
    }
  }

  toggleSound() {
    this.soundEnabled = !this.soundEnabled;
    try {
      localStorage.setItem('sister_court_sound', String(this.soundEnabled));
    } catch {
      // Ignore storage errors in restricted modes
    }
    this.updateSoundUI();
    if (this.soundEnabled) {
      this.playTone('pop');
      this.showToast('🔊', 'AUDIO', 'Courtroom sound effects enabled.');
    } else {
      this.showToast('🔇', 'AUDIO', 'Sound effects muted.');
    }
  }

  updateSoundUI() {
    if (!this.elements.soundBtn || !this.elements.soundIcon) return;
    this.elements.soundBtn.setAttribute('aria-pressed', String(this.soundEnabled));
    this.elements.soundIcon.textContent = this.soundEnabled ? '🔊' : '🔇';
  }

  /**
   * Plays lightweight synthesized UI tones strictly on user interaction.
   */
  playTone(type = 'tap') {
    if (!this.soundEnabled) return;
    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;
      if (!this.audioCtx) {
        this.audioCtx = new AudioContextClass();
      }
      if (this.audioCtx.state === 'suspended') {
        this.audioCtx.resume();
      }

      const now = this.audioCtx.currentTime;
      const presets = {
        tap: [{ freq: 520, dur: 0.06, type: 'sine', delay: 0 }],
        pop: [{ freq: 620, dur: 0.07, type: 'triangle', delay: 0 }, { freq: 840, dur: 0.08, type: 'triangle', delay: 0.06 }],
        gavel: [{ freq: 180, dur: 0.11, type: 'square', delay: 0 }, { freq: 130, dur: 0.14, type: 'triangle', delay: 0.08 }],
        reject: [{ freq: 340, dur: 0.09, type: 'sawtooth', delay: 0 }, { freq: 230, dur: 0.14, type: 'sawtooth', delay: 0.08 }],
        trophy: [
          { freq: 523, dur: 0.08, type: 'triangle', delay: 0 },
          { freq: 659, dur: 0.08, type: 'triangle', delay: 0.08 },
          { freq: 784, dur: 0.16, type: 'triangle', delay: 0.16 }
        ],
        surprise: [
          { freq: 523, dur: 0.1, type: 'sine', delay: 0 },
          { freq: 659, dur: 0.1, type: 'sine', delay: 0.09 },
          { freq: 784, dur: 0.12, type: 'sine', delay: 0.18 },
          { freq: 1046, dur: 0.24, type: 'sine', delay: 0.28 }
        ]
      };

      const notes = presets[type] || presets.tap;
      notes.forEach(({ freq, dur, type: oscType, delay }) => {
        const osc = this.audioCtx.createOscillator();
        const gain = this.audioCtx.createGain();
        osc.type = oscType;
        osc.frequency.setValueAtTime(freq, now + delay);
        gain.gain.setValueAtTime(0.06, now + delay);
        gain.gain.exponentialRampToValueAtTime(0.001, now + delay + dur);
        osc.connect(gain);
        gain.connect(this.audioCtx.destination);
        osc.start(now + delay);
        osc.stop(now + delay + dur + 0.02);
      });
    } catch {
      // Fail silently if Web Audio is unavailable
    }
  }

  setSurvival(value) {
    const clamped = Math.max(0, Math.min(100, Number(value)));
    this.survival = clamped;
    const display = Number.isInteger(clamped) ? `${clamped}%` : `${clamped.toFixed(2)}%`;

    if (this.elements.survivalPct) {
      this.elements.survivalPct.textContent = display;
    }
    if (this.elements.survivalFill) {
      this.elements.survivalFill.style.width = `${Math.max(clamped, 3)}%`;
      this.elements.survivalFill.classList.toggle('is-critical', clamped <= 30);
    }
  }

  adjustSurvival(delta) {
    this.setSurvival(this.survival + delta);
  }

  nextMeme(customMessage = null) {
    if (!this.elements.memeText) return;
    if (customMessage) {
      this.elements.memeText.textContent = customMessage;
      return;
    }

    let nextIndex = Math.floor(Math.random() * MEME_MESSAGES.length);
    if (nextIndex === this.lastMemeIndex && MEME_MESSAGES.length > 1) {
      nextIndex = (nextIndex + 1) % MEME_MESSAGES.length;
    }
    this.lastMemeIndex = nextIndex;
    this.elements.memeText.textContent = MEME_MESSAGES[nextIndex];
  }

  unlockAchievement(id) {
    if (this.unlocked.has(id)) return false;
    const def = ACHIEVEMENT_DEFS.find((item) => item.id === id);
    if (!def) return false;

    this.unlocked.add(id);
    this.renderAchievements();
    this.playTone('trophy');
    this.showToast(def.icon, 'ACHIEVEMENT UNLOCKED', `${def.title} — ${def.desc}`);
    return true;
  }

  renderAchievements() {
    if (this.elements.achievementCount) {
      this.elements.achievementCount.textContent = `${this.unlocked.size}/${ACHIEVEMENT_DEFS.length}`;
    }
    if (!this.elements.achievementsList) return;

    this.elements.achievementsList.innerHTML = ACHIEVEMENT_DEFS.map((item) => {
      const isUnlocked = this.unlocked.has(item.id);
      return `
        <div class="achievement-item ${isUnlocked ? 'is-unlocked' : ''}">
          <span class="achievement-icon" aria-hidden="true">${isUnlocked ? item.icon : '🔒'}</span>
          <div>
            <div class="achievement-name">${item.title}</div>
            <div class="achievement-desc">${item.desc}</div>
          </div>
        </div>
      `;
    }).join('');
  }

  openAchievementsModal() {
    if (!this.elements.achievementsModal) return;
    this.elements.achievementsModal.hidden = false;
    this.playTone('tap');
  }

  closeAchievementsModal() {
    if (!this.elements.achievementsModal) return;
    this.elements.achievementsModal.hidden = true;
  }

  showToast(icon, kicker, message, duration = 3600) {
    if (!this.elements.toastRegion) return;

    // Cap visible toasts so mobile screen stays uncluttered
    while (this.elements.toastRegion.children.length >= 2) {
      this.elements.toastRegion.firstElementChild.remove();
    }

    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `
      <span class="toast-icon" aria-hidden="true">${icon}</span>
      <div class="toast-body">
        <span class="toast-kicker">${kicker}</span>
        <span>${message}</span>
      </div>
    `;
    this.elements.toastRegion.appendChild(toast);

    window.setTimeout(() => {
      toast.remove();
    }, duration);
  }

  reset() {
    this.unlocked.clear();
    this.renderAchievements();
    this.setSurvival(100);
    this.nextMeme("Little Princess has entered the courtroom.");
  }
}
