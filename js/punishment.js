/**
 * punishment.js
 * Screen 5: Multi-select punishment cards and official funny court sentence generator.
 */

const PUNISHMENTS = [
  {
    id: 'chocolate-tax',
    icon: '🍫',
    name: 'Chocolate tax',
    sub: 'Immediate emergency chocolate delivery whenever Shivani asks.'
  },
  {
    id: 'ice-cream-tax',
    icon: '🍦',
    name: 'Ice cream tax',
    sub: 'Late-night or sunny-day ice cream treaty, zero excuses.'
  },
  {
    id: 'momo-tax',
    icon: '🥟',
    name: 'Momo tax',
    sub: 'Extra plate of momos + spicy chutney owed on demand.'
  },
  {
    id: 'paani-puri-tax',
    icon: '🥣',
    name: 'Paani puri tax',
    sub: 'Unlimited rounds of paani puri funded by Bhaiya.'
  },
  {
    id: 'royal-treatment',
    icon: '👑',
    name: 'Royal treatment',
    sub: 'Remote control, front seat, and zero unsolicited lectures for 1 week.'
  },
  {
    id: 'roasting-rights',
    icon: '🔥',
    name: 'Unlimited roasting rights',
    sub: 'Shivani gets permanent legal immunity to tease Bhaiya 24/7.'
  }
];

export class PunishmentController {
  constructor({ effects, navigator }) {
    this.effects = effects;
    this.navigator = navigator;
    this.selected = new Set();
    this.confirmed = false;

    this.grid = document.getElementById('punishments-grid');
    this.countEl = document.getElementById('selected-count');
    this.chipsEl = document.getElementById('selected-chips');
    this.confirmBtn = document.getElementById('confirm-sentence-btn');
    this.decreeBox = document.getElementById('sentence-decree');
    this.decreeText = document.getElementById('decree-text');
    this.nextBtn = document.getElementById('punishment-next-btn');

    this.render();
    this.bindEvents();
  }

  bindEvents() {
    if (this.confirmBtn) {
      this.confirmBtn.addEventListener('click', () => this.confirmSentence());
    }

    if (this.nextBtn) {
      this.nextBtn.addEventListener('click', () => {
        this.effects.playTone('gavel');
        this.navigator.unlockScreen(6);
        this.navigator.goTo(6);
      });
    }
  }

  render() {
    if (!this.grid) return;

    this.grid.innerHTML = PUNISHMENTS.map((item) => `
      <button type="button" class="punishment-card" data-punishment-id="${item.id}" aria-pressed="false">
        <span class="punishment-icon" aria-hidden="true">${item.icon}</span>
        <span class="punishment-info">
          <span class="punishment-name">${item.name}</span>
          <span class="punishment-sub">${item.sub}</span>
        </span>
        <span class="punishment-check" aria-hidden="true"></span>
      </button>
    `).join('');

    this.grid.querySelectorAll('.punishment-card').forEach((card) => {
      card.addEventListener('click', () => this.togglePunishment(card));
    });

    this.updateSummary();
  }

  togglePunishment(card) {
    const id = card.dataset.punishmentId;
    const check = card.querySelector('.punishment-check');

    if (this.selected.has(id)) {
      this.selected.delete(id);
      card.classList.remove('is-selected');
      card.setAttribute('aria-pressed', 'false');
      if (check) check.textContent = '';
    } else {
      this.selected.add(id);
      card.classList.add('is-selected');
      card.setAttribute('aria-pressed', 'true');
      if (check) check.textContent = '✓';
    }

    this.effects.playTone('tap');
    this.confirmed = false;
    if (this.decreeBox) this.decreeBox.hidden = true;
    if (this.nextBtn) this.nextBtn.disabled = true;

    this.updateSummary();
  }

  updateSummary() {
    if (this.countEl) {
      this.countEl.textContent = String(this.selected.size);
    }

    if (this.chipsEl) {
      if (this.selected.size === 0) {
        this.chipsEl.innerHTML = '<span class="muted-hint">Tap at least one punishment above, Your Honour.</span>';
      } else {
        const picked = PUNISHMENTS.filter((p) => this.selected.has(p.id));
        this.chipsEl.innerHTML = picked
          .map((p) => `<span class="chip">${p.icon} ${p.name}</span>`)
          .join('');
      }
    }

    if (this.confirmBtn) {
      this.confirmBtn.disabled = this.selected.size === 0;
    }
  }

  confirmSentence() {
    if (this.selected.size === 0) return;

    const pickedNames = PUNISHMENTS
      .filter((p) => this.selected.has(p.id))
      .map((p) => p.name);

    const listStr = pickedNames.join(', ');
    const closingLine =
      pickedNames.length >= 4
        ? "Bhaiya's wallet has officially filed for bankruptcy, yet he still thinks Shivani is five years old."
        : 'All appeals denied. Being 2–3 years older gives zero immunity in this courtroom.';

    if (this.decreeText) {
      this.decreeText.textContent =
        `By decree of Little Princess Shivani, Bhaiya is hereby sentenced to: ${listStr}. ${closingLine}`;
    }

    if (this.decreeBox) {
      this.decreeBox.hidden = false;
    }

    this.confirmed = true;
    if (this.nextBtn) this.nextBtn.disabled = false;

    this.effects.setSurvival(5);
    this.effects.unlockAchievement('pro-annoyance');
    this.effects.playTone('gavel');
    this.effects.nextMeme("Sentence locked in! Bhaiya's snack budget is doomed.");
  }

  reset() {
    this.selected.clear();
    this.confirmed = false;
    if (this.decreeBox) this.decreeBox.hidden = true;
    if (this.nextBtn) this.nextBtn.disabled = true;
    this.render();
  }
}
