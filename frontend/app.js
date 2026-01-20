// API Configuration
const API_URL = 'https://arch-linux-assistant.yousseftarekali04.workers.dev';

// State
let sessionId = localStorage.getItem('archAssistantSession');
let isLoading = false;

// DOM Elements
const chatContainer = document.getElementById('chat-container');
const messagesContainer = document.getElementById('messages');
const welcomeMessage = document.getElementById('welcome-message');
const chatForm = document.getElementById('chat-form');
const messageInput = document.getElementById('message-input');
const sendBtn = document.getElementById('send-btn');
const themeToggle = document.getElementById('theme-toggle');
const newChatBtn = document.getElementById('new-chat-btn');
const suggestions = document.querySelectorAll('.suggestion');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initEventListeners();
  autoResizeTextarea();
  
  // Load existing conversation if sessionId exists
  if (sessionId) {
    loadConversationHistory();
  }
});

// Theme Management
function initTheme() {
  const savedTheme = localStorage.getItem('theme') || 'dark';
  document.documentElement.setAttribute('data-theme', savedTheme);
}

function toggleTheme() {
  const currentTheme = document.documentElement.getAttribute('data-theme');
  const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', newTheme);
  localStorage.setItem('theme', newTheme);
}

// Event Listeners
function initEventListeners() {
  // Theme toggle
  themeToggle.addEventListener('click', toggleTheme);
  
  // New chat
  newChatBtn.addEventListener('click', startNewChat);
  
  // Form submission
  chatForm.addEventListener('submit', handleSubmit);
  
  // Input changes
  messageInput.addEventListener('input', handleInputChange);
  
  // Enter to send (Shift+Enter for new line)
  messageInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (!sendBtn.disabled && !isLoading) {
        handleSubmit(e);
      }
    }
  });
  
  // Suggestion clicks
  suggestions.forEach(btn => {
    btn.addEventListener('click', () => {
      const message = btn.getAttribute('data-message');
      messageInput.value = message;
      handleInputChange();
      handleSubmit(new Event('submit'));
    });
  });
}

// Auto-resize textarea
function autoResizeTextarea() {
  messageInput.addEventListener('input', () => {
    messageInput.style.height = 'auto';
    messageInput.style.height = Math.min(messageInput.scrollHeight, 150) + 'px';
  });
}

// Handle input changes
function handleInputChange() {
  const hasContent = messageInput.value.trim().length > 0;
  sendBtn.disabled = !hasContent || isLoading;
}

// Start new chat
function startNewChat() {
  sessionId = null;
  localStorage.removeItem('archAssistantSession');
  messagesContainer.innerHTML = '';
  welcomeMessage.classList.remove('hidden');
  messageInput.value = '';
  messageInput.style.height = 'auto';
  handleInputChange();
  messageInput.focus();
}

// Load conversation history
async function loadConversationHistory() {
  if (!sessionId) return;
  
  try {
    const response = await fetch(`${API_URL}/api/history?sessionId=${sessionId}`);
    const data = await response.json();
    
    if (data.messages && data.messages.length > 0) {
      welcomeMessage.classList.add('hidden');
      data.messages.forEach(msg => {
        appendMessage(msg.role, msg.content, false);
      });
      scrollToBottom();
    }
  } catch (error) {
    console.error('Failed to load history:', error);
  }
}

