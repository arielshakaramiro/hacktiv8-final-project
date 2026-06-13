// ── DOM References ────────────────────────────────────────────────────────────
const form       = document.getElementById('chat-form');
const input      = document.getElementById('user-input');
const chatBox    = document.getElementById('chat-box');
const sendBtn    = document.getElementById('send-btn');
const clearBtn   = document.getElementById('clear-btn');
const msgCounter = document.getElementById('msg-counter');
const shell      = document.querySelector('.shell');

// ── State ─────────────────────────────────────────────────────────────────────
let conversation = [];
let msgCount     = 0;
let isLoading    = false;

// ── Chips: Contoh Pertanyaan Militer ─────────────────────────────────────────
// Definisikan di satu tempat — dipakai di welcome screen & clearSession
const MILITARY_CHIPS = [
  {
    label:  'SITREP: DOKTRIN TNI',
    prompt: 'Jelaskan doktrin pertahanan Indonesia dan konsep Sistem Pertahanan Rakyat Semesta (Sishankamrata) secara komprehensif.',
  },
  {
    label:  'QUERY: ALUTSISTA TNI',
    prompt: 'Apa itu Alutsista? Sebutkan dan jelaskan alutsista utama TNI Angkatan Darat, Laut, dan Udara yang dimiliki saat ini.',
  },
  {
    label:  'ORBAT: STRUKTUR TNI',
    prompt: 'Jelaskan struktur organisasi TNI secara lengkap, mulai dari Panglima TNI hingga satuan terkecil di ketiga matra.',
  },
  {
    label:  'INTEL: ANCAMAN NASIONAL',
    prompt: 'Analisis ancaman keamanan nasional Indonesia saat ini, meliputi ancaman konvensional, non-konvensional, dan siber.',
  },
  {
    label:  'QUERY: HHI & KONVENSI JENEWA',
    prompt: 'Jelaskan Hukum Humaniter Internasional (HHI) dan Konvensi Jenewa beserta implikasinya dalam operasi militer modern.',
  },
  {
    label:  'SITREP: GEOPOLITIK INDO-PASIFIK',
    prompt: 'Bagaimana posisi geopolitik Indonesia di kawasan Indo-Pasifik dan bagaimana strategi pertahanan Indonesia merespons dinamika tersebut?',
  },
];

// ── Utility: Format Waktu ─────────────────────────────────────────────────────
function timestamp() {
  return new Date().toLocaleTimeString('en-US', {
    hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit',
  });
}

// ── Utility: Update Message Counter di HUD ────────────────────────────────────
function updateCounter() {
  msgCounter.textContent = String(msgCount).padStart(3, '0');
}

// ── Utility: Escape HTML ──────────────────────────────────────────────────────
function escapeHtml(text) {
  const d = document.createElement('div');
  d.appendChild(document.createTextNode(text));
  return d.innerHTML;
}

// ── Fungsi: Sembunyikan Welcome Screen ────────────────────────────────────────
function hideWelcome() {
  const welcome = document.getElementById('welcome');
  if (welcome) welcome.remove();
}

// ── Fungsi: Render Chip HTML dari array MILITARY_CHIPS ────────────────────────
function renderChips() {
  return MILITARY_CHIPS.map(
    (c) => `<button class="chip" data-prompt="${c.prompt.replace(/"/g, '&quot;')}">${c.label}</button>`
  ).join('');
}

// ── Fungsi: Tampilkan Pesan di Chat ──────────────────────────────────────────
function appendMessage(sender, text, isThinking = false) {
  hideWelcome();

  const group = document.createElement('div');
  group.classList.add('msg-group', sender);

  // Label baris
  const label    = document.createElement('div');
  label.classList.add('msg-label');
  const dot      = document.createElement('span');
  dot.classList.add('msg-label-dot');
  const labelTxt = document.createElement('span');
  const prefix   = sender === 'user' ? 'OPR' : 'SYS';
  labelTxt.textContent = `${prefix} · ${timestamp()}`;

  if (sender === 'user') { label.appendChild(labelTxt); label.appendChild(dot); }
  else                   { label.appendChild(dot);       label.appendChild(labelTxt); }

  // Bubble
  let bubble;
  if (isThinking) {
    bubble = document.createElement('div');
    bubble.classList.add('thinking-bubble');
    bubble.innerHTML = `<span class="t-dot"></span><span class="t-dot"></span><span class="t-dot"></span>`;
  } else {
    bubble = document.createElement('div');
    bubble.classList.add('message');
    bubble.innerHTML = escapeHtml(text).replace(/\n/g, '<br>');
  }

  group.appendChild(label);
  group.appendChild(bubble);
  chatBox.appendChild(group);
  chatBox.scrollTop = chatBox.scrollHeight;

  return { group, bubble };
}

