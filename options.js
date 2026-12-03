const apiKeyInput = document.getElementById("apiKey");
const modelSelect = document.getElementById("model");
const statusEl = document.getElementById("status");
const testStatusEl = document.getElementById("testStatus");

const DEFAULT_MODEL = "openai/gpt-oss-20b";
const KNOWN_MODELS = [
  "openai/gpt-oss-120b",
  "openai/gpt-oss-20b",
  "qwen/qwen3.6-27b",
  "groq/compound",
];

chrome.storage.sync.get(["apiKey", "model"], (data) => {
  if (data.apiKey) apiKeyInput.value = data.apiKey;
  if (data.model && KNOWN_MODELS.includes(data.model)) {
    modelSelect.value = data.model;
  } else {
    modelSelect.value = DEFAULT_MODEL;
    if (data.model) chrome.storage.sync.set({ model: DEFAULT_MODEL });
  }
});

document.getElementById("save").addEventListener("click", () => {
  const apiKey = apiKeyInput.value.trim();
  const model = modelSelect.value;

  chrome.storage.sync.set({ apiKey, model }, () => {
    statusEl.textContent = "Saved.";
    setTimeout(() => (statusEl.textContent = ""), 2000);
  });
});

document.getElementById("test").addEventListener("click", async () => {
  const apiKey = apiKeyInput.value.trim();
  const model = modelSelect.value;
  if (!apiKey) {
    testStatusEl.textContent = "Enter an API key first.";
    return;
  }
  testStatusEl.textContent = "Testing...";
  try {
    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      signal: AbortSignal.timeout(30000),
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        max_completion_tokens: 8,
        messages: [{ role: "user", content: "Say OK." }],
      }),
    });
    if (res.ok) {
      testStatusEl.textContent = "✓ Key and model work.";
    } else {
      const err = await res.json().catch(() => ({}));
      testStatusEl.textContent = `✗ ${res.status}: ${err?.error?.message?.slice(0, 120) || "failed"}`;
    }
  } catch (e) {
    testStatusEl.textContent = `✗ ${e.message}`;
  }
});
