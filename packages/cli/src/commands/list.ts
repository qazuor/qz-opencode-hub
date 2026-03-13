import { hubClient } from '../hub-client.js';

export async function listCommand() {
  console.log('📋 OpenCode Instances & Sessions\n');
  
  try {
    const result = await hubClient.listInstances();
    
    if (!result.success) {
      console.error('Error:', result.error);
      process.exit(1);
    }
    
    const instances = result.data;
    
    if (instances.length === 0) {
      console.log('No running instances.');
      console.log('\nStart one with: qz-opencode up <project>');
      return;
    }
    
    instances.forEach((instance: any) => {
      const statusIcon = instance.status === 'running' ? '●' : '○';
      const statusColor = instance.status === 'running' ? '\x1b[32m' : '\x1b[0m';
      
      console.log(`${statusColor}${statusIcon}\x1b[0m ${instance.alias}`);
      console.log(`  └─ Port: ${instance.port} | Status: ${instance.status}`);
      
      if (instance.sessions && instance.sessions.length > 0) {
        instance.sessions.forEach((session: any) => {
          const sessionIcon = session.status === 'active' ? '▸' : '○';
          const sessionColor = session.status === 'active' ? '\x1b[33m' : '\x1b[0m';
          console.log(`     ${sessionColor}${sessionIcon}\x1b[0m ${session.name} (${session.status})`);
        });
      } else {
        console.log(`     (no sessions)`);
      }
      console.log('');
    });
    
    console.log('Commands:');
    console.log('  qz-opencode attach [project]  Attach to a session');
    console.log('  qz-opencode down <project>   Stop an instance');
    
  } catch (error: any) {
    console.error('❌ Error:', error.message);
    
    if (error.code === 'ECONNREFUSED') {
      console.log('\n💡 Is the Hub server running?');
      console.log('   Start it with: npm run dev --workspace=@qz-opencode-hub/hub');
    }
    
    process.exit(1);
  }
}
