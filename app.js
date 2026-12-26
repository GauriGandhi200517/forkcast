const STORAGE_KEY = "forkcast-decisions-v1";
const sampleDecisions = [
  {
    id: "sample-1",
    title: "Which project deserves my next weekend?",
    context: "I want to make something useful without splitting my attention across too many ideas.",
    options: ["Finish one small feature in an existing project", "Start a completely new prototype", "Take a weekend off and collect ideas"],
    stakes: "easy",
    confidence: 6,
    reviewDate: addDays(3),
    status: "thinking",
    createdAt: new Date().toISOString(),
    sample: true
  },
  {
    id: "sample-2",
    title: "Should I ask for feedback before polishing?",
    context: "The core flow works, but the visual details are still rough. Early feedback may reveal what matters most.",
    options: ["Share a rough version with one trusted reviewer", "Polish the main flow before sharing"],
    stakes: "easy",
    confidence: 7,
    reviewDate: addDays(1),
    status: "thinking",
    createdAt: new Date().toISOString(),
    sample: true
  },
  {
    id: "sample-3",
    title: "Try a weekly planning ritual",
    context: "I wanted a lighter way to begin the week and chose a 15-minute Sunday review.",
    options: ["Plan the whole week in detail", "Pick three outcomes and leave room to adapt"],
    stakes: "easy",
    confidence: 8,
    reviewDate: addDays(-2),
    status: "decided",
    choice: "Pick three outcomes and leave room to adapt",
    rationale: "A small plan feels easier to keep and leaves space for surprises.",
    decidedAt: addDays(-7),
    createdAt: addDays(-7),
    sample: true
  },
  {
    id: "sample-4",
    title: "Keep notes in one place",
    context: "I tested a single notes home for a week instead of saving snippets across several apps.",
    options: ["Use one searchable notes space", "Keep separate notes for each project"],
    stakes: "some",
    confidence: 5,
    reviewDate: addDays(-4),
    status: "reviewed",
    choice: "Use one searchable notes space",
    rationale: "Searching across fewer places felt simpler.",
    decidedAt: addDays(-12),
    outcome: "as-expected",
    lesson: "A simple default helps when I can still search and move notes later.",
    reviewedAt: addDays(-4),
    createdAt: addDays(-12),
    sample: true
  }
];

function addDays(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
}

function loadDecisions() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) return sampleDecisions.map(item => ({ ...item }));
  try {
    const data = JSON.parse(saved);
    if (!Array.isArray(data) || !data.every(isValidDecision)) throw new Error("Saved decision data has an unexpected format.");
    return data;
  } catch (error) {
    console.error("Could not load Forkcast journal:", error);
    return sampleDecisions.map(item => ({ ...item }));
  }
}

function isValidDecision(item) {
  return item && typeof item.id === "string" && typeof item.title === "string" &&
    item.title.trim().length > 0 && Array.isArray(item.options) && item.options.length >= 2 &&
    item.options.every(option => typeof option === "string" && option.trim().length > 0) &&
    Number.isInteger(item.confidence) && item.confidence >= 1 && item.confidence <= 10 &&
    ["thinking", "decided", "reviewed"].includes(item.status);
}

let decisions = loadDecisions();
let activeFilter = "all";
let selectedOption = "";

const $ = selector => document.querySelector(selector);
const escapeHTML = value => String(value ?? "").replace(/[&<>"']/g, char => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
})[char]);
const dateLabel = value => value ? new Date(`${value}T12:00:00`).toLocaleDateString(undefined, { month: "short", day: "numeric" }) : "No review date";

function saveDecisions() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(decisions));
}

function reviewIsDue(decision) {
  return decision.status === "decided" && decision.reviewDate && decision.reviewDate <= addDays(0);
}

function render() {
  const thinking = decisions.filter(item => item.status === "thinking");
  const due = decisions.filter(reviewIsDue);
  const reviewed = decisions.filter(item => item.status === "reviewed");

  $("#openCount").textContent = thinking.length;
  $("#reviewCount").textContent = due.length;
  $("#reviewedCount").textContent = reviewed.length;
  $("#navDecisionCount").textContent = decisions.length;
  $("#allFilterCount").textContent = decisions.length;

  $("#openDecisionList").innerHTML = thinking.length
    ? thinking.slice(0, 4).map(renderOpenDecision).join("")
    : '<div class="empty-state"><strong>Nothing on your mind?</strong>Add a decision whenever one comes up.</div>';

  $("#reviewDecisionList").innerHTML = due.length
    ? due.slice(0, 1).map(renderReviewDecision).join("")
    : '<div class="empty-state"><strong>No review due just yet.</strong>Set a check-in date when you record a choice.</div>';

  const visible = activeFilter === "all" ? decisions : decisions.filter(item => item.status === activeFilter);
  $("#libraryList").innerHTML = visible.length
    ? visible.slice().sort((a, b) => b.createdAt.localeCompare(a.createdAt)).map(renderLibraryCard).join("")
    : '<div class="empty-state"><strong>No decisions here yet.</strong>Try another filter or start a new journal entry.</div>';

  renderInsights(reviewed);
}

