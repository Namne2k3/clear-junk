/**
 * Junk folder configuration
 * Each entry contains the folder name, display color, description, and priority
 */

const JUNK_CONFIG = {
  'node_modules': {
    color: 'red',
    desc: '📦 Node.js dependencies',
    priority: 1,
  },
  'dist': {
    color: 'yellow',
    desc: '📁 Production build output',
    priority: 2,
  },
  'build': {
    color: 'yellow',
    desc: '📁 Build output',
    priority: 2,
  },
  '.next': {
    color: 'cyan',
    desc: '▲  Next.js cache/build',
    priority: 2,
  },
  '.nuxt': {
    color: 'green',
    desc: '💚 Nuxt.js cache/build',
    priority: 2,
  },
  '.cache': {
    color: 'gray',
    desc: '💾 Cache files',
    priority: 3,
  },
  'out': {
    color: 'yellow',
    desc: '📤 Export output (Next.js/etc)',
    priority: 3,
  },
  '.turbo': {
    color: 'magenta',
    desc: '🔄 Turborepo cache',
    priority: 3,
  },
  'coverage': {
    color: 'gray',
    desc: '📊 Test coverage reports',
    priority: 3,
  },
  '.parcel-cache': {
    color: 'gray',
    desc: '📦 Parcel bundler cache',
    priority: 3,
  },
};

// Default target folder names
const TARGET_FOLDERS = Object.keys(JUNK_CONFIG);

// System directories to skip during deep scan
const IGNORED_DIRS = [
  '.git',
  '.svn',
  '.hg',
  '$RECYCLE.BIN',
  'System Volume Information',
  'Windows',
  'Program Files',
  'Program Files (x86)',
];

module.exports = {
  JUNK_CONFIG,
  TARGET_FOLDERS,
  IGNORED_DIRS,
};
