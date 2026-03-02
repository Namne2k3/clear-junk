/**
 * UI Module
 * Handles terminal display, prompts, and user interaction
 */

const chalk = require('chalk');
const ora = require('ora');
const inquirer = require('inquirer');
const { JUNK_CONFIG } = require('./config');
const { formatSize } = require('./scanner');

// ASCII Art Banner
const BANNER = `
${chalk.cyan.bold('╔══════════════════════════════════════════╗')}
${chalk.cyan.bold('║')}  ${chalk.white.bold('🧹 CLEAR-JUNK CLI')}                       ${chalk.cyan.bold('║')}
${chalk.cyan.bold('║')}  ${chalk.gray('Clean up junk folders in your projects')}  ${chalk.cyan.bold('║')}
${chalk.cyan.bold('╚══════════════════════════════════════════╝')}
`;

/**
 * Display the welcome banner
 */
function showBanner() {
  console.log(BANNER);
}

/**
 * Create a loading spinner
 * @param {string} message - Spinner text
 * @returns {object} ora spinner instance
 */
function createSpinner(message) {
  return ora({
    text: message,
    spinner: 'dots12',
    color: 'cyan',
  });
}

/**
 * Display the scan results table
 * @param {Array} items - List of found folders with sizes
 */
function showResultsTable(items) {
  console.log('');
  console.log(chalk.bold.underline('  📋 Scan Results:'));
  console.log('');

  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    const config = JUNK_CONFIG[item.name] || { color: 'white', desc: '❓ Unknown' };
    const colorFn = chalk[config.color] || chalk.white;

    const index = chalk.gray(`  ${String(i + 1).padStart(2, ' ')}.`);
    const name = colorFn.bold(item.name);
    const relPath = chalk.gray(` (${item.relativePath})`);
    const size = item.size ? chalk.yellow(` [${formatSize(item.size)}]`) : '';

    console.log(`${index} ${config.desc} ${name}${relPath}${size}`);
  }

  console.log('');
}

/**
 * Prompt user to choose scan mode
 * @returns {Promise<string>} Mode: 'local' or 'deep'
 */
async function promptMode() {
  const { mode } = await inquirer.prompt([{
    type: 'list',
    name: 'mode',
    message: chalk.bold('How would you like to clean up?'),
    choices: [
      {
        name: `${chalk.green('⚡')} Clean current directory ${chalk.gray('(Quick)')}`,
        value: 'local',
      },
      {
        name: `${chalk.yellow('🔍')} Deep scan all sub-projects ${chalk.gray('(Deep Scan)')}`,
        value: 'deep',
      },
    ],
  }]);

  return mode;
}

/**
 * Prompt user to select folders for deletion
 * @param {Array} items - List of found folders
 * @returns {Promise<Array>} Selected folders
 */
async function promptSelectFolders(items) {
  const { selected } = await inquirer.prompt([{
    type: 'checkbox',
    name: 'selected',
    message: chalk.bold(`Found ${chalk.yellow(items.length)} folder(s). Select which to delete:`),
    choices: items.map(item => {
      const config = JUNK_CONFIG[item.name] || { color: 'white' };
      const colorFn = chalk[config.color] || chalk.white;
      const size = item.size ? chalk.yellow(` [${formatSize(item.size)}]`) : '';

      return {
        name: `${colorFn(item.relativePath)}${size}`,
        value: item,
        checked: true,
      };
    }),
    pageSize: 20,
  }]);

  return selected;
}

/**
 * Prompt for final deletion confirmation
 * @param {number} count - Number of folders to delete
 * @param {number} totalSize - Total size to be freed
 * @returns {Promise<boolean>} Confirmation result
 */
async function promptConfirm(count, totalSize) {
  const { confirm } = await inquirer.prompt([{
    type: 'confirm',
    name: 'confirm',
    message: chalk.bold.red(
      `⚠️  Confirm deletion of ${count} folder(s) (${formatSize(totalSize)})?`
    ),
    default: false,
  }]);

  return confirm;
}

/**
 * Display final summary report
 * @param {number} deletedCount - Number of folders deleted
 * @param {number} freedSpace - Space freed in bytes
 * @param {number} errorCount - Number of failed deletions
 */
function showReport(deletedCount, freedSpace, errorCount) {
  console.log('');
  console.log(chalk.cyan.bold('═══════════════════════════════════════════'));
  console.log(chalk.bold.green(`  🎉 DONE!`));
  console.log(chalk.white(`  📂 Deleted: ${chalk.bold(deletedCount)} folder(s)`));
  console.log(chalk.white(`  💾 Freed:   ${chalk.bold.yellow(formatSize(freedSpace))}`));

  if (errorCount > 0) {
    console.log(chalk.red(`  ⚠️  Errors:  ${errorCount} folder(s) could not be deleted`));
  }

  console.log(chalk.cyan.bold('═══════════════════════════════════════════'));
  console.log('');
}

/**
 * Display dry-run summary
 * @param {Array} items - List of found folders
 * @param {number} totalSize - Total size
 */
function showDryRun(items, totalSize) {
  console.log('');
  console.log(chalk.yellow.bold('═══════════════════════════════════════════'));
  console.log(chalk.yellow.bold('  🔍 PREVIEW MODE (DRY RUN)'));
  console.log(chalk.white(`  📂 Found:     ${chalk.bold(items.length)} junk folder(s)`));
  console.log(chalk.white(`  💾 Can free:  ${chalk.bold.yellow(formatSize(totalSize))}`));
  console.log(chalk.yellow.bold('═══════════════════════════════════════════'));
  console.log(chalk.gray('  Tip: Remove --dry-run to actually delete.'));
  console.log('');
}

module.exports = {
  showBanner,
  createSpinner,
  showResultsTable,
  promptMode,
  promptSelectFolders,
  promptConfirm,
  showReport,
  showDryRun,
};
