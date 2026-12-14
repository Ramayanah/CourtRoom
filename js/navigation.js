/**
 * navigation.js
 * Manages SPA screen switching, mandatory step gating, progress indicators,
 * and browser history (Back / Forward) synchronization without reloads.
 */

const SCREEN_NAMES = {
  1: 'SUMMONS',
  2: 'CHARGES',
  3: 'DEFENCE',
  4: 'SCANNER',
  5: 'PUNISHMENT',
  6: 'SURPRISE'
};

export class CourtNavigator {
  constructor({ effects, onEnterScreen }) {
    this.effects = effects;
    this.onEnterScreen = onEnterScreen;
    this.currentScreen = 1;
    this.highestUnlocked = 1;

    this.screens = Array.from(document.querySelectorAll('.screen'));
    this.dots = Array.from(document.querySelectorAll('.step-dot'));
    this.stepLabel = document.getElementById('step-label');
    this.stepName = document.getElementById('step-name');

    this.bindEvents();
    this.syncInitialHistory();
  }

  bindEvents() {
    this.dots.forEach((dot) => {
      dot.addEventListener('click', () => {
        const target = Number(dot.dataset.step);
        this.goTo(target);
      });
    });

    document.querySelectorAll('[data-nav="prev"]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (this.currentScreen > 1) {
          this.effects.playTone('tap');
          this.goTo(this.currentScreen - 1);
        }
      });
    });

    window.addEventListener('popstate', (event) => {
      const requested = event.state?.screen || this.parseHashScreen();
      if (requested > this.highestUnlocked) {
        this.effects.showToast('⚖️', 'ORDER IN COURT', 'Complete the current courtroom step first!');
        this.goTo(this.highestUnlocked, { pushHistory: false, replaceHistory: true });
        return;
      }
      this.goTo(requested, { pushHistory: false });
    });
  }

  parseHashScreen() {
    const match = window.location.hash.match(/^#screen-(\d)$/);
    const num = match ? Number(match[1]) : 1;
    return num >= 1 && num <= 6 ? num : 1;
  }

  syncInitialHistory() {
    const requested = this.parseHashScreen();
    const startScreen = requested <= this.highestUnlocked ? requested : 1;
    try {
      window.history.replaceState({ screen: startScreen }, '', `#screen-${startScreen}`);
    } catch {
      // Ignore history errors in restricted environments
    }
    this.renderScreen(startScreen);
  }

  unlockScreen(screenNumber) {
    if (screenNumber > this.highestUnlocked && screenNumber <= 6) {
      this.highestUnlocked = screenNumber;
      this.updateIndicators();
    }
  }

  goTo(targetScreen, { pushHistory = true, replaceHistory = false } = {}) {
    const num = Number(targetScreen);
    if (num < 1 || num > 6) return;
    if (num === this.currentScreen && !replaceHistory) return;

    if (num > this.highestUnlocked) {
      this.effects.showToast('🚫', 'ACCESS DENIED', 'Your Honour, finish this step before advancing!');
      return;
    }

    this.currentScreen = num;

    try {
      const url = `#screen-${num}`;
      if (replaceHistory) {
        window.history.replaceState({ screen: num }, '', url);
      } else if (pushHistory) {
        window.history.pushState({ screen: num }, '', url);
      }
    } catch {
      // Safe fallback
    }

    this.renderScreen(num);
    this.effects.nextMeme();
    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (typeof this.onEnterScreen === 'function') {
      this.onEnterScreen(num);
    }
  }

  renderScreen(num) {
    this.screens.forEach((section) => {
      const isMatch = Number(section.dataset.screen) === num;
      section.hidden = !isMatch;
      section.classList.toggle('is-active', isMatch);
    });

    this.updateIndicators();
  }

  updateIndicators() {
    if (this.stepLabel) {
      this.stepLabel.textContent = `STEP ${this.currentScreen} / 6`;
    }
    if (this.stepName) {
      this.stepName.textContent = SCREEN_NAMES[this.currentScreen] || 'COURT';
    }

    this.dots.forEach((dot) => {
      const step = Number(dot.dataset.step);
      const isUnlocked = step <= this.highestUnlocked;
      dot.disabled = !isUnlocked;
      dot.classList.toggle('is-unlocked', isUnlocked);
      dot.classList.toggle('is-active', step === this.currentScreen);
      dot.setAttribute('aria-current', step === this.currentScreen ? 'step' : 'false');
    });
  }

  reset() {
    this.highestUnlocked = 1;
    this.currentScreen = 1;
    try {
      window.history.replaceState({ screen: 1 }, '', '#screen-1');
    } catch {
      // Safe fallback
    }
    this.renderScreen(1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}
