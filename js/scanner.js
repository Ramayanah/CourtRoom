/**
 * scanner.js
 * Screen 4: Fictional "Little Princess Diagnostics" progress bar and meme stats.
 */

const DIAGNOSTIC_POOLS = [
  { label: 'Patience', values: ['Not Found.', '0.00% Remaining.', 'Left the chat.'], danger: true },
  { label: 'Brother Tolerance', values: ['Critical Failure.', 'Needs Snack Bribe.', 'Dangerously Low.'], danger: true },
  { label: 'Drama Detection', values: ['Maximum.', 'Off the Charts.', 'Oscar-Worthy.'], danger: true },
  { label: 'Royal Authority', values: ['Unlimited.', 'Supreme Level.', '100% Uncontested.'], danger: false },
  { label: "Bhaiya's Survival Probability", values: ['0.01%.', '0.02% (with chocolate).', 'Pending Miracle.'], danger: true },
  { label: 'Overprotective Brother Detection', values: ['999%.', '200 Years Excess.', 'Red Alert!'], danger: true }
];

const WARNING_POOL = [
  '⚠️ WARNING: Bhaiya is only 2–3 years older, yet his protective dad-energy is overflowing.',
  '⚠️ ALERT: Little Princess detected Bhaiya acting childish during cross-examination.',
  '⚠️ NOTICE: Immediate chocolate or momo compensation recommended for brother survival.'
];

export class ScannerController {
  constructor({ effects, navigator }) {
    this.effects = effects;
    this.navigator = navigator;
    this.hasCompleted = false;
    this.isScanning = false;
    this.timerId = null;

    this.visual = document.getElementById('scanner-visual');
    this.emoji = document.getElementById('scanner-emoji');
    this.statusText = document.getElementById('scanner-status-text');
    this.pctEl = document.getElementById('scanner-pct');
    this.barFill = document.getElementById('scanner-bar-fill');
    this.resultsEl = document.getElementById('scanner-results');
    this.warningEl = document.getElementById('scanner-warning');
    this.recheckBtn = document.getElementById('recheck-btn');
    this.nextBtn = document.getElementById('scanner-next-btn');

    this.bindEvents();
  }

  bindEvents() {
    if (this.recheckBtn) {
      this.recheckBtn.addEventListener('click', () => {
        this.effects.playTone('pop');
        this.startScan();
      });
    }

    if (this.nextBtn) {
      this.nextBtn.addEventListener('click', () => {
        this.effects.playTone('gavel');
        this.navigator.unlockScreen(5);
        this.navigator.goTo(5);
      });
    }
  }

  onEnter() {
    if (!this.hasCompleted && !this.isScanning) {
      this.startScan();
    }
  }

  startScan() {
    this.stopScan();
    this.isScanning = true;
    let progress = 0;

    if (this.visual) this.visual.classList.add('is-scanning');
    if (this.emoji) this.emoji.textContent = '📡';
    if (this.recheckBtn) this.recheckBtn.disabled = true;
    if (this.nextBtn) this.nextBtn.disabled = true;
    if (this.warningEl) this.warningEl.hidden = true;
    if (this.resultsEl) {
      this.resultsEl.innerHTML = '<div class="scan-stat"><span class="scan-stat-label">Scanning sibling vibes...</span><span class="scan-stat-value">WAIT</span></div>';
    }

    const statusPhases = [
      { at: 0, text: 'CALIBRATING ROYAL SENSORS...' },
      { at: 30, text: 'MEASURING BHAIYA DRAMA LEVELS...' },
      { at: 65, text: 'CALCULATING BROTHER SURVIVAL ODDS...' },
      { at: 90, text: 'FINALIZING LITTLE PRINCESS REPORT...' }
    ];

    this.timerId = window.setInterval(() => {
      progress = Math.min(100, progress + 4);
      if (this.pctEl) this.pctEl.textContent = `${progress}%`;
      if (this.barFill) this.barFill.style.width = `${progress}%`;

      const phase = [...statusPhases].reverse().find((p) => progress >= p.at);
      if (phase && this.statusText) {
        this.statusText.textContent = phase.text;
      }

      if (progress >= 100) {
        this.finishScan();
      }
    }, 55);
  }

  finishScan() {
    this.stopScan();
    this.hasCompleted = true;

    if (this.visual) this.visual.classList.remove('is-scanning');
    if (this.emoji) this.emoji.textContent = '👑';
    if (this.statusText) this.statusText.textContent = 'DIAGNOSTICS COMPLETE';
    if (this.recheckBtn) this.recheckBtn.disabled = false;
    if (this.nextBtn) this.nextBtn.disabled = false;

    const pickedStats = DIAGNOSTIC_POOLS.map((item) => {
      const value = item.values[Math.floor(Math.random() * item.values.length)];
      return { label: item.label, value, danger: item.danger };
    });

    if (this.resultsEl) {
      this.resultsEl.innerHTML = pickedStats.map((stat) => `
        <div class="scan-stat">
          <span class="scan-stat-label">${stat.label}:</span>
          <span class="scan-stat-value ${stat.danger ? 'is-danger' : ''}">${stat.value}</span>
        </div>
      `).join('');
    }

    if (this.warningEl) {
      const warning = WARNING_POOL[Math.floor(Math.random() * WARNING_POOL.length)];
      this.warningEl.textContent = warning;
      this.warningEl.hidden = false;
    }

    this.effects.setSurvival(12);
    this.effects.unlockAchievement('survived-anger');
    this.effects.playTone('pop');
    this.effects.nextMeme();
  }

  stopScan() {
    this.isScanning = false;
    if (this.timerId !== null) {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
  }

  reset() {
    this.stopScan();
    this.hasCompleted = false;
    if (this.pctEl) this.pctEl.textContent = '0%';
    if (this.barFill) this.barFill.style.width = '0%';
    if (this.statusText) this.statusText.textContent = 'CALIBRATING ROYAL SENSORS...';
    if (this.resultsEl) this.resultsEl.innerHTML = '';
    if (this.warningEl) this.warningEl.hidden = true;
    if (this.recheckBtn) this.recheckBtn.disabled = true;
    if (this.nextBtn) this.nextBtn.disabled = true;
  }
}
