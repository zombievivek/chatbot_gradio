// ── Chat Logic ───────────────────────────────────────────────

const chatMessages = document.getElementById('chat-messages');
const userInput    = document.getElementById('user-input');
const sendBtn      = document.getElementById('send-btn');
const statusText   = document.getElementById('status-text');
const sidebarStatus = document.getElementById('sidebar-status');

let isWaiting = false;

// ── Check backend status on load ─────────────────────────────
window.addEventListener('load', async () => {
  await checkBackendStatus();
});

async function checkBackendStatus() {
  try {
    const res = await fetch(`${CONFIG.BACKEND_URL}/status`, {
      method: 'GET',
      signal: AbortSignal.timeout(5000)
    });
    if (res.ok) {
      setStatus('Online ✅', true);
    } else {
      setStatus('Backend Error', false);
    }
  } catch {
    setStatus('Not Connected', false);
  }
}

function setStatus(text, online) {
  if (statusText) statusText.textContent = text;
  if (sidebarStatus) {
    sidebarStatus.textContent = text;
    sidebarStatus.style.color = online ? 'var(--accent-green)' : 'var(--danger)';
  }
  const dot = document.querySelector('.status-dot');
  if (dot) dot.style.background = online ? 'var(--accent-green)' : 'var(--danger)';
}

// ── Auto-resize textarea ──────────────────────────────────────
userInput.addEventListener('input', () => {
  userInput.style.height = 'auto';
  userInput.style.height = Math.min(userInput.scrollHeight, 130) + 'px';
});

// ── Enter to send, Shift+Enter for newline ────────────────────
userInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    sendMessage();
  }
});

// ── Use quick prompt ─────────────────────────────────────────
function usePrompt(text) {
  userInput.value = text;
  userInput.focus();
  userInput.style.height = 'auto';
  userInput.style.height = Math.min(userInput.scrollHeight, 130) + 'px';
}

// ── Send message ─────────────────────────────────────────────
async function sendMessage() {
  const text = userInput.value.trim();
  if (!text || isWaiting) return;

  // Add user message
  addMessage(text, 'user');
  userInput.value = '';
  userInput.style.height = 'auto';

  // Show typing indicator
  const typingId = showTyping();
  isWaiting = true;
  sendBtn.disabled = true;

  try {
    const response = await fetch(`${CONFIG.BACKEND_URL}/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: text,
        max_tokens: CONFIG.MAX_TOKENS
      }),
      signal: AbortSignal.timeout(60000)
    });

    removeTyping(typingId);

    if (!response.ok) throw new Error('Server error');

    const data = await response.json();
    const reply = data.response || data.message || 'Sorry, no response received.';
    addMessage(reply, 'bot');

  } catch (err) {
    removeTyping(typingId);
    let errorMsg = '';

    if (CONFIG.BACKEND_URL.includes('YOUR_NGROK_URL')) {
      errorMsg = '⚠️ Backend not configured!\n\nSteps to connect:\n1. Run backend_server.ipynb in Google Colab\n2. Copy the ngrok URL\n3. Paste it in js/config.js → BACKEND_URL';
    } else if (err.name === 'TimeoutError') {
      errorMsg = '⏳ Request timed out. The model might be loading. Please try again!';
    } else {
      errorMsg = '❌ Could not connect to backend.\n\nMake sure your Colab notebook is running and the ngrok URL is correct in js/config.js';
    }

    addMessage(errorMsg, 'bot', true);
    setStatus('Disconnected', false);
  }

  isWaiting = false;
  sendBtn.disabled = false;
}

// ── Add message to chat ───────────────────────────────────────
function addMessage(text, sender, isError = false) {
  const div = document.createElement('div');
  div.className = `message ${sender}-message`;

  const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const icon = sender === 'bot' ? 'fa-robot' : 'fa-user';

  // Format text — detect code blocks
  const formattedText = formatMessage(text);

  div.innerHTML = `
    <div class="message-avatar">
      <i class="fa-solid ${icon}"></i>
    </div>
    <div class="message-content">
      <div class="message-bubble ${isError ? 'error-bubble' : ''}">
        ${formattedText}
      </div>
      <div class="message-time">${time}</div>
    </div>
  `;

  chatMessages.appendChild(div);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

// ── Format message (code blocks support) ─────────────────────
function formatMessage(text) {
  // Escape HTML first
  let safe = text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  // Code blocks (```code```)
  safe = safe.replace(/```(\w+)?\n?([\s\S]*?)```/g, (_, lang, code) => {
    return `<pre><code>${code.trim()}</code></pre>`;
  });

  // Inline code (`code`)
  safe = safe.replace(/`([^`]+)`/g, '<code>$1</code>');

  // Bold (**text**)
  safe = safe.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');

  // Newlines
  safe = safe.replace(/\n/g, '<br>');

  return safe;
}

// ── Typing indicator ──────────────────────────────────────────
function showTyping() {
  const id = 'typing-' + Date.now();
  const div = document.createElement('div');
  div.className = 'message bot-message';
  div.id = id;
  div.innerHTML = `
    <div class="message-avatar">
      <i class="fa-solid fa-robot"></i>
    </div>
    <div class="message-content">
      <div class="typing-bubble">
        <div class="typing-dots">
          <span></span><span></span><span></span>
        </div>
      </div>
    </div>
  `;
  chatMessages.appendChild(div);
  chatMessages.scrollTop = chatMessages.scrollHeight;
  return id;
}

function removeTyping(id) {
  const el = document.getElementById(id);
  if (el) el.remove();
}

// ── Clear chat ────────────────────────────────────────────────
function clearChat() {
  chatMessages.innerHTML = '';
  addMessage(
    '🔄 Chat cleared! Ask me anything — coding, general knowledge, data science, math, or writing.',
    'bot'
  );
}
