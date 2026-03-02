#!/usr/bin/env node

/**
 * clear-junk CLI
 * A CLI tool to clean up junk folders in Node.js projects
 */

const { program } = require('commander');
const pkg = require('../package.json');
const { run } = require('../lib/app');

program
  .name('clear-junk')
  .description('🧹 Clean up junk folders (node_modules, dist, build, .next, .cache, ...)')
  .version(pkg.version, '-v, --version', 'Show version number')
  .option('-d, --deep', 'Enable deep scan mode across all sub-projects')
  .option('-y, --yes', 'Auto-confirm deletion (skip prompts)')
  .option('--dry-run', 'Scan and display results without deleting anything')
  .option('--depth <number>', 'Max scan depth for deep scan mode', '3')
  .option('-p, --path <path>', 'Target directory to scan (default: current directory)')
  .option('--ignore <folders>', 'Comma-separated list of folders to ignore')
  .helpOption('-h, --help', 'Show help');

program.parse(process.argv);

const opts = program.opts();

run({
  deep: opts.deep || false,
  yes: opts.yes || false,
  dryRun: opts.dryRun || false,
  depth: parseInt(opts.depth, 10) || 3,
  targetPath: opts.path || process.cwd(),
  ignore: opts.ignore ? opts.ignore.split(',').map(s => s.trim()) : [],
});
