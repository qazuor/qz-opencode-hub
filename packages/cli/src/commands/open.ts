import open from 'open';

const PWA_URL = process.env.PWA_URL || 'http://localhost:5173';

export async function openCommand() {
  console.log('🌐 Opening PWA...\n');
  
  try {
    await open(PWA_URL);
    console.log(`✅ Opened ${PWA_URL} in your browser.`);
  } catch (error: any) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}
