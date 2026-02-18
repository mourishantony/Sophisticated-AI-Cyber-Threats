// ============================================================
// CyberGuard AI Chatbot - Frontend Logic
// ============================================================

document.addEventListener('DOMContentLoaded', function () {
    const toggle = document.getElementById('chatbotToggle');
    const window_ = document.getElementById('chatbotWindow');
    const messages = document.getElementById('chatbotMessages');
    const input = document.getElementById('chatbotInput');
    const sendBtn = document.getElementById('chatbotSend');
    const clearBtn = document.getElementById('chatbotClear');
    const minimizeBtn = document.getElementById('chatbotMinimize');
    const statusDot = document.getElementById('chatbotStatusDot');
    const statusLabel = document.getElementById('chatbotStatusLabel');
    const iconOpen = toggle.querySelector('.chatbot-icon-open');
    const iconClose = toggle.querySelector('.chatbot-icon-close');

    let isOpen = false;
    let isLoading = false;
    let hasLoadedHistory = false;

    // ---- Toggle Chat Window ----
    toggle.addEventListener('click', () => {
        isOpen = !isOpen;
        window_.style.display = isOpen ? 'flex' : 'none';
        iconOpen.style.display = isOpen ? 'none' : 'block';
        iconClose.style.display = isOpen ? 'block' : 'none';
        toggle.classList.toggle('active', isOpen);

        if (isOpen) {
            checkStatus();
            if (!hasLoadedHistory) {
                loadHistory();
                hasLoadedHistory = true;
            }
            input.focus();
        }
    });

    minimizeBtn.addEventListener('click', () => {
        isOpen = false;
        window_.style.display = 'none';
        iconOpen.style.display = 'block';
        iconClose.style.display = 'none';
        toggle.classList.remove('active');
    });

    // ---- Input Handling ----
    input.addEventListener('input', () => {
        sendBtn.disabled = !input.value.trim() || isLoading;
        autoResize();
    });

    input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            if (!sendBtn.disabled) sendMessage();
        }
    });

    sendBtn.addEventListener('click', sendMessage);

    // ---- Quick Questions ----
    document.querySelectorAll('.quick-q').forEach(btn => {
        btn.addEventListener('click', () => {
            input.value = btn.dataset.question;
            sendBtn.disabled = false;
            sendMessage();
        });
    });

    // ---- Clear Chat ----
    clearBtn.addEventListener('click', async () => {
        if (!confirm('Clear all chat history?')) return;
        try {
            await fetch('/api/chat/history', { method: 'DELETE' });
            messages.innerHTML = getWelcomeHTML();
            reattachQuickQuestions();
        } catch (e) {
            console.error('Failed to clear chat:', e);
        }
    });

    // ---- Send Message ----
    async function sendMessage() {
        const text = input.value.trim();
        if (!text || isLoading) return;

        // Hide welcome if visible
        const welcome = messages.querySelector('.chatbot-welcome');
        if (welcome) welcome.remove();

        // Add user message
        appendMessage('user', text);
        input.value = '';
        autoResize();
        sendBtn.disabled = true;
        isLoading = true;

        // Show typing indicator
        const typingId = showTyping();

        try {
            const resp = await fetch('/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message: text })
            });

            const data = await resp.json();
            removeTyping(typingId);

            if (data.success) {
                appendMessage('assistant', data.response);
            } else {
                appendMessage('error', data.message || 'Something went wrong.');
            }
        } catch (err) {
            removeTyping(typingId);
            appendMessage('error', 'Cannot connect to server. Is the app running?');
        }

        isLoading = false;
        sendBtn.disabled = !input.value.trim();
    }

    // ---- Append Message to Chat ----
    function appendMessage(role, content) {
        const div = document.createElement('div');
        div.className = `chat-msg chat-msg-${role}`;

        const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

        if (role === 'error') {
            div.innerHTML = `
                <div class="msg-bubble msg-error">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" style="flex-shrink:0;">
                        <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="2"/>
                        <path d="M12 8V12M12 16H12.01" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
                    </svg>
                    <span>${escapeHtml(content)}</span>
                </div>`;
        } else {
            const avatar = role === 'assistant'
                ? '<div class="msg-avatar">🛡️</div>'
                : '';
            div.innerHTML = `
                ${avatar}
                <div class="msg-content">
                    <div class="msg-bubble msg-${role}">${role === 'assistant' ? formatMarkdown(content) : escapeHtml(content)}</div>
                    <div class="msg-time">${time}</div>
                </div>`;
        }

        messages.appendChild(div);
        scrollToBottom();
    }

    // ---- Typing Indicator ----
    function showTyping() {
        const id = 'typing-' + Date.now();
        const div = document.createElement('div');
        div.className = 'chat-msg chat-msg-assistant';
        div.id = id;
        div.innerHTML = `
            <div class="msg-avatar">🛡️</div>
            <div class="msg-content">
                <div class="msg-bubble msg-assistant typing-indicator">
                    <span class="dot"></span><span class="dot"></span><span class="dot"></span>
                </div>
            </div>`;
        messages.appendChild(div);
        scrollToBottom();
        return id;
    }

    function removeTyping(id) {
        const el = document.getElementById(id);
        if (el) el.remove();
    }

    // ---- Load Chat History ----
    async function loadHistory() {
        try {
            const resp = await fetch('/api/chat/history');
            const data = await resp.json();
            if (data.success && data.history.length > 0) {
                // Remove welcome
                const welcome = messages.querySelector('.chatbot-welcome');
                if (welcome) welcome.remove();

                data.history.forEach(msg => {
                    appendMessage(msg.role, msg.content);
                });
            }
        } catch (e) {
            console.error('Failed to load chat history:', e);
        }
    }

    // ---- Check Ollama Status ----
    async function checkStatus() {
        try {
            const resp = await fetch('/api/chat/status');
            const data = await resp.json();

            if (data.ollama_running && data.model_available) {
                statusDot.className = 'status-dot online';
                statusLabel.textContent = 'Online · ' + data.model_name;
            } else if (data.ollama_running) {
                statusDot.className = 'status-dot warning';
                statusLabel.textContent = 'Model not found';
            } else {
                statusDot.className = 'status-dot offline';
                statusLabel.textContent = 'Ollama offline';
            }
        } catch (e) {
            statusDot.className = 'status-dot offline';
            statusLabel.textContent = 'Disconnected';
        }
    }

    // ---- Utilities ----
    function scrollToBottom() {
        messages.scrollTop = messages.scrollHeight;
    }

    function autoResize() {
        input.style.height = 'auto';
        input.style.height = Math.min(input.scrollHeight, 120) + 'px';
    }

    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    function formatMarkdown(text) {
        // Basic markdown: bold, italic, code blocks, inline code, lists
        let html = escapeHtml(text);
        // Code blocks
        html = html.replace(/```([\s\S]*?)```/g, '<pre><code>$1</code></pre>');
        // Inline code
        html = html.replace(/`([^`]+)`/g, '<code>$1</code>');
        // Bold
        html = html.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
        // Italic
        html = html.replace(/\*(.+?)\*/g, '<em>$1</em>');
        // Bullet lists
        html = html.replace(/^[•\-]\s+(.+)$/gm, '<li>$1</li>');
        html = html.replace(/(<li>.*<\/li>)/gs, '<ul>$1</ul>');
        // Line breaks
        html = html.replace(/\n/g, '<br>');
        return html;
    }

    function getWelcomeHTML() {
        return `
            <div class="chatbot-welcome">
                <div class="welcome-icon">🛡️</div>
                <h4>CyberGuard AI</h4>
                <p>Your local cybersecurity assistant. Ask me about AI threats, analysis results, or security best practices.</p>
                <div class="quick-questions">
                    <button class="quick-q" data-question="What are deepfake voice attacks?">🎤 Deepfake voices</button>
                    <button class="quick-q" data-question="How do AI phishing emails work?">📧 AI phishing</button>
                    <button class="quick-q" data-question="How to protect against AI-generated scams?">🔒 Protection tips</button>
                    <button class="quick-q" data-question="Explain my recent analysis results">📊 My results</button>
                </div>
            </div>`;
    }

    function reattachQuickQuestions() {
        document.querySelectorAll('.quick-q').forEach(btn => {
            btn.addEventListener('click', () => {
                input.value = btn.dataset.question;
                sendBtn.disabled = false;
                sendMessage();
            });
        });
    }

    // Initial status check (runs even when chat is closed)
    checkStatus();
    // Recheck every 30 seconds
    setInterval(checkStatus, 30000);
});
