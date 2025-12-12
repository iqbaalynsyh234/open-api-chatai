
const chatForm = document.getElementById('chat-form');
const userInput = document.getElementById('user-input');
const chatContainer = document.getElementById('chat-container');
const welcomeScreen = document.getElementById('welcome-screen');
const sendBtn = document.getElementById('send-btn');

let isGenerating = false;

// Auto-resize textarea
userInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleSubmit();
    }
});

chatForm.addEventListener('submit', (e) => {
    e.preventDefault();
    handleSubmit();
});

async function handleSubmit() {
    const message = userInput.value.trim();
    if (!message || isGenerating) return;

    // UI Updates
    if (welcomeScreen) welcomeScreen.style.display = 'none';
    addMessage('user', message);
    userInput.value = '';
    userInput.style.height = 'auto';
    isGenerating = true;
    sendBtn.disabled = true;

    // Loading indicator
    const loadingId = addLoadingIndicator();

    try {
        const response = await fetch('/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message })
        });

        const data = await response.json();

        if (response.ok) {
            removeMessage(loadingId);
            addMessage('ai', data.reply);
        } else {
            throw new Error(data.error || 'Failed to get response');
        }
    } catch (error) {
        removeMessage(loadingId);
        showToast(error.message, 'error');
        console.error(error);
    } finally {
        isGenerating = false;
        sendBtn.disabled = false;
        userInput.focus();
    }
}

function addMessage(role, text) {
    const div = document.createElement('div');
    div.className = `flex w-full ${role === 'user' ? 'justify-end' : 'justify-start'}`;

    // Markdown parsing for AI
    const content = role === 'ai' ? marked.parse(text) : text.replace(/\n/g, '<br>');

    const avatar = role === 'ai'
        ? `<div class="w-8 h-8 rounded-full bg-white flex items-center justify-center shrink-0 mr-3">
             <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="black" class="w-5 h-5">
                <path stroke-linecap="round" stroke-linejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456zM16.894 20.567L16.5 21.75l-.394-1.183a2.25 2.25 0 00-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 001.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 001.423 1.423l1.183.394-1.183.394a2.25 2.25 0 00-1.423 1.423z"/>
             </svg>
           </div>`
        : '';

    div.innerHTML = `
        <div class="flex max-w-[85%] md:max-w-[75%] ${role === 'user' ? 'flex-row-reverse' : 'flex-row'}">
            ${role === 'ai' ? avatar : ''}
            <div class="px-4 py-3 rounded-2xl ${role === 'user' ? 'bg-zinc-800 text-white' : 'text-zinc-100'}">
                <div class="prose prose-invert prose-sm max-w-none leading-relaxed">
                    ${content}
                </div>
            </div>
        </div>
    `;

    chatContainer.appendChild(div);
    scrollToBottom();
}

function addLoadingIndicator() {
    const id = 'loading-' + Date.now();
    const div = document.createElement('div');
    div.id = id;
    div.className = 'flex w-full justify-start';
    div.innerHTML = `
        <div class="flex max-w-[85%]">
            <div class="w-8 h-8 rounded-full bg-white flex items-center justify-center shrink-0 mr-3 animate-pulse">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="black" class="w-5 h-5">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z" />
                </svg>
            </div>
            <div class="px-4 py-3">
                <div class="flex space-x-2">
                    <div class="w-2 h-2 bg-zinc-500 rounded-full animate-bounce"></div>
                    <div class="w-2 h-2 bg-zinc-500 rounded-full animate-bounce delay-75"></div>
                    <div class="w-2 h-2 bg-zinc-500 rounded-full animate-bounce delay-150"></div>
                </div>
            </div>
        </div>
    `;
    chatContainer.appendChild(div);
    scrollToBottom();
    return id;
}

function removeMessage(id) {
    const el = document.getElementById(id);
    if (el) el.remove();
}

function scrollToBottom() {
    chatContainer.scrollTop = chatContainer.scrollHeight;
}

function showToast(message, type = 'info') {
    Toastify({
        text: message,
        duration: 3000,
        gravity: "top", // `top` or `bottom`
        position: "center", // `left`, `center` or `right`
        stopOnFocus: true, // Prevents dismissing of toast on hover
        style: {
            background: type === 'error' ? "#ef4444" : "#10b981",
            borderRadius: "8px",
        },
    }).showToast();
}
