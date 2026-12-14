/**
 * defence.js
 * Screen 3: Bhaiya's desperate excuses and Judge Shivani's savage rejections.
 */

const EXCUSES = [
  {
    id: 'evil-twin',
    text: '"It wasn\'t me. It was my evil twin."'
  },
  {
    id: 'scientific-test',
    text: '"I was just testing your patience for scientific purposes."'
  },
  {
    id: 'elder-privileges',
    text: '"I am your elder brother. I have special privileges."'
  }
];

const SAVAGE_RESPONSES = [
  "Objection rejected. Your logic has left the chat.",
  "Even Google cannot find a valid excuse.",
  "Bhaiya, please stop embarrassing yourself.",
  "Being 2–3 years older is not a government-authorized license to annoy your sister.",
  "Defence lawyer fired. Case closed."
];

const REQUIRED_FAILS = 3;

export class DefenceController {
  constructor({ effects, navigator }) {
    this.effects = effects;
    this.navigator = navigator;
    this.failedAttempts = 0;
    this.usedExcuses = new Set();
    this.lastResponseIdx = -1;

    this.excusesList = document.getElementById('excuses-list');
    this.counterEl = document.getElementById('defence-counter');
    this.badgeEl = document.getElementById('defence-badge');
    this.rulingEl = document.getElementById('ruling-text');
    this.nextBtn = document.getElementById('defence-next-btn');

    this.render();
    this.bindEvents();
  }

  bindEvents() {
    if (this.nextBtn) {
      this.nextBtn.addEventListener('click', () => {
        this.effects.playTone('gavel');
        this.navigator.unlockScreen(4);
        this.navigator.goTo(4);
      });
    }
  }

  render() {
    if (!this.excusesList) return;

    this.excusesList.innerHTML = EXCUSES.map((excuse) => `
      <button type="button" class="excuse-btn" data-excuse-id="${excuse.id}">
        <span>${excuse.text}</span>
        <span class="excuse-status">TAP TO REJECT</span>
      </button>
    `).join('');

    this.excusesList.querySelectorAll('.excuse-btn').forEach((btn) => {
      btn.addEventListener('click', () => this.handleExcuse(btn));
    });

    this.updateStatus();
  }

  handleExcuse(btn) {
    const id = btn.dataset.excuseId;
    const isNewExcuse = !this.usedExcuses.has(id);

    this.usedExcuses.add(id);
    this.failedAttempts += 1;

    btn.classList.add('is-rejected');
    const status = btn.querySelector('.excuse-status');
    if (status) {
      status.textContent = 'OVERRULED ✗';
    }

    // Pick a savage response without repeating the exact previous line
    let idx = Math.floor(Math.random() * SAVAGE_RESPONSES.length);
    if (idx === this.lastResponseIdx && SAVAGE_RESPONSES.length > 1) {
      idx = (idx + 1) % SAVAGE_RESPONSES.length;
    }
    this.lastResponseIdx = idx;

    if (this.rulingEl) {
      this.rulingEl.textContent = `"${SAVAGE_RESPONSES[idx]}"`;
    }

    this.effects.playTone('reject');
    this.effects.adjustSurvival(isNewExcuse ? -10 : -4);
    this.effects.nextMeme();

    if (this.failedAttempts >= REQUIRED_FAILS) {
      this.effects.unlockAchievement('failed-lawyer');
    }

    this.updateStatus();
  }

  updateStatus() {
    if (this.counterEl) {
      this.counterEl.textContent = `${this.failedAttempts} / ${REQUIRED_FAILS}`;
    }

    if (this.badgeEl) {
      if (this.failedAttempts === 0) {
        this.badgeEl.textContent = 'LAWYER SWEATING 😅';
      } else if (this.failedAttempts < REQUIRED_FAILS) {
        this.badgeEl.textContent = 'EXCUSE CRUSHED 💥';
      } else {
        this.badgeEl.textContent = 'DEFENCE OBLITERATED 💀';
      }
    }

    if (this.nextBtn) {
      this.nextBtn.disabled = this.failedAttempts < REQUIRED_FAILS;
    }
  }

  reset() {
    this.failedAttempts = 0;
    this.usedExcuses.clear();
    this.lastResponseIdx = -1;
    if (this.rulingEl) {
      this.rulingEl.textContent = 'Waiting for Bhaiya to open his mouth and dig a deeper hole...';
    }
    this.render();
  }
}
