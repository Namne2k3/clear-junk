/**
 * Main Application Module
 * Orchestrates scanning, user interaction, and deletion
 */

const fs = require('fs-extra');
const path = require('path');
const chalk = require('chalk');
const {
  showBanner,
  createSpinner,
  showResultsTable,
  promptMode,
  promptSelectFolders,
  promptConfirm,
  showReport,
  showDryRun,
} = require('./ui');
const { scanLocal, scanDeep, getFolderSize, formatSize } = require('./scanner');

/**
 * Main entry point for the application
 * @param {object} options - CLI options
 * @param {boolean} options.deep - Enable deep scan mode
 * @param {boolean} options.yes - Auto-confirm deletion
 * @param {boolean} options.dryRun - Preview mode (no deletion)
 * @param {number} options.depth - Max scan depth
 * @param {string} options.targetPath - Directory to scan
 * @param {string[]} options.ignore - Folders to ignore
 */
async function run(options) {
  try {
    showBanner();

    const { deep, yes, dryRun, depth, targetPath, ignore } = options;

    // Verify target path exists
    if (!fs.existsSync(targetPath)) {
      console.log(chalk.red(`\n❌ Directory not found: ${targetPath}\n`));
      process.exit(1);
    }

    const resolvedPath = path.resolve(targetPath);
    console.log(chalk.gray(`  📂 Target: ${resolvedPath}`));

    if (dryRun) {
      console.log(chalk.yellow('  🔍 Mode: Dry Run (preview only)'));
    }

    console.log('');

    // Determine scan mode
    let mode = deep ? 'deep' : null;
    if (!mode && !yes) {
      mode = await promptMode();
    }
    if (!mode) mode = 'local';

    // Scan for junk folders
    const spinner = createSpinner(
      mode === 'deep'
        ? `Deep scanning (depth: ${depth})...`
        : 'Scanning current directory...'
    );
    spinner.start();

    let foundFolders = [];
    if (mode === 'local') {
      foundFolders = await scanLocal(resolvedPath, ignore);
    } else {
      foundFolders = await scanDeep(resolvedPath, depth, ignore, (item) => {
        spinner.text = `Scanning... found ${chalk.yellow(item.relativePath)}`;
      });
    }

    // Calculate sizes
    spinner.text = 'Calculating folder sizes...';
    for (const folder of foundFolders) {
      folder.size = await getFolderSize(folder.path);
    }

    // Sort by size (largest first)
    foundFolders.sort((a, b) => b.size - a.size);

    spinner.stop();

    // No junk found
    if (foundFolders.length === 0) {
      console.log(chalk.green('\n  ✨ No junk folders found. Your system is already clean!\n'));
      return;
    }

    // Display results
    showResultsTable(foundFolders);

    const totalSize = foundFolders.reduce((sum, f) => sum + f.size, 0);
    console.log(chalk.gray(`  Total: ${chalk.bold.yellow(formatSize(totalSize))}\n`));

    // Dry run - just show summary and exit
    if (dryRun) {
      showDryRun(foundFolders, totalSize);
      return;
    }

    // Select folders to delete
    let selectedFolders;
    if (yes) {
      selectedFolders = foundFolders;
      console.log(chalk.yellow(`  ⚡ Auto-selecting all ${foundFolders.length} folder(s)\n`));
    } else {
      selectedFolders = await promptSelectFolders(foundFolders);
    }

    if (selectedFolders.length === 0) {
      console.log(chalk.gray('\n  Cancelled. Nothing was deleted.\n'));
      return;
    }

    // Confirm deletion
    const selectedSize = selectedFolders.reduce((sum, f) => sum + f.size, 0);
    if (!yes) {
      const confirmed = await promptConfirm(selectedFolders.length, selectedSize);
      if (!confirmed) {
        console.log(chalk.gray('\n  Cancelled. Nothing was deleted.\n'));
        return;
      }
    }

    // Delete selected folders
    const deleteSpinner = createSpinner('Deleting...');
    deleteSpinner.start();

    let deletedCount = 0;
    let freedSpace = 0;
    let errorCount = 0;

    for (let i = 0; i < selectedFolders.length; i++) {
      const folder = selectedFolders[i];
      deleteSpinner.text = `Deleting (${i + 1}/${selectedFolders.length}): ${chalk.gray(folder.relativePath)}`;

      try {
        await fs.remove(folder.path);
        deletedCount++;
        freedSpace += folder.size;
      } catch (err) {
        errorCount++;
        console.log(chalk.red(`\n  ❌ Failed to delete: ${folder.relativePath} - ${err.message}`));
      }
    }

    deleteSpinner.succeed('Deletion complete!');

    // Show final report
    showReport(deletedCount, freedSpace, errorCount);

  } catch (err) {
    if (err.isTtyError) {
      console.log(chalk.red('\n❌ This terminal does not support interactive prompts.'));
      console.log(chalk.gray('  Try using --yes flag for non-interactive mode.\n'));
    } else if (err.message && err.message.includes('User force closed')) {
      console.log(chalk.gray('\n\n  Cancelled by user.\n'));
    } else {
      console.error(chalk.red(`\n❌ An unexpected error occurred: ${err.message}\n`));
      if (process.env.DEBUG) {
        console.error(err.stack);
      }
    }
    process.exit(1);
  }
}

module.exports = { run };