function renderOpenDecision(item) {
  return `<button class="decision-item" data-open-decision="${escapeHTML(item.id)}">
    <span class="decision-mark">◷</span>
    <span class="decision-item-copy"><strong>${escapeHTML(item.title)}</strong><small>${item.options.length} options · Check back ${dateLabel(item.reviewDate)}</small></span>
    <span class="decision-arrow">›</span>
  </button>`;
}

function renderReviewDecision(item) {
  return `<div class="review-callout">
    <span class="review-tag">READY FOR A CHECK-IN</span>
    <h3>${escapeHTML(item.title)}</h3>
    <p>You chose “${escapeHTML(item.choice)}.” What happened when you tried it?</p>
    <button class="review-action" data-open-decision="${escapeHTML(item.id)}">Reflect on the outcome →</button>
  </div>`;
}

function renderLibraryCard(item) {
  const statusLabel = { thinking: "Thinking", decided: "Decided", reviewed: "Reviewed" }[item.status];
  return `<article class="library-card">
    <div class="library-card-main"><h3>${escapeHTML(item.title)}</h3><p>${item.options.length} options · Added ${dateLabel(item.createdAt.slice(0, 10))}${item.status === "decided" ? ` · Review ${dateLabel(item.reviewDate)}` : ""}</p></div>
    <span class="status-tag ${item.status}">${statusLabel}</span>
    <span class="confidence-mini">${item.confidence}/10 confidence</span>
    <button class="library-open" data-open-decision="${escapeHTML(item.id)}" aria-label="Open ${escapeHTML(item.title)}">›</button>
  </article>`;
}

function renderInsights(reviewed) {
  $("#insightReviewed").textContent = reviewed.length;
  $("#reviewMeter").style.width = `${Math.min(reviewed.length * 18, 100)}%`;
  $("#insightHeadline").textContent = reviewed.length ? "You’re building your own evidence." : "Experience is building.";
  $("#insightIntro").textContent = reviewed.length
    ? `You’ve revisited ${reviewed.length} ${reviewed.length === 1 ? "decision" : "decisions"}. Those reflections can make the next choice more informed.`
    : "Each review gives your future self a little more context. Start by capturing a decision you’re weighing.";
  const lessons = reviewed.filter(item => item.lesson).slice(-3).reverse();
  $("#learningNotes").innerHTML = lessons.length
    ? lessons.map(item => `<div class="learning-note"><span>✳</span><span>${escapeHTML(item.lesson)}</span></div>`).join("")
    : '<div class="learning-note"><span>✳</span><span>Your lessons will show up here after you review a decision.</span></div>';
}

