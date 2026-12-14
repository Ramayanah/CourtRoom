# THE SISTER COURT — SHIVANI vs. BHAIYA ⚖️👑

A mobile-first, interactive mini-website built with pure **HTML5**, **CSS3**, and **Vanilla JavaScript (ES6+)** for Little Princess Shivani.

## Features

- **6 Interactive Courtroom Screens (SPA):**
  1. **Court Summons:** Official docket, case details, and welcome animation.
  2. **Charges Against Bhaiya:** 6 tap-to-reveal charge cards with fake severity badges and sibling evidence.
  3. **Bhaiya's Defence:** 3 desperate excuses, savage judge rulings, and a failed-defence counter.
  4. **Sister Mood Scanner:** Animated `0% -> 100%` Little Princess diagnostics with recheck option.
  5. **Punishment Selection:** Multi-select snack & royalty taxes with custom sentence generation.
  6. **Secret Surprise:** Locked gift box, confetti burst, heartfelt apology letter, and final verdict (`PROBATION GRANTED! 🎉` or `CASE REOPENED. BHAIYA IS COOKED. 💀`).
- **Extra Features:** Random meme ticker, Bhaiya survival meter, 6 unlockable achievements, optional Web Audio sound toggle (no autoplay), browser Back/Forward history sync, and a hidden `"DO NOT PRESS"` secret button.

## Project Structure

```text
sister-court/
├── index.html
├── css/
│   ├── style.css
│   ├── animations.css
│   └── responsive.css
├── js/
│   ├── main.js
│   ├── navigation.js
│   ├── charges.js
│   ├── defence.js
│   ├── scanner.js
│   ├── punishment.js
│   ├── surprises.js
│   └── achievements.js
├── assets/
│   ├── images/
│   │   ├── court-seal.svg
│   │   └── favicon.svg
│   ├── sounds/
│   └── fonts/
└── README.md
```

## Local Preview & GitHub Pages Deployment

Because the app uses ES6 modules (`<script type="module">`), serve it over HTTP locally rather than opening via `file://`:

```bash
python -m http.server 8080
```

Then open `http://localhost:8080`.

### Deploy to GitHub Pages

1. Push the contents of `sister-court/` to a GitHub repository.
2. Go to **Settings → Pages**.
3. Under **Build and deployment**, select **Deploy from a branch**, choose `main` and `/ (root)`.
4. Save and share the generated URL with Shivani.
