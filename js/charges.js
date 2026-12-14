/**
 * charges.js
 * Screen 2: Interactive criminal charges against Bhaiya with tap-to-reveal evidence.
 */

const CHARGES_DATA = [
  {
    id: 'drama-queen',
    icon: '🎭',
    title: 'Professional Drama Queen',
    severity: 'MAXIMUM DRAMA',
    summary: 'Creates Oscar-winning emotional scenes over minor sibling disagreements.',
    evidence: 'Exhibit A: Bhaiya sighed like a tragic movie hero for zero reason when Shivani disagreed with him.',
    meme: "Meme Log: Bhaiya's drama levels just crashed the courtroom Wi-Fi."
  },
  {
    id: 'overprotective',
    icon: '🦸‍♂️',
    title: 'Overprotective Brother Syndrome',
    severity: '200 YRS EXTRA',
    summary: 'Acts like the main character ready to sacrifice everything, despite being only 2–3 years older.',
    evidence: 'Exhibit B: Only 2–3 years older, yet acting like her personal security department and retired guardian.',
    meme: 'Meme Log: Age difference: 2–3 years. Overprotectiveness: 200 years.'
  },
  {
    id: 'little-child',
    icon: '🧸',
    title: 'Treating a Growing-Up Sister Like a Little Child',
    severity: 'DELUSION LEVEL 99',
    summary: 'Refuses to accept that Shivani is growing up and keeps picturing her at age five.',
    evidence: 'Exhibit C: Your Honour, the accused has been treating an almost-grown-up girl like a little child.',
    meme: 'Meme Log: The accused believes Shivani is still five years old.'
  },
  {
    id: 'maturity-update',
    icon: '⏳',
    title: 'Missing Maturity Update',
    severity: 'STILL BUFFERING',
    summary: 'Acts like a child himself while lecturing Shivani about responsibility.',
    evidence: "Exhibit D: Bhaiya's age is increasing slowly, but his maturity is still buffering at 14%.",
    meme: 'Meme Log: Error 404 — Elder Brother Maturity Patch Not Installed.'
  },
  {
    id: 'peace-disturber',
    icon: '📢',
    title: "Disturbing Little Princess's Peace",
    severity: 'ROYAL OFFENCE',
    summary: 'Starts random debates and annoys Shivani purely for sibling entertainment.',
    evidence: 'Exhibit E: Violated Royal Decree #1 by interrupting Little Princess vibes with unsolicited commentary.',
    meme: 'Meme Log: Respect your judge, peasant.'
  },
  {
    id: 'innocent-act',
    icon: '😇',
    title: 'Acting Innocent After Causing Chaos',
    severity: 'GUILTY AF',
    summary: 'Provokes a funny sibling argument and immediately asks, "Wait, what did I even do?"',
    evidence: 'Exhibit F: Suspected of smiling suspiciously right after annoying Shivani on purpose.',
    meme: 'Meme Log: Caught in 4K pretending to be innocent.'
  }
];

const MIN_REQUIRED = 3;

export class ChargesController {
  constructor({ effects, navigator }) {
    this.effects = effects;
    this.navigator = navigator;
    this.inspected = new Set();

    this.grid = document.getElementById('charges-grid');
    this.progressChip = document.getElementById('charges-progress');
    this.nextBtn = document.getElementById('charges-next-btn');

    this.render();
    this.bindEvents();
  }

  bindEvents() {
    if (this.nextBtn) {
      this.nextBtn.addEventListener('click', () => {
        this.effects.playTone('gavel');
        this.navigator.unlockScreen(3);
        this.navigator.goTo(3);
      });
    }
  }

  render() {
    if (!this.grid) return;

    this.grid.innerHTML = CHARGES_DATA.map((charge) => `
      <button type="button" class="charge-card" data-charge-id="${charge.id}" aria-expanded="false">
        <div class="charge-top">
          <div class="charge-title-wrap">
            <span class="charge-icon" aria-hidden="true">${charge.icon}</span>
            <h3 class="charge-title">${charge.title}</h3>
          </div>
          <span class="severity-badge">${charge.severity}</span>
        </div>
        <p class="charge-summary">${charge.summary}</p>
        <span class="charge-tap-hint">Tap to reveal classified evidence ▾</span>
        <div class="charge-evidence" hidden>
          <p class="evidence-quote">${charge.evidence}</p>
          <span class="evidence-meme">${charge.meme}</span>
        </div>
      </button>
    `).join('');

    this.grid.querySelectorAll('.charge-card').forEach((card) => {
      card.addEventListener('click', () => this.toggleCard(card));
    });

    this.updateProgress();
  }

  toggleCard(card) {
    const id = card.dataset.chargeId;
    const evidence = card.querySelector('.charge-evidence');
    const hint = card.querySelector('.charge-tap-hint');
    const isExpanded = card.getAttribute('aria-expanded') === 'true';
    const nextExpanded = !isExpanded;

    card.setAttribute('aria-expanded', String(nextExpanded));
    if (evidence) {
      evidence.hidden = !nextExpanded;
      evidence.classList.toggle('is-revealing', nextExpanded);
    }
    if (hint) {
      hint.textContent = nextExpanded ? 'Evidence logged ✓ (tap to collapse)' : 'Tap to reveal classified evidence ▾';
    }

    this.effects.playTone('pop');

    if (!this.inspected.has(id)) {
      this.inspected.add(id);
      card.classList.add('is-inspected');
      this.effects.adjustSurvival(-6);
      this.effects.nextMeme();

      if (id === 'drama-queen' || this.inspected.size >= 2) {
        this.effects.unlockAchievement('drama-queen');
      }
      if (id === 'overprotective' || this.inspected.size >= 3) {
        this.effects.unlockAchievement('overprotective-exposed');
      }

      this.updateProgress();
    }
  }

  updateProgress() {
    const count = this.inspected.size;
    if (this.progressChip) {
      this.progressChip.textContent =
        count >= MIN_REQUIRED
          ? `${count} / ${CHARGES_DATA.length} Inspected — Ready!`
          : `${count} / ${CHARGES_DATA.length} Inspected (min ${MIN_REQUIRED})`;
    }
    if (this.nextBtn) {
      this.nextBtn.disabled = count < MIN_REQUIRED;
    }
  }

  reset() {
    this.inspected.clear();
    this.render();
  }
}