function openDecision(id) {
  const item = decisions.find(decision => decision.id === id);
  if (!item) return;
  selectedOption = item.choice || "";
  const isThinking = item.status === "thinking";
  const outcomeLabels = { better: "Better than expected", "as-expected": "About as expected", worse: "Harder than expected" };
  $("#detailContent").innerHTML = `
    <div class="dialog-top"><div><p class="eyebrow">${isThinking ? "A DECISION IN PROGRESS" : item.status === "reviewed" ? "A DECISION REVISITED" : "YOU MADE THE CALL"}</p><h2>${escapeHTML(item.title)}</h2></div><button class="close-button" type="button" data-close="detailDialog" aria-label="Close">×</button></div>
    ${item.context ? `<p class="detail-context">${escapeHTML(item.context)}</p>` : ""}
    <div class="detail-meta"><span class="meta-chip">${item.options.length} options</span><span class="meta-chip">Confidence ${item.confidence}/10</span><span class="meta-chip">${item.stakes === "hard" ? "Hard to reverse" : item.stakes === "some" ? "Somewhat reversible" : "Easy to change"}</span></div>
    ${isThinking ? `<p class="detail-section-title">WHICH DIRECTION FEELS RIGHT FOR NOW?</p>
      <div class="option-list">${item.options.map((option, index) => `<button class="option-choice ${selectedOption === option ? "selected" : ""}" data-select-option="${index}"><span>✓</span>${escapeHTML(option)}</button>`).join("")}</div>
      <form class="choice-form" id="choiceForm">
        <label class="field-label">What’s your reasoning? <span class="field-help">A sentence is enough.</span><textarea name="rationale" rows="2" placeholder="What matters most in this choice?"></textarea></label>
        <label class="field-label">Set a check-in date<input name="reviewDate" type="date" value="${escapeHTML(item.reviewDate || addDays(7))}" /></label>
        <button class="button button-dark dialog-submit" type="submit">Record my choice <span>→</span></button>
      </form>` : `
      <p class="detail-section-title">THE DIRECTION YOU CHOSE</p>
      <div class="option-choice selected"><span>✓</span>${escapeHTML(item.choice || "No choice recorded")}</div>
      ${item.rationale ? `<div class="lesson-box"><strong>Your reasoning:</strong> ${escapeHTML(item.rationale)}</div>` : ""}
      ${item.status === "reviewed"
        ? `<p class="detail-section-title">WHAT HAPPENED</p><div class="lesson-box"><strong>${escapeHTML(outcomeLabels[item.outcome] || "Reviewed")}</strong><br />${escapeHTML(item.lesson || "No lesson saved.")}</div>`
        : `<p class="detail-section-title">LOOK BACK WITH CURIOSITY</p>
          <form id="reviewForm">
            <label class="field-label">How did it turn out?
              <select name="outcome"><option value="as-expected">About as expected</option><option value="better">Better than expected</option><option value="worse">Harder than expected</option></select>
            </label>
            <label class="field-label">What will you remember next time?<textarea name="lesson" rows="3" required maxlength="400" placeholder="What did the outcome teach you? What would you keep or change?"></textarea></label>
            <button class="button button-dark dialog-submit" type="submit">Save this reflection <span>→</span></button>
          </form>`}
      `}
    <button class="delete-link" data-delete-decision="${escapeHTML(item.id)}">Delete this decision</button>`;
  $("#detailDialog").showModal();
}

document.querySelectorAll(".nav-link[data-view]").forEach(button => {
  button.addEventListener("click", () => switchView(button.dataset.view));
});

document.addEventListener("click", event => {
  const openButton = event.target.closest("[data-open-new]");
  if (openButton) $("#newDecisionDialog").showModal();

  const viewLink = event.target.closest("[data-go]");
  if (viewLink) switchView(viewLink.dataset.go);

  const filter = event.target.closest("[data-filter]");
  if (filter) {
    activeFilter = filter.dataset.filter === "all" ? "all" : filter.dataset.filter;
    document.querySelectorAll(".filter-pill").forEach(button => button.classList.toggle("selected", button === filter));
    render();
  }

  const decisionButton = event.target.closest("[data-open-decision]");
  if (decisionButton) openDecision(decisionButton.dataset.openDecision);

  const optionButton = event.target.closest("[data-select-option]");
  if (optionButton) {
    const item = decisions.find(decision => decision.id === $("#detailContent").querySelector("[data-delete-decision]")?.dataset.deleteDecision);
    if (!item) return;
    selectedOption = item.options[Number(optionButton.dataset.selectOption)];
    document.querySelectorAll(".option-choice[data-select-option]").forEach(button => button.classList.toggle("selected", button === optionButton));
  }

  const closeButton = event.target.closest("[data-close]");
  if (closeButton) $(`#${closeButton.dataset.close}`).close();

  const deleteButton = event.target.closest("[data-delete-decision]");
  if (deleteButton) {
    decisions = decisions.filter(item => item.id !== deleteButton.dataset.deleteDecision);
    saveDecisions();
    $("#detailDialog").close();
    render();
    showToast("Decision removed from this browser.");
  }
});

function switchView(viewName) {
  document.querySelectorAll(".view").forEach(view => view.classList.toggle("active", view.id === `${viewName}View`));
  document.querySelectorAll(".nav-link[data-view]").forEach(button => button.classList.toggle("active", button.dataset.view === viewName));
  $("#currentSection").textContent = { overview: "Overview", library: "Decision journal", insights: "What I’m learning" }[viewName] || "Overview";
}

