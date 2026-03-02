/**
 * Scanner Module
 * Handles file system scanning to find junk folders
 */

const fs = require('fs');
const path = require('path');
const { TARGET_FOLDERS, IGNORED_DIRS } = require('./config');

/**
 * Calculate the total size of a directory recursively
 * @param {string} dirPath - Path to the directory
 * @returns {Promise<number>} Size in bytes
 */
async function getFolderSize(dirPath) {
  let total = 0;

  try {
    const entries = await fs.promises.readdir(dirPath, { withFileTypes: true });

    for (const entry of entries) {
      const fullPath = path.join(dirPath, entry.name);

      try {
        if (entry.isDirectory()) {
          total += await getFolderSize(fullPath);
        } else if (entry.isFile()) {
          const stats = await fs.promises.stat(fullPath);
          total += stats.size;
        }
      } catch {
        // Skip permission errors
      }
    }
  } catch {
    // Skip unreadable directories
  }

  return total;
}

/**
 * Local scan - only scans the current directory for junk folders
 * @param {string} baseDir - Directory to scan
 * @param {string[]} ignoreList - Folders to ignore
 * @returns {Promise<Array>} List of found junk folders
 */
async function scanLocal(baseDir, ignoreList = []) {
  const results = [];
  const targets = TARGET_FOLDERS.filter(t => !ignoreList.includes(t));

  for (const name of targets) {
    const fullPath = path.join(baseDir, name);

    try {
      const stat = await fs.promises.stat(fullPath);
      if (stat.isDirectory()) {
        results.push({
          path: fullPath,
          name: name,
          relativePath: path.relative(baseDir, fullPath),
        });
      }
    } catch {
      // Folder doesn't exist - skip
    }
  }

  return results;
}

/**
 * Deep scan - recursively search for junk folders across all sub-projects
 * @param {string} baseDir - Root directory to start scanning
 * @param {number} maxDepth - Maximum recursion depth
 * @param {string[]} ignoreList - Folders to ignore
 * @param {Function} onFound - Callback when a junk folder is found (for progress updates)
 * @returns {Promise<Array>} List of found junk folders
 */
async function scanDeep(baseDir, maxDepth = 3, ignoreList = [], onFound = null) {
  const results = [];
  const targets = TARGET_FOLDERS.filter(t => !ignoreList.includes(t));

  async function traverse(dir, currentDepth) {
    if (currentDepth > maxDepth) return;

    let entries;
    try {
      entries = await fs.promises.readdir(dir, { withFileTypes: true });
    } catch {
      return; // Can't read directory - skip
    }

    for (const entry of entries) {
      if (!entry.isDirectory()) continue;

      const name = entry.name;
      const fullPath = path.join(dir, name);

      // Skip system and hidden directories (unless they're targets)
      if (IGNORED_DIRS.includes(name)) continue;
      if (ignoreList.includes(name)) continue;

      // Check if this is a target junk folder
      if (targets.includes(name)) {
        const item = {
          path: fullPath,
          name: name,
          relativePath: path.relative(baseDir, fullPath),
        };
        results.push(item);

        if (onFound) onFound(item);

        // Don't recurse into junk folders (e.g. node_modules inside node_modules)
        continue;
      }

      // Recurse into subdirectories
      await traverse(fullPath, currentDepth + 1);
    }
  }

  await traverse(baseDir, 0);
  return results;
}

/**
 * Format byte size into a human-readable string
 * @param {number} bytes - Size in bytes
 * @returns {string} Formatted string (e.g. "1.25 GB")
 */
function formatSize(bytes) {
  if (bytes === 0) return '0 B';

  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  const value = (bytes / Math.pow(1024, i)).toFixed(2);

  return `${value} ${units[i]}`;
}

module.exports = {
  getFolderSize,
  scanLocal,
  scanDeep,
  formatSize,
};
