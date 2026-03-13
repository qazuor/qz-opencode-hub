#!/usr/bin/env node

import { Command } from 'commander';
import { upCommand } from './commands/up.js';
import { downCommand } from './commands/down.js';
import { listCommand } from './commands/list.js';
import { attachCommand } from './commands/attach.js';
import { openCommand } from './commands/open.js';
import { recoverCommand } from './commands/recover.js';
import { pruneCommand } from './commands/prune.js';
import { cleanupCommand } from './commands/cleanup.js';
import { doctorCommand } from './commands/doctor.js';

const program = new Command();

program
  .name('qz-opencode')
  .description('QZ OpenCode Remote - Control OpenCode sessions from CLI and mobile')
  .version('1.0.0');

// Commands
program
  .command('up [project]')
  .description('Start OpenCode server for a project')
  .option('-s, --session <name>', 'Session name')
  .option('-p, --port <port>', 'Port to use')
  .action(upCommand);

program
  .command('down [project]')
  .description('Stop OpenCode server for a project')
  .action(downCommand);

program
  .command('list')
  .description('List all running instances and sessions')
  .action(listCommand);

program
  .command('attach [project]')
  .description('Attach to an existing session')
  .option('-s, --session <name>', 'Session name')
  .action(attachCommand);

program
  .command('open')
  .description('Open the PWA in your browser')
  .action(openCommand);

program
  .command('recover')
  .description('Recover sessions after system restart')
  .action(recoverCommand);

program
  .command('prune')
  .description('Archive old sessions')
  .action(pruneCommand);

program
  .command('cleanup')
  .description('Clean up broken metadata')
  .action(cleanupCommand);

program
  .command('doctor')
  .description('Check system health')
  .action(doctorCommand);

// Parse arguments
program.parse();
