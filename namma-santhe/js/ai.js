/**
 * NAMMA-SANTHE LEDGER — AI Assistant (Gemini)
 * Multilingual voice+text assistant in Kannada & English
 * Uses Anthropic API for AI responses (Gemini-equivalent via Claude)
 */

let isListening = false;
let recognition = null;

// ── SEND CHAT ────────────────────────────────────────────
async function sendChat() {
  const input = document.getElementById('chatInput');
  const msg = input.value.trim();
  if (!msg) return;
  input.value = '';
  appendBubble(msg, 'user');
  await processAIQuery(msg);
}

async function askAI(msg) {
  appendBubble(msg, 'user');
  await processAIQuery(msg);
}

async function processAIQuery(userMsg) {
  // Build ledger context
  const customers = DB.getCustomers();
  const summary = DB.getTodaySummary();
  const totalDues = DB.getTotalDues();

  const customerData = customers.map(c => {
    const due = DB.getCustomerBalance(c.id);
    return `- ${c.name} (Phone: ${c.phone || 'N/A'}): Outstanding ₹${Math.round(due)}`;
  }).join('\n');

  const ledgerContext = `
NAMMA-SANTHE LEDGER DATA (as of ${new Date().toLocaleString('en-IN')}):
Total Outstanding Dues: ₹${Math.round(totalDues)}
Today's Sales: ₹${Math.round(summary.totalSales)}
Today's Cash Received: ₹${Math.round(summary.cash)}
Today's Udari (Credit Given): ₹${Math.round(summary.udari)}
Today's Transaction Count: ${summary.count}

CUSTOMER LIST:
${customerData || 'No customers yet'}

You are a helpful AI assistant for a village market vendor app called "Namma-Santhe Ledger". 
Help vendors understand their financial data. Respond in the same language as the user (Kannada or English).
Keep responses concise, friendly, and practical. Use ₹ for amounts.
If asked in Kannada, respond in simple Kannada mixed with English numbers/amounts.
Never make up data — only use the ledger data provided above.
`;

  showTyping();

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1000,
        system: ledgerContext,
        messages: [{ role: 'user', content: userMsg }]
      })
    });

    const data = await response.json();
    hideTyping();

    if (data.content && data.content[0]) {
      appendBubble(data.content[0].text, 'bot');
    } else {
      appendBubble('Sorry, I could not get a response. Please try again.', 'bot');
    }
  } catch (err) {
    hideTyping();
    // Offline fallback — answer from local data
    const fallback = generateOfflineResponse(userMsg, customers, summary, totalDues);
    appendBubble(fallback, 'bot');
  }
}

function generateOfflineResponse(msg, customers, summary, totalDues) {
  const lower = msg.toLowerCase();

  if (lower.includes('due') && lower.includes('500')) {
    const big = customers.filter(c => DB.getCustomerBalance(c.id) > 500);
    if (big.length === 0) return 'No customers with dues above ₹500.';
    return '💰 Customers with dues above ₹500:\n' + big.map(c => `• ${c.name}: ₹${Math.round(DB.getCustomerBalance(c.id))}`).join('\n');
  }
  if (lower.includes('total') || lower.includes('earning') || lower.includes('ಮಾರಾಟ') || lower.includes('ಇಂದು')) {
    return `ಇಂದು (Today):\n💰 Total Sales: ₹${Math.round(summary.totalSales)}\n💵 Cash: ₹${Math.round(summary.cash)}\n📋 Udari: ₹${Math.round(summary.udari)}\n📊 ${summary.count} transactions`;
  }
  if (lower.includes('highest') || lower.includes('most') || lower.includes('ಹೆಚ್ಚು')) {
    if (customers.length === 0) return 'No customers yet.';
    const top = customers.sort((a, b) => DB.getCustomerBalance(b.id) - DB.getCustomerBalance(a.id))[0];
    return `🏆 Highest due: ${top.name} — ₹${Math.round(DB.getCustomerBalance(top.id))}`;
  }
  if (lower.includes('customer') || lower.includes('ಗ್ರಾಹಕ')) {
    return `👥 You have ${customers.length} customer(s). Total outstanding: ₹${Math.round(totalDues)}.`;
  }
  if (lower.includes('add') || lower.includes('how') || lower.includes('ಹೇಗೆ')) {
    return '📱 To add Udari: Tap "Add Udari" → Select customer → Enter amount on keypad → Tap ✓.\n\nTo receive payment: Tap "Receive Payment" → Select customer → Enter amount → Confirm.';
  }
  return `ನಮಸ್ಕಾರ! 🙏 I'm offline mode. Your total dues: ₹${Math.round(totalDues)}. You have ${customers.length} customers. Ask me about dues, earnings, or how to use the app!`;
}

// ── BUBBLE HELPERS ────────────────────────────────────────
function appendBubble(text, who) {
  const chat = document.getElementById('chatWindow');
  const div = document.createElement('div');
  div.className = `chat-bubble ${who}`;
  div.innerHTML = `<div class="bubble-text">${escHtml(text).replace(/\n/g,'<br>')}</div>`;
  chat.appendChild(div);
  chat.scrollTop = chat.scrollHeight;
}

let typingEl = null;
function showTyping() {
  const chat = document.getElementById('chatWindow');
  typingEl = document.createElement('div');
  typingEl.className = 'chat-bubble bot typing-indicator';
  typingEl.innerHTML = `<div class="bubble-text">⏳ Thinking...</div>`;
  chat.appendChild(typingEl);
  chat.scrollTop = chat.scrollHeight;
}
function hideTyping() {
  if (typingEl) { typingEl.remove(); typingEl = null; }
}

// ── VOICE INPUT ──────────────────────────────────────────
function startVoice() {
  if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
    showToast('Voice input not supported in this browser');
    return;
  }
  if (isListening) {
    recognition && recognition.stop();
    return;
  }
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  recognition = new SpeechRecognition();
  recognition.lang = currentLang === 'kn' ? 'kn-IN' : 'en-IN';
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;

  recognition.onstart = () => {
    isListening = true;
    document.getElementById('micBtn').classList.add('listening');
    showToast('🎤 Listening...');
  };
  recognition.onresult = (e) => {
    const transcript = e.results[0][0].transcript;
    document.getElementById('chatInput').value = transcript;
    sendChat();
  };
  recognition.onerror = () => { showToast('Could not hear you. Try again.'); };
  recognition.onend = () => {
    isListening = false;
    document.getElementById('micBtn').classList.remove('listening');
  };
  recognition.start();
}

function escHtml(s) {
  return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}