// ── Fungsi: Set Loading State ─────────────────────────────────────────────────
function setLoading(loading) {
  isLoading      = loading;
  input.disabled = loading;
  sendBtn.disabled = loading;
}

// ── Fungsi: Grid Pulse saat AI merespons ──────────────────────────────────────
function triggerPulse() {
  shell.classList.add('pulse');
  setTimeout(() => shell.classList.remove('pulse'), 500);
}

// ── Fungsi: Kirim Pesan ke Backend ───────────────────────────────────────────
async function sendMessage(userMessage) {
  appendMessage('user', userMessage);
  msgCount++;
  updateCounter();

  conversation.push({ role: 'user', text: userMessage });

  setLoading(true);
  const { group: thinkingGroup, bubble: thinkingBubble } = appendMessage('bot', '', true);

  try {
    const response = await fetch('/api/chat', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ conversation }),
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw new Error(err.error || `SERVER ERROR ${response.status}`);
    }

    const data = await response.json();

    if (data && data.result) {
      // Update thinking → respons AI
      const newBubble = document.createElement('div');
      newBubble.classList.add('message');
      newBubble.innerHTML = escapeHtml(data.result).replace(/\n/g, '<br>');
      thinkingGroup.replaceChild(newBubble, thinkingBubble);

      // Update timestamp di label
      const labelSpan = thinkingGroup.querySelector('.msg-label span:not(.msg-label-dot)');
      if (labelSpan) labelSpan.textContent = `SYS · ${timestamp()}`;

      conversation.push({ role: 'model', text: data.result });
      msgCount++;
      updateCounter();
      triggerPulse();

    } else {
      thinkingBubble.classList.replace('thinking-bubble', 'message');
      thinkingBubble.classList.add('error');
      thinkingBubble.innerHTML = '⚠ NO RESPONSE RECEIVED — RETRY TRANSMISSION';
    }

  } catch (error) {
    thinkingBubble.classList.replace('thinking-bubble', 'message');
    thinkingBubble.classList.add('error');
    thinkingBubble.innerHTML = error.message.includes('fetch')
      ? '⚠ CONNECTION LOST — CHECK SERVER STATUS'
      : `⚠ TRANSMISSION FAILED — ${escapeHtml(error.message.toUpperCase())}`;
    console.error('[GEMBOT]', error);

  } finally {
    setLoading(false);
    chatBox.scrollTop = chatBox.scrollHeight;
    input.focus();
  }
}

// ── Fungsi: Clear Session ─────────────────────────────────────────────────────
function clearSession() {
  conversation = [];
  msgCount     = 0;
  updateCounter();
  chatBox.innerHTML = '';

  // Rebuild welcome screen dengan chip militer
  const welcome    = document.createElement('div');
  welcome.id       = 'welcome';
  welcome.className = 'welcome';
  welcome.innerHTML = `
    <div class="welcome-glyph">◈</div>
    <div class="welcome-title">SYSTEM ONLINE</div>
    <div class="welcome-sub">DEFENSE INTELLIGENCE ASSISTANT — AWAITING OPERATOR INPUT</div>
    <div class="welcome-chips">${renderChips()}</div>
  `;
  chatBox.appendChild(welcome);
  attachChipListeners();

  input.value = '';
  input.style.height = 'auto';
  input.focus();
}

// ── Event: Submit Form ────────────────────────────────────────────────────────
form.addEventListener('submit', function (e) {
  e.preventDefault();
  const userMessage = input.value.trim();
  if (!userMessage || isLoading) return;
  input.value = '';
  input.style.height = 'auto';
  sendMessage(userMessage);
});

// ── Event: Enter kirim, Shift+Enter newline ───────────────────────────────────
input.addEventListener('keydown', function (e) {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    if (!isLoading && input.value.trim()) {
      form.dispatchEvent(new Event('submit'));
    }
  }
});

// ── Event: Auto-resize textarea ───────────────────────────────────────────────
input.addEventListener('input', function () {
  this.style.height = 'auto';
  this.style.height = Math.min(this.scrollHeight, 120) + 'px';
});

// ── Event: Clear button ───────────────────────────────────────────────────────
clearBtn.addEventListener('click', clearSession);

// ── Event: Suggestion Chips ───────────────────────────────────────────────────
function attachChipListeners() {
  document.querySelectorAll('.chip').forEach((chip) => {
    chip.addEventListener('click', function () {
      const prompt = this.dataset.prompt;
      if (prompt && !isLoading) sendMessage(prompt);
    });
  });
}

attachChipListeners();

// ── Init ──────────────────────────────────────────────────────────────────────
input.focus();
console.log('[GEMBOT] Defense Intelligence Assistant — Online');
