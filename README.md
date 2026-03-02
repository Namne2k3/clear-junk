# 🧹 clear-junk

> **A powerful CLI tool to scan and clean up junk folders from your Node.js projects.**

Reclaim disk space by finding and removing `node_modules`, `dist`, `build`, `.next`, `.cache`, and other build artifacts — across a single project or all projects in a directory.

---

## ✨ Features

- **⚡ Quick Clean** — Instantly remove junk folders from the current directory
- **🔍 Deep Scan** — Recursively find junk folders across all sub-projects
- **📊 Size Report** — See exactly how much space each folder takes before deleting
- **🎯 Selective Deletion** — Choose which folders to delete with an interactive checkbox
- **👀 Dry Run** — Preview what would be deleted without actually removing anything
- **🚀 Non-Interactive Mode** — Use `--yes` flag for CI/CD pipelines and scripts
- **⚙️ Configurable** — Customize scan depth, target path, and ignore patterns

## 📦 Installation

```bash
# Install globally
npm install -g clear-junk

# Or use directly with npx
npx clear-junk
```

## 🚀 Usage

### Interactive Mode (Default)

```bash
clear-junk
```

This will show an interactive menu to choose between quick clean and deep scan, then let you select which folders to delete.

### Deep Scan

```bash
# Scan all sub-projects in the current directory
clear-junk --deep

# Scan with custom depth
clear-junk --deep --depth 5
```

### Quick Non-Interactive Clean

```bash
# Auto-confirm deletion of all junk in current directory
clear-junk --yes

# Deep scan + auto-confirm (great for scripts)
clear-junk --deep --yes
```

### Dry Run (Preview)

```bash
# See what would be deleted without actually deleting
clear-junk --deep --dry-run
```

### Custom Target Directory

```bash
# Scan a specific directory
clear-junk --path ~/projects

# Combine with deep scan
clear-junk --deep --path /var/www
```

### Ignore Specific Folders

```bash
# Skip certain folder types
clear-junk --deep --ignore dist,build
```

## ⚙️ Options

| Option | Alias | Description | Default |
|--------|-------|-------------|---------|
| `--deep` | `-d` | Enable deep scan across all sub-projects | `false` |
| `--yes` | `-y` | Auto-confirm deletion (skip prompts) | `false` |
| `--dry-run` | | Preview mode (no deletion) | `false` |
| `--depth <n>` | | Max recursion depth for deep scan | `3` |
| `--path <path>` | `-p` | Target directory to scan | `.` (cwd) |
| `--ignore <list>` | | Comma-separated folders to ignore | none |
| `--version` | `-v` | Show version number | |
| `--help` | `-h` | Show help | |

## 🎯 Supported Junk Folders

| Folder | Description |
|--------|-------------|
| `node_modules` | Node.js dependencies (usually the largest) |
| `dist` | Production build output |
| `build` | Build output |
| `.next` | Next.js cache/build |
| `.nuxt` | Nuxt.js cache/build |
| `.cache` | General cache files |
| `out` | Export output (Next.js/etc) |
| `.turbo` | Turborepo cache |
| `coverage` | Test coverage reports |
| `.parcel-cache` | Parcel bundler cache |

## 💡 Examples

### Free up space from old projects

```bash
# Navigate to your projects folder
cd ~/projects

# Preview what can be cleaned
clear-junk --deep --dry-run

# Clean everything
clear-junk --deep --yes
```

### Clean a specific project

```bash
clear-junk --path ./my-old-project --yes
```

### Use in npm scripts

```json
{
  "scripts": {
    "clean": "clear-junk --yes",
    "clean:deep": "clear-junk --deep --yes --depth 5"
  }
}
```

## 🤝 Contributing

Contributions are welcome! Feel free to open an issue or submit a pull request.

## 📄 License

[MIT](LICENSE)
