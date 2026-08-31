/**
 * ScreenShot → HTML  ·  Frontend Application Logic
 *
 * Handles image upload, WebSocket communication with the backend,
 * real-time code streaming, live preview, and UI interactions.
 */

// ── Configuration ──────────────────────────────────────────────────────────
const WS_URL = "ws://127.0.0.1:7001/ws/generate";
const API_URL = "http://127.0.0.1:7001";

// ── DOM Elements ───────────────────────────────────────────────────────────
const uploadZone = document.getElementById("upload-zone");
const uploadInput = document.getElementById("upload-input");
const uploadPreview = document.getElementById("upload-preview");
const codeOutput = document.getElementById("code-output");
const previewFrame = document.getElementById("preview-frame");
const copyBtn = document.getElementById("copy-btn");
const generateBtn = document.getElementById("generate-btn");
const clearBtn = document.getElementById("clear-btn");
const modelSelect = document.getElementById("model-select");
const apiKeyInput = document.getElementById("api-key-input");
const statusBar = document.getElementById("status-bar");
const statusDot = document.getElementById("status-dot");
const statusText = document.getElementById("status-text");
const tabCode = document.getElementById("tab-code");
const tabPreview = document.getElementById("tab-preview");

// ── State ──────────────────────────────────────────────────────────────────
let currentImageData = null;
let generatedCode = "";
let isGenerating = false;
let ws = null;

// ── Initialize ─────────────────────────────────────────────────────────────
document.addEventListener("DOMContentLoaded", () => {
  loadModels();
  setupUploadZone();
  setupButtons();
  setupTabs();
  setupScrollAnimations();

  // Restore API key from localStorage
  const savedKey = localStorage.getItem("openrouter_api_key");
  if (savedKey) {
    apiKeyInput.value = savedKey;
  }

  // Save API key on change
  apiKeyInput.addEventListener("input", () => {
    localStorage.setItem("openrouter_api_key", apiKeyInput.value.trim());
  });
});

// ── Load Available Models ──────────────────────────────────────────────────
async function loadModels() {
  try {
    const res = await fetch(`${API_URL}/api/models`);
    const data = await res.json();

    modelSelect.innerHTML = "";
    data.models.forEach((model) => {
      const option = document.createElement("option");
      option.value = model.id;
      option.textContent = model.free
        ? `${model.name} ✦ Free`
        : model.name;
      if (model.id === data.default) option.selected = true;
      modelSelect.appendChild(option);
    });
  } catch {
    // Use fallback if backend isn't running
    modelSelect.innerHTML = `
      <option value="google/gemini-2.0-flash-exp:free">Gemini 2.0 Flash (Free)</option>
      <option value="openai/gpt-4o-mini">GPT-4o Mini</option>
    `;
  }
}

// ── Upload Zone ────────────────────────────────────────────────────────────
function setupUploadZone() {
  // Click to upload
  uploadZone.addEventListener("click", () => {
    if (!uploadZone.classList.contains("has-image")) {
      uploadInput.click();
    }
  });

  // File selected
  uploadInput.addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (file) handleFile(file);
  });

  // Drag & Drop
  uploadZone.addEventListener("dragover", (e) => {
    e.preventDefault();
    uploadZone.classList.add("dragover");
  });

  uploadZone.addEventListener("dragleave", () => {
    uploadZone.classList.remove("dragover");
  });

  uploadZone.addEventListener("drop", (e) => {
    e.preventDefault();
    uploadZone.classList.remove("dragover");
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith("image/")) {
      handleFile(file);
    }
  });

  // Paste support
  document.addEventListener("paste", (e) => {
    const items = e.clipboardData?.items;
    if (!items) return;
    for (const item of items) {
      if (item.type.startsWith("image/")) {
        const file = item.getAsFile();
        if (file) handleFile(file);
        break;
      }
    }
  });
}

function handleFile(file) {
  if (file.size > 10 * 1024 * 1024) {
    setStatus("File too large. Maximum 10 MB.", "error");
    return;
  }

  const reader = new FileReader();
  reader.onload = (e) => {
    currentImageData = e.target.result;
    uploadPreview.src = currentImageData;
    uploadZone.classList.add("has-image");
    setStatus("Screenshot loaded. Click Generate to start.", "idle");
    generateBtn.disabled = false;
  };
  reader.readAsDataURL(file);
}

