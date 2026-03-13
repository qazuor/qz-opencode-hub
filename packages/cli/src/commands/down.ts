import { hubClient } from '../hub-client.js';

export async function downCommand(project?: string) {
  console.log('🛑 Stopping OpenCode instance...\n');
  
  // Get all instances
  const result = await hubClient.listInstances();
  
  if (!result.success || result.data.length === 0) {
    console.log('No running instances found.');
    return;
  }
  
  // Find matching instance
  const instances = result.data;
  let targetInstance = null;
  
  if (project) {
    targetInstance = instances.find((i: any) => i.alias === project);
    if (!targetInstance) {
      console.error(`❌ Instance "${project}" not found.`);
      process.exit(1);
    }
  } else if (instances.length === 1) {
    targetInstance = instances[0];
  } else {
    console.log('Multiple instances running. Please specify:\n');
    instances.forEach((i: any, idx: number) => {
      console.log(`  ${idx + 1}. ${i.alias} (${i.sessions?.length || 0} sessions)`);
    });
    console.log('\nUsage: qz-opencode down <project>');
    process.exit(1);
  }
  
  try {
    await hubClient.deleteInstance(targetInstance.id);
    console.log(`✅ Instance "${targetInstance.alias}" stopped.`);
  } catch (error: any) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}
