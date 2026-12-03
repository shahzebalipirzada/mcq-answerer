if (!window.__mcqAnswererInjected) {
  window.__mcqAnswererInjected = true;
  initMcqAnswerer();
}

function initMcqAnswerer() {
  let overlayEl = null;

  function ensureOverlay() {
    if (overlayEl && document.documentElement.contains(overlayEl))
      return overlayEl;
    const stale = document.getElementById("mcq-answerer-overlay");
    if (stale) stale.remove();
    overlayEl = document.createElement("div");
    overlayEl.id = "mcq-answerer-overlay";
    document.documentElement.appendChild(overlayEl);
    return overlayEl;
  }

  function closeOverlay() {
    if (overlayEl) {
      overlayEl.remove();
      overlayEl = null;
    }
  }

  function renderLoading() {
    const el = ensureOverlay();
    el.innerHTML = `
    <div class="mcq-answerer-box">
      <div class="mcq-answerer-header">
        <span>MCQ Answerer</span>
        <button class="mcq-answerer-close">&times;</button>
      </div>
      <div class="mcq-answerer-body">
        <div class="mcq-answerer-spinner"></div>
        <span>Analyzing question…</span>
      </div>
    </div>
  `;
    el.querySelector(".mcq-answerer-close").addEventListener(
      "click",
      closeOverlay,
    );
  }

  function renderResult(result) {
    const el = ensureOverlay();
    let bodyHtml;

    if (result && result.success) {
      const confidencePct = Math.round((result.confidence ?? 0) * 100);
      const isLow = confidencePct < 60;
      const isMid = confidencePct >= 60 && confidencePct < 80;

      // Confidence tag with color coding
      let confidenceClass = "mcq-conf-high";
      if (isLow) confidenceClass = "mcq-conf-low";
      else if (isMid) confidenceClass = "mcq-conf-mid";

      // Verification badge
      let verifyBadge = "";
      if (result.verified === true) {
        verifyBadge = `<span class="mcq-badge mcq-badge-verified">✓ Two-pass agree</span>`;
      } else if (result.disagreement) {
        verifyBadge = `<span class="mcq-badge mcq-badge-disagree">⚠ Disputed</span>`;
      } else if (result.verified === false) {
        verifyBadge = `<span class="mcq-badge mcq-badge-unverified">Unverified</span>`;
      }

      bodyHtml = `
      <div class="mcq-answerer-row">
        <span class="mcq-answerer-label">Answer ${verifyBadge}</span>
        <span class="mcq-answerer-answer">${escapeHtml(result.answer_letter ?? "")}. ${escapeHtml(result.answer_text ?? "")}</span>
      </div>
      <div class="mcq-answerer-row">
        <span class="mcq-answerer-label">Estimated confidence</span>
        <div class="mcq-conf-bar-bg">
          <div class="mcq-conf-bar ${confidenceClass}" style="width: ${confidencePct}%"></div>
        </div>
        <span class="mcq-conf-value ${confidenceClass}">${confidencePct}%</span>
      </div>
    `;

      // Warning banner for low confidence or disagreement
      if (result.verifyNote) {
        bodyHtml += `<div class="mcq-answerer-warning">${escapeHtml(result.verifyNote)}</div>`;
      } else if (isLow) {
        bodyHtml += `<div class="mcq-answerer-warning">Low confidence — this answer may be wrong. Verify independently.</div>`;
      }

      // Collapsible reasoning
      if (result.reasoning) {
        bodyHtml += `
        <details class="mcq-reasoning">
          <summary>Show reasoning</summary>
          <div class="mcq-reasoning-body">${escapeHtml(result.reasoning)}</div>
        </details>
      `;
      }
    } else {
      const errorMsg = (result && result.error) || "Something went wrong.";
      bodyHtml = `<div class="mcq-answerer-error">${escapeHtml(errorMsg)}</div>`;
      if (result && result.raw) {
        bodyHtml += `<div class="mcq-answerer-raw">${escapeHtml(result.raw)}</div>`;
      }
    }

    el.innerHTML = `
    <div class="mcq-answerer-box">
      <div class="mcq-answerer-header">
        <span>MCQ Answerer</span>
        <button class="mcq-answerer-close">&times;</button>
      </div>
      <div class="mcq-answerer-body">
        ${bodyHtml}
      </div>
    </div>
  `;
    el.querySelector(".mcq-answerer-close").addEventListener(
      "click",
      closeOverlay,
    );
  }

  function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
  }

  chrome.runtime.onMessage.addListener((message) => {
    if (message?.type === "MCQ_LOADING") {
      renderLoading();
    } else if (message?.type === "MCQ_RESULT") {
      renderResult(message.result);
    }
  });
} // end initMcqAnswerer
