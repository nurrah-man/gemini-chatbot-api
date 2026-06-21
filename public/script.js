// DOM Elements
const form = document.getElementById('chat-form');
const input = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');

// Conversation history to track messages
let conversationHistory = [];

// Form submission handler
form.addEventListener('submit', async (e) => {
  e.preventDefault();

  const userMessage = input.value.trim();
  if (!userMessage) return;

  // Clear input field
  input.value = '';

  // Add user message to chat and conversation history
  appendMessage('user', userMessage);
  conversationHistory.push({
    role: 'user',
    text: userMessage
  });

  // Show loading animation placeholder
  const thinkingMessage = appendMessage('bot', '', true);
  thinkingMessage.innerHTML = '<div class="loading-spinner"></div>';

  try {
    // Send POST request to backend
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        conversation: conversationHistory
      })
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const data = await response.json();
    const aiResponse = data.result;

    if (!aiResponse) {
      throw new Error('No result in response');
    }

    // Replace loading animation with actual AI response (formatted markdown)
    thinkingMessage.innerHTML = formatMarkdown(aiResponse);

    // Add AI response to conversation history
    conversationHistory.push({
      role: 'model',
      text: aiResponse
    });
  } catch (error) {
    console.error('Error:', error);

    // Replace "Thinking..." with error message
    const errorMessage = error.message.includes('HTTP')
      ? 'Failed to get response from server.'
      : 'Sorry, no response received.';

    thinkingMessage.textContent = errorMessage;
  }
});

/**
 * Converts markdown-like text to HTML
 * @param {string} text - Raw markdown text
 * @returns {string} HTML formatted text
 */
function formatMarkdown(text) {
  let html = text;

  // Convert headers: # Title, ## Subtitle, etc.
  html = html.replace(/^### (.*?)$/gm, '<h3>$1</h3>');
  html = html.replace(/^## (.*?)$/gm, '<h2>$1</h2>');
  html = html.replace(/^# (.*?)$/gm, '<h1>$1</h1>');

  // Convert bold: **text** or __text__
  html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
  html = html.replace(/__(.*?)__/g, '<strong>$1</strong>');

  // Convert italic: *text* or _text_
  html = html.replace(/\*(.*?)\*/g, '<em>$1</em>');
  html = html.replace(/_(.*?)_/g, '<em>$1</em>');

  // Convert horizontal line: ---
  html = html.replace(/^---+$/gm, '<hr/>');

  // Convert line breaks
  html = html.replace(/\n/g, '<br/>');

  // Convert unordered lists: - item or * item
  html = html.replace(/(?:^|\n)[-*] (.*?)(?=\n|$)/g, '<li>$1</li>');
  html = html.replace(/(<li>.*?<\/li>)/s, '<ul>$1</ul>');
  html = html.replace(/<\/li>\n<li>/g, '</li><li>');
  html = html.replace(/<\/ul>\n<ul>/g, '');

  return html;
}

/**
 * Appends a message to the chat box
 * @param {string} sender - 'user' or 'bot'
 * @param {string} text - Message text
 * @param {boolean} isTemporary - If true, returns the element for later update
 * @returns {HTMLElement} The message element
 */
function appendMessage(sender, text, isTemporary = false) {
  const msg = document.createElement('div');
  msg.classList.add('message', sender);
  msg.textContent = text;
  chatBox.appendChild(msg);
  chatBox.scrollTop = chatBox.scrollHeight;
  return msg;
}
