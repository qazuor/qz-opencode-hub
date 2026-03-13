import { hubClient } from '../hub-client.js';
import { spawn } from 'child_process';
import inquirer from 'inquirer';

interface AttachOptions {
  session?: string;
}

export async function attachCommand(project?: string, options: AttachOptions = {}) {
  console.log('🔗 Attaching to session...\n');
  
  try {
    // Get all instances and sessions
    const result = await hubClient.listInstances();
    
    if (!result.success || result.data.length === 0) {
      console.log('No running instances found.');
      console.log('Start one with: qz-opencode up <project>');
      process.exit(1);
    }
    
    const instances = result.data;
    let targetInstance: any = null;
    let targetSession: any = null;
    
    // Build selection options
    const sessionOptions: { name: string; value: { instance: any; session: any } }[] = [];
    
    instances.forEach((instance: any) => {
      if (instance.sessions) {
        instance.sessions.forEach((session: any) => {
          sessionOptions.push({
            name: `${instance.alias} / ${session.name}`,
            value: { instance, session }
          });
        });
      }
    });
    
    if (sessionOptions.length === 0) {
      console.log('No active sessions found.');
      process.exit(1);
    }
    
    // Determine target
    if (project && options.session) {
      // Full project/session specified
      const match = sessionOptions.find(
        opt => opt.value.instance.alias === project && opt.value.session.name === options.session
      );
      if (match) {
        targetInstance = match.value.instance;
        targetSession = match.value.session;
      } else {
        console.error(`❌ Session "${project}/${options.session}" not found.`);
        process.exit(1);
      }
    } else if (project) {
      // Just project specified
      const matches = sessionOptions.filter(opt => opt.value.instance.alias === project);
      if (matches.length === 0) {
        console.error(`❌ No sessions found for project "${project}".`);
        process.exit(1);
      } else if (matches.length === 1) {
        targetInstance = matches[0].value.instance;
        targetSession = matches[0].value.session;
      } else {
        // Multiple sessions, ask user
        const { selection } = await inquirer.prompt([
          {
            type: 'list',
            name: 'selection',
            message: 'Select session:',
            choices: matches.map(m => ({
              name: m.name,
              value: m.value
            }))
          }
        ]);
        targetInstance = selection.instance;
        targetSession = selection.session;
      }
    } else if (sessionOptions.length === 1) {
      // Only one session, use it
      targetInstance = sessionOptions[0].value.instance;
      targetSession = sessionOptions[0].value.session;
    } else {
      // Multiple sessions, ask user
      const { selection } = await inquirer.prompt([
        {
          type: 'list',
          name: 'selection',
          message: 'Select session:',
          choices: sessionOptions
        }
      ]);
      targetInstance = selection.instance;
      targetSession = selection.session;
    }
    
    // Attach using opencode CLI
    const opencodeUrl = `http://localhost:${targetInstance.port}`;
    console.log(`📎 Attaching to ${targetInstance.alias}/${targetSession.name}`);
    console.log(`   URL: ${opencodeUrl}\n`);
    
    // Spawn opencode attach
    const child = spawn('opencode', ['attach', opencodeUrl], {
      stdio: 'inherit',
      shell: true,
    });
    
    child.on('exit', (code) => {
      process.exit(code || 0);
    });
    
  } catch (error: any) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}