// ── Buttons ────────────────────────────────────────────────────────────────
function setupButtons() {
  generateBtn.addEventListener("click", startGeneration);

  clearBtn.addEventListener("click", () => {
    currentImageData = null;
    generatedCode = "";
    uploadPreview.src = "";
    uploadZone.classList.remove("has-image");
    codeOutput.textContent = "";
    codeOutput.classList.remove("streaming");
    previewFrame.srcdoc = "";
    uploadInput.value = "";
    generateBtn.disabled = true;
    switchTab("code");
    setStatus("Ready. Upload a screenshot to begin.", "idle");
  });

  copyBtn.addEventListener("click", () => {
    if (!generatedCode) return;
    navigator.clipboard.writeText(generatedCode).then(() => {
      const orig = copyBtn.innerHTML;
      copyBtn.innerHTML = '<i class="fas fa-check"></i> Copied!';
      setTimeout(() => (copyBtn.innerHTML = orig), 2000);
    });
  });
}

// ── Tab Switching ──────────────────────────────────────────────────────────
function setupTabs() {
  tabCode.addEventListener("click", () => switchTab("code"));
  tabPreview.addEventListener("click", () => switchTab("preview"));
}

function switchTab(tab) {
  if (tab === "code") {
    tabCode.classList.add("active");
    tabPreview.classList.remove("active");
    codeOutput.style.display = "block";
    previewFrame.style.display = "none";
    copyBtn.style.display = "flex";
  } else {
    tabCode.classList.remove("active");
    tabPreview.classList.add("active");
    codeOutput.style.display = "none";
    previewFrame.style.display = "block";
    copyBtn.style.display = "none";
    // Update preview
    if (generatedCode) {
      previewFrame.srcdoc = generatedCode;
    }
  }
}

// ── WebSocket Code Generation ──────────────────────────────────────────────
function startGeneration() {
  if (isGenerating || !currentImageData) return;

  isGenerating = true;
  generatedCode = "";
  codeOutput.textContent = "";
  codeOutput.classList.add("streaming");
  previewFrame.srcdoc = "";
  generateBtn.disabled = true;
  switchTab("code");
  setStatus("Connecting to AI...", "active");

  const apiKey = apiKeyInput.value.trim();

  try {
    ws = new WebSocket(WS_URL);

    ws.addEventListener("open", () => {
      ws.send(
        JSON.stringify({
          image: currentImageData,
          model: modelSelect.value,
          apiKey: apiKey || undefined,
        })
      );
    });

    ws.addEventListener("message", (event) => {
      const msg = JSON.parse(event.data);

      switch (msg.type) {
        case "status":
          setStatus(msg.value, "active");
          break;

        case "chunk":
          generatedCode += msg.value;
          codeOutput.textContent = generatedCode;
          // Auto-scroll to bottom
          codeOutput.scrollTop = codeOutput.scrollHeight;
          break;

        case "setCode":
          // Full code replacement (e.g., after markdown fence stripping)
          generatedCode = msg.value;
          codeOutput.textContent = generatedCode;
          break;

        case "complete":
          codeOutput.classList.remove("streaming");
          setStatus("Generation complete!", "done");
          isGenerating = false;
          generateBtn.disabled = false;
          // Update live preview
          previewFrame.srcdoc = generatedCode;
          break;

        case "error":
          codeOutput.classList.remove("streaming");
          setStatus(`Error: ${msg.value}`, "error");
          isGenerating = false;
          generateBtn.disabled = false;
          break;
      }
    });

    ws.addEventListener("close", () => {
      if (isGenerating) {
        codeOutput.classList.remove("streaming");
        setStatus("Connection closed unexpectedly.", "error");
        isGenerating = false;
        generateBtn.disabled = false;
      }
    });

    ws.addEventListener("error", () => {
      codeOutput.classList.remove("streaming");
      setStatus(
        "Failed to connect. Is the backend running on port 7001?",
        "error"
      );
      isGenerating = false;
      generateBtn.disabled = false;
    });
  } catch (err) {
    setStatus(`Connection error: ${err.message}`, "error");
    isGenerating = false;
    generateBtn.disabled = false;
  }
}

// ── Status Bar ─────────────────────────────────────────────────────────────
function setStatus(text, state = "idle") {
  statusText.textContent = text;
  statusDot.className = "status-dot";
  if (state === "active") statusDot.classList.add("active");
  else if (state === "done") statusDot.classList.add("done");
  else if (state === "error") statusDot.classList.add("error");
}

// ── Scroll Reveal Animations ───────────────────────────────────────────────
function setupScrollAnimations() {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
        }
      });
    },
    { threshold: 0.15 }
  );

  document
    .querySelectorAll(".reveal, .stagger")
    .forEach((el) => observer.observe(el));
}
