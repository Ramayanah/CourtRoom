/**
 * main.js
 * Application entry point for THE SISTER COURT — SHIVANI vs. BHAIYA.
 */

import { CourtEffects } from './achievements.js';
import { CourtNavigator } from './navigation.js';
import { ChargesController } from './charges.js';
import { DefenceController } from './defence.js';
import { ScannerController } from './scanner.js';
import { PunishmentController } from './punishment.js';
import { SurpriseController } from './surprises.js';

function initSisterCourt() {
  const effects = new CourtEffects();

  let scannerCtrl = null;

  const navigator = new CourtNavigator({
    effects,
    onEnterScreen: (screenNum) => {
      if (screenNum === 4 && scannerCtrl) {
        scannerCtrl.onEnter();
      }
    }
  });

  const chargesCtrl = new ChargesController({ effects, navigator });
  const defenceCtrl = new DefenceController({ effects, navigator });
  scannerCtrl = new ScannerController({ effects, navigator });
  const punishmentCtrl = new PunishmentController({ effects, navigator });

  const resetAll = () => {
    effects.playTone('tap');
    chargesCtrl.reset();
    defenceCtrl.reset();
    scannerCtrl.reset();
    punishmentCtrl.reset();
    surpriseCtrl.reset();
    effects.reset();
    navigator.reset();
    effects.showToast('⚖️', 'NEW SESSION', 'Courtroom reset. Case Shivani vs. Bhaiya restarted!');
  };

  const surpriseCtrl = new SurpriseController({
    effects,
    onReplay: resetAll
  });

  // Screen 1 -> Screen 2 button
  const enterCourtBtn = document.getElementById('enter-court-btn');
  if (enterCourtBtn) {
    enterCourtBtn.addEventListener('click', () => {
      effects.playTone('gavel');
      effects.unlockAchievement('royal-judge');
      navigator.unlockScreen(2);
      navigator.goTo(2);
    });
  }

  // HUD Controls
  const soundBtn = document.getElementById('sound-toggle-btn');
  if (soundBtn) {
    soundBtn.addEventListener('click', () => effects.toggleSound());
  }

  const memeRefreshBtn = document.getElementById('meme-refresh-btn');
  if (memeRefreshBtn) {
    memeRefreshBtn.addEventListener('click', () => {
      effects.playTone('tap');
      effects.nextMeme();
    });
  }

  const achievementsBtn = document.getElementById('achievements-btn');
  const closeAchievementsBtn = document.getElementById('close-achievements-btn');
  const achievementsModal = document.getElementById('achievements-modal');

  if (achievementsBtn) {
    achievementsBtn.addEventListener('click', () => effects.openAchievementsModal());
  }
  if (closeAchievementsBtn) {
    closeAchievementsBtn.addEventListener('click', () => effects.closeAchievementsModal());
  }
  if (achievementsModal) {
    achievementsModal.addEventListener('click', (event) => {
      if (event.target === achievementsModal) {
        effects.closeAchievementsModal();
      }
    });
  }

  const restartBtn = document.getElementById('restart-btn');
  if (restartBtn) {
    restartBtn.addEventListener('click', resetAll);
  }

  // Secret Button
  const secretBtn = document.getElementById('secret-btn');
  if (secretBtn) {
    secretBtn.addEventListener('click', () => {
      effects.playTone('reject');
      effects.showToast(
        '🚨',
        'SECRET DISCOVERED',
        "Congratulations! You found something useless. Just like Bhaiya's excuses.",
        4500
      );
    });
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initSisterCourt);
} else {
  initSisterCourt();
}
