/**
 * Simple API test script for the Arch Linux Assistant
 * Run with: node test-api.js
 * 
 * Make sure to update the API_URL to your deployed worker URL
 * or use http://localhost:8787 for local testing with `npm run dev`
 */

const API_URL = process.env.API_URL || 'http://localhost:8787';

async function testHealthCheck() {
  console.log('\n🏥 Testing health check...');
  try {
    const response = await fetch(`${API_URL}/health`);
    const data = await response.json();
    console.log('✅ Health check:', data);
    return true;
  } catch (error) {
    console.error('❌ Health check failed:', error.message);
    return false;
  }
}

async function testChat(message, sessionId = null) {
  console.log(`\n💬 Testing chat: "${message}"`);
  try {
    const body = { message };
    if (sessionId) body.sessionId = sessionId;

    const response = await fetch(`${API_URL}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const error = await response.json();
      console.error('❌ Chat failed:', error);
      return null;
    }

    const data = await response.json();
    console.log('✅ Response received');
    console.log('📝 Session ID:', data.sessionId);
    console.log('🤖 Assistant:', data.response);
    return data;
  } catch (error) {
    console.error('❌ Chat failed:', error.message);
    return null;
  }
}

async function testConversationMemory() {
  console.log('\n🧠 Testing conversation memory...');
  
  // First message
  const first = await testChat('What is pacman?');
  if (!first) return false;

  // Follow-up using same session (should remember context)
  const second = await testChat('How do I update all packages with it?', first.sessionId);
  if (!second) return false;

  // Check history
  console.log('\n📜 Testing history retrieval...');
  try {
    const response = await fetch(`${API_URL}/api/history?sessionId=${first.sessionId}`);
    const data = await response.json();
    console.log('✅ History retrieved:', data.messages.length, 'messages');
    return true;
  } catch (error) {
    console.error('❌ History retrieval failed:', error.message);
    return false;
  }
}

async function testArchLinuxQuestions() {
  console.log('\n🐧 Testing Arch Linux specific questions...');
  
  const questions = [
    'How do I install yay AUR helper?',
    'What is the difference between systemctl enable and systemctl start?',
    'How do I fix "unable to lock database" error in pacman?',
  ];

  for (const question of questions) {
    await testChat(question);
    console.log('---');
  }
}

async function runAllTests() {
  console.log('🚀 Starting Arch Linux Assistant API Tests');
  console.log(`📡 API URL: ${API_URL}`);
  console.log('='.repeat(50));

  const healthOk = await testHealthCheck();
  if (!healthOk) {
    console.log('\n⚠️  Server not responding. Make sure to run `npm run dev` first.');
    return;
  }

  await testChat('Hello! Can you help me with Arch Linux?');
  await testConversationMemory();
  
  // Uncomment to test more questions (uses more API credits)
  // await testArchLinuxQuestions();

  console.log('\n' + '='.repeat(50));
  console.log('✅ All tests completed!');
}

runAllTests();
