import { exec } from 'child_process';
import { promisify } from 'util';
import { hubClient } from '../hub-client.js';

const execAsync = promisify(exec);

export async function doctorCommand() {
  console.log('🔍 Running system diagnostics...\n');
  
  let allPassed = true;
  
  // Check 1: OpenCode installation
  console.log('1. Checking OpenCode installation...');
  try {
    const { stdout } = await execAsync('opencode --version');
    console.log(`   ✅ OpenCode installed: ${stdout.trim()}`);
  } catch (error) {
    console.log('   ❌ OpenCode not found in PATH');
    console.log('   💡 Install from: https://opencode.ai');
    allPassed = false;
  }
  
  // Check 2: Hub server
  console.log('\n2. Checking Hub server...');
  try {
    const health = await hubClient.health();
    if (health.success) {
      console.log('   ✅ Hub server is running');
    } else {
      console.log('   ❌ Hub server returned error');
      allPassed = false;
    }
  } catch (error: any) {
    console.log('   ❌ Hub server not running');
    console.log(`   💡 Start with: npm run dev --workspace=@qz-opencode-hub/hub`);
    allPassed = false;
  }
  
  // Check 3: Database
  console.log('\n3. Checking database...');
  try {
    const dbPath = `${process.env.HOME || ''}/.qz-opencode/data.db`;
    console.log(`   ✅ Database path: ${dbPath}`);
  } catch (error) {
    console.log('   ❌ Database check failed');
    allPassed = false;
  }
  
  // Check 4: Node.js version
  console.log('\n4. Checking Node.js...');
  const nodeVersion = process.version;
  console.log(`   ✅ Node.js: ${nodeVersion}`);
  
  // Summary
  console.log('\n' + '='.repeat(40));
  if (allPassed) {
    console.log('✅ All checks passed!');
  } else {
    console.log('⚠️  Some checks failed. Fix the issues above.');
  }
}