// Handle form submission
async function handleSubmit(e) {
  e.preventDefault();
  
  const message = messageInput.value.trim();
  if (!message || isLoading) return;
  
  // Hide welcome message
  welcomeMessage.classList.add('hidden');
  
  // Add user message
  appendMessage('user', message);
  
  // Clear input
  messageInput.value = '';
  messageInput.style.height = 'auto';
  handleInputChange();
  
  // Show loading
  setLoading(true);
  const loadingMessage = appendLoadingMessage();
  
  try {
    const response = await fetch(`${API_URL}/api/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message,
        sessionId,
      }),
    });
    
    if (!response.ok) {
      throw new Error('Failed to get response');
    }
    
    const data = await response.json();
    
    // Save session ID
    if (!sessionId && data.sessionId) {
      sessionId = data.sessionId;
      localStorage.setItem('archAssistantSession', sessionId);
    }
    
    // Remove loading message
    loadingMessage.remove();
    
    // Add assistant response
    appendMessage('assistant', data.response);
    
  } catch (error) {
    console.error('Chat error:', error);
    loadingMessage.remove();
    appendMessage('assistant', 'Sorry, I encountered an error. Please try again.');
  } finally {
    setLoading(false);
  }
}

// Set loading state
function setLoading(loading) {
  isLoading = loading;
  chatForm.classList.toggle('loading', loading);
  handleInputChange();
}

// Append message to chat
function appendMessage(role, content, animate = true) {
  const messageDiv = document.createElement('div');
  messageDiv.className = `message ${role}`;
  if (!animate) {
    messageDiv.style.animation = 'none';
  }
  
  const avatar = document.createElement('div');
  avatar.className = 'avatar';
  
  if (role === 'user') {
    avatar.innerHTML = `
      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
        <circle cx="12" cy="7" r="4"/>
      </svg>
    `;
  } else {
    // Arch Linux logo for assistant
    avatar.innerHTML = `
      <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
        <path d="M50 5 C45 20, 35 40, 20 80 C30 70, 40 65, 50 60 C60 65, 70 70, 80 80 C65 40, 55 20, 50 5 Z" fill="currentColor"/>
      </svg>
    `;
  }
  
  const contentDiv = document.createElement('div');
  contentDiv.className = 'message-content';
  contentDiv.innerHTML = role === 'assistant' ? parseMarkdown(content) : escapeHtml(content);
  
  messageDiv.appendChild(avatar);
  messageDiv.appendChild(contentDiv);
  messagesContainer.appendChild(messageDiv);
  
  scrollToBottom();
  
  return messageDiv;
}

// Append loading message
function appendLoadingMessage() {
  const messageDiv = document.createElement('div');
  messageDiv.className = 'message assistant';
  
  const avatar = document.createElement('div');
  avatar.className = 'avatar';
  avatar.innerHTML = `
    <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
      <path d="M50 5 C45 20, 35 40, 20 80 C30 70, 40 65, 50 60 C60 65, 70 70, 80 80 C65 40, 55 20, 50 5 Z" fill="currentColor"/>
    </svg>
  `;
  
  const contentDiv = document.createElement('div');
  contentDiv.className = 'message-content';
  contentDiv.innerHTML = `
    <div class="typing-indicator">
      <span></span>
      <span></span>
      <span></span>
    </div>
  `;
  
  messageDiv.appendChild(avatar);
  messageDiv.appendChild(contentDiv);
  messagesContainer.appendChild(messageDiv);
  
  scrollToBottom();
  
  return messageDiv;
}

// Scroll to bottom of chat
function scrollToBottom() {
  chatContainer.scrollTop = chatContainer.scrollHeight;
}

// Simple markdown parser
function parseMarkdown(text) {
  // Escape HTML first
  let html = escapeHtml(text);
  
  // Code blocks (```code```)
  html = html.replace(/```(\w+)?\n([\s\S]*?)```/g, (match, lang, code) => {
    return `<pre><code class="language-${lang || ''}">${code.trim()}</code></pre>`;
  });
  
  // Inline code (`code`)
  html = html.replace(/`([^`]+)`/g, '<code>$1</code>');
  
  // Bold (**text** or __text__)
  html = html.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  html = html.replace(/__([^_]+)__/g, '<strong>$1</strong>');
  
  // Italic (*text* or _text_)
  html = html.replace(/\*([^*]+)\*/g, '<em>$1</em>');
  html = html.replace(/_([^_]+)_/g, '<em>$1</em>');
  
  // Headers (### text)
  html = html.replace(/^#### (.+)$/gm, '<h4>$1</h4>');
  html = html.replace(/^### (.+)$/gm, '<h3>$1</h3>');
  html = html.replace(/^## (.+)$/gm, '<h2>$1</h2>');
  html = html.replace(/^# (.+)$/gm, '<h1>$1</h1>');
  
  // Links [text](url)
  html = html.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
  
  // Unordered lists
  html = html.replace(/^\* (.+)$/gm, '<li>$1</li>');
  html = html.replace(/^- (.+)$/gm, '<li>$1</li>');
  html = html.replace(/(<li>.*<\/li>\n?)+/g, '<ul>$&</ul>');
  
  // Ordered lists
  html = html.replace(/^\d+\. (.+)$/gm, '<li>$1</li>');
  
  // Line breaks and paragraphs
  html = html.replace(/\n\n/g, '</p><p>');
  html = html.replace(/\n/g, '<br>');
  
  // Wrap in paragraph if not already wrapped
  if (!html.startsWith('<h') && !html.startsWith('<ul') && !html.startsWith('<ol') && !html.startsWith('<pre')) {
    html = `<p>${html}</p>`;
  }
  
  // Clean up empty paragraphs
  html = html.replace(/<p><\/p>/g, '');
  html = html.replace(/<p>(<h[1-4]>)/g, '$1');
  html = html.replace(/(<\/h[1-4]>)<\/p>/g, '$1');
  html = html.replace(/<p>(<ul>)/g, '$1');
  html = html.replace(/(<\/ul>)<\/p>/g, '$1');
  html = html.replace(/<p>(<pre>)/g, '$1');
  html = html.replace(/(<\/pre>)<\/p>/g, '$1');
  html = html.replace(/<br><\/p>/g, '</p>');
  html = html.replace(/<p><br>/g, '<p>');
  
  return html;
}

// Escape HTML
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}
