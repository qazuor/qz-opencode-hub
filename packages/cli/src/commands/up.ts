import { hubClient } from '../hub-client.js';
import { join } from 'path';
import { cwd } from 'process';

interface UpOptions {
  session?: string;
  port?: number;
}

export async function upCommand(project?: string, options: UpOptions = {}) {
  console.log('🚀 Starting OpenCode instance...\n');
  
  // Resolve project from args or CWD
  const resolvedProject = project || resolveProjectFromCwd();
  
  if (!resolvedProject) {
    console.error('❌ Could not infer project. Please provide a project name.');
    console.log('   Usage: qz-opencode up <project>');
    process.exit(1);
  }
  
  const cwdPath = cwd();
  
  try {
    // Create instance via Hub API
    const result = await hubClient.createInstance(
      resolvedProject,
      cwdPath,
      options.session
    );
    
    if (!result.success) {
      console.error('❌ Failed to create instance:', result.error);
      process.exit(1);
    }
    
    const { instance, session } = result.data;
    
    console.log(`✅ Instance created:`);
    console.log(`   Project: ${instance.alias}`);
    console.log(`   Port: ${instance.port}`);
    console.log(`   Session: ${session?.name || 'default'}`);
    console.log(`   URL: http://localhost:${instance.port}`);
    console.log('');
    console.log('📝 Next steps:');
    console.log('   - Run: qz-opencode attach');
    console.log('   - Or open PWA: qz-opencode open');
    
  } catch (error: any) {
    console.error('❌ Error:', error.message);
    
    if (error.code === 'ECONNREFUSED') {
      console.log('\n💡 Is the Hub server running?');
      console.log('   Start it with: npm run dev --workspace=@qz-opencode-hub/hub');
    }
    
    process.exit(1);
  }
}

function resolveProjectFromCwd(): string | null {
  const cwdPath = cwd();
  const parts = cwdPath.split(/[/\\]/);
  const projectName = parts[parts.length - 1];
  
  if (projectName && projectName !== '' && projectName !== 'home') {
    return projectName;
  }
  
  return null;
}
