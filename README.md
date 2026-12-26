<div align="center">
  <img src="forkcast-banner.svg" alt="Forkcast — Make the call. Learn from it." width="100%" />

  <h1>Forkcast</h1>
  <p><strong>Make the call. Learn from it.</strong></p>
  <p>A calm, private journal for thinking through choices and learning from what happens next.</p>

  <p>
    <a href="https://forkcast-br6.pages.dev/"><img src="https://img.shields.io/badge/OPEN-LIVE%20APP-3E4938?style=for-the-badge" alt="Open the live app" /></a>
    <img src="https://img.shields.io/badge/NO-ACCOUNT%20REQUIRED-718267?style=for-the-badge" alt="No account required" />
    <img src="https://img.shields.io/badge/PRIVATE-BY%20DEFAULT-9B8069?style=for-the-badge" alt="Private by default" />
  </p>
</div>

---

## A little more clarity, a little less second-guessing

Big or small, decisions can feel harder when the reasons behind them disappear. Forkcast gives you one thoughtful place to write down the question, compare your options, choose a direction, and come back to see what you learned.

> **Not a scorecard. Not a prediction. A record of your reasoning.**

## Take a decision from question to learning

| 01 · Frame it | 02 · Choose | 03 · Revisit |
| --- | --- | --- |
| Capture the context, options, stakes, and how confident you feel. | Record the option you chose and the reasoning that mattered. | Check in on the outcome and save a lesson for your future self. |

### Made for real-life decisions

- **A softer way to compare:** list alternatives without forcing a numeric “best choice.”
- **Confidence with context:** note how certain you feel before the outcome is known.
- **Reversibility matters:** flag whether a choice is easy or hard to change.
- **A review date you set:** leave a reminder for your future self to revisit the decision.
- **Lessons that stay useful:** capture what happened and what you want to remember.
- **Your journal travels with you:** export a JSON backup and import it later.
- **Your preferred look:** switch between light and dark themes; your choice stays in this browser.

## A quick look inside

The overview surfaces open decisions and check-ins that are due. The journal keeps your entries together, while **What I’m learning** collects the lessons you chose to save.

<div align="center">
  <a href="https://forkcast-br6.pages.dev/"><strong>Try Forkcast in your browser →</strong></a>
</div>

## Your journal stays yours

- Entries are stored in **this browser’s `localStorage`**. There is no account, backend, analytics, or AI service.
- Each visitor has a separate journal on their own browser and device; Forkcast does **not** sync entries between people or devices.
- Use **Export my journal** to save a backup and **Import a backup** to restore it.
- Browser storage is not encrypted. Avoid saving secrets or sensitive personal information, and use a device you trust.
- The starter decisions are synthetic examples. Delete them whenever you like.

## Run it locally

Forkcast is a static site: no build step, dependencies, API keys, or installation required.

```powershell
python -m http.server 4174
```

Open [http://localhost:4174](http://localhost:4174) in your browser. You can also open `index.html` directly.

## How it fits together

```mermaid
flowchart LR
    Visitor[Visitor's browser] --> UI[Responsive HTML and CSS]
    UI --> App[Decision and reflection workflow]
    App --> Local[(That browser's localStorage)]
    App --> Export[User-triggered JSON backup]
```

The deployed site serves the same static files from Cloudflare Pages. No visitor journal data is sent to the hosting service by the app.

## Project files

```text
forkcast/
├── forkcast-banner.svg
├── app.js
├── index.html
├── styles.css
├── .gitignore
└── README.md
```

## Built by

**Gauri Gandhi**

Forkcast is an independent, local-first project about making intentional choices and learning without judging yourself for the outcome.