$("#newDecisionForm").addEventListener("submit", event => {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const options = String(form.get("options")).split(/\r?\n/).map(option => option.trim()).filter(Boolean);
  if (options.length < 2) {
    showToast("Add at least two options to compare.");
    return;
  }
  decisions.unshift({
    id: crypto.randomUUID(),
    title: String(form.get("title")).trim(),
    context: String(form.get("context")).trim(),
    options,
    stakes: String(form.get("stakes")),
    confidence: Number(form.get("confidence")),
    reviewDate: String(form.get("reviewDate")) || addDays(7),
    status: "thinking",
    createdAt: new Date().toISOString()
  });
  saveDecisions();
  event.currentTarget.reset();
  $("#confidenceValue").textContent = "5";
  $("#newDecisionDialog").close();
  render();
  showToast("Decision saved on this device.");
});

$("#confidenceRange").addEventListener("input", event => {
  $("#confidenceValue").textContent = event.currentTarget.value;
});

$("#detailContent").addEventListener("submit", event => {
  event.preventDefault();
  const id = $("#detailContent").querySelector("[data-delete-decision]")?.dataset.deleteDecision;
  const item = decisions.find(decision => decision.id === id);
  if (!item) return;

  if (event.target.id === "choiceForm") {
    if (!selectedOption) {
      showToast("Choose one option first.");
      return;
    }
    const form = new FormData(event.target);
    item.choice = selectedOption;
    item.rationale = String(form.get("rationale")).trim();
    item.reviewDate = String(form.get("reviewDate")) || addDays(7);
    item.decidedAt = new Date().toISOString().slice(0, 10);
    item.status = "decided";
    saveDecisions();
    $("#detailDialog").close();
    render();
    showToast("Choice recorded. You can revisit it later.");
  } else if (event.target.id === "reviewForm") {
    const form = new FormData(event.target);
    item.outcome = String(form.get("outcome"));
    item.lesson = String(form.get("lesson")).trim();
    item.status = "reviewed";
    item.reviewedAt = new Date().toISOString().slice(0, 10);
    saveDecisions();
    $("#detailDialog").close();
    render();
    showToast("Reflection saved. Experience noted.");
  }
});

function exportJournal() {
  const blob = new Blob([JSON.stringify({ version: 1, decisions }, null, 2)], { type: "application/json" });
  const link = document.createElement("a");
  const url = URL.createObjectURL(blob);
  link.href = url;
  link.download = "forkcast-journal.json";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  showToast("Journal backup downloaded.");
}

$("#exportButton").addEventListener("click", exportJournal);
$("#mobileExportButton").addEventListener("click", exportJournal);

$("#importFile").addEventListener("change", async event => {
  const input = event.currentTarget;
  const file = input.files[0];
  if (!file) return;
  try {
    const backup = JSON.parse(await file.text());
    if (backup.version !== 1 || !Array.isArray(backup.decisions) || !backup.decisions.every(isValidDecision)) {
      throw new Error("This file is not a valid Forkcast backup.");
    }
    decisions = backup.decisions;
    saveDecisions();
    render();
    showToast("Journal backup imported.");
  } catch (error) {
    console.error("Could not import Forkcast backup:", error);
    showToast(error instanceof SyntaxError ? "That file is not valid JSON." : error.message);
  } finally {
    input.value = "";
  }
});

function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timeout);
  showToast.timeout = setTimeout(() => toast.classList.remove("show"), 2400);
}

function setTheme(theme) {
  const isDark = theme === "dark";
  document.body.classList.toggle("dark", isDark);
  localStorage.setItem("forkcast-theme", isDark ? "dark" : "light");
  document.querySelector('meta[name="theme-color"]').content = isDark ? "#191a16" : "#f5f4f0";
  const label = `Switch to ${isDark ? "light" : "dark"} theme`;
  $("#themeToggleLabel").textContent = label;
  $("#themeToggle").setAttribute("aria-label", label);
  $("#mobileThemeToggle").setAttribute("aria-label", label);
  $("#mobileThemeToggle").title = label;
  $("#mobileThemeToggle").textContent = isDark ? "☀" : "◐";
}

$("#themeToggle").addEventListener("click", () => setTheme(document.body.classList.contains("dark") ? "light" : "dark"));
$("#mobileThemeToggle").addEventListener("click", () => setTheme(document.body.classList.contains("dark") ? "light" : "dark"));
setTheme(localStorage.getItem("forkcast-theme") === "dark" ? "dark" : "light");

$("#todayLabel").textContent = new Date().toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });
render();
