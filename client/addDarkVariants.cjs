const fs = require('fs');
const path = require('path');

const directories = [
  './src/pages/admin',
  './src/pages/faculty',
  './src/pages/student',
  './src/components',
  './src/pages/auth'
];

function processFile(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');
  let originalContent = content;

  // Backgrounds
  content = content.replace(/\bbg-slate-900(\/\d+)?\b/g, (match) => `bg-white dark:${match}`);
  content = content.replace(/\bbg-slate-800(\/\d+)?\b/g, (match) => `bg-slate-50 dark:${match}`);
  
  // Borders
  content = content.replace(/\bborder-white\/10\b/g, 'border-slate-200 dark:border-white/10');
  content = content.replace(/\bborder-white\/5\b/g, 'border-slate-100 dark:border-white/5');
  content = content.replace(/\bborder-white\/20\b/g, 'border-slate-300 dark:border-white/20');
  
  // Texts
  content = content.replace(/\btext-slate-300\b/g, 'text-slate-600 dark:text-slate-300');
  content = content.replace(/\btext-slate-400\b/g, 'text-slate-500 dark:text-slate-400');
  content = content.replace(/\btext-slate-200\b/g, 'text-slate-800 dark:text-slate-200');

  content = content.replace(/text-white/g, (match, offset, str) => {
    const context = str.substring(Math.max(0, offset - 50), Math.min(str.length, offset + 50));
    if (context.includes('bg-blue') || context.includes('bg-red') || context.includes('bg-green') || context.includes('bg-purple') || context.includes('bg-gradient')) {
      return 'text-white';
    }
    // Check if it already has dark:text-white
    if (context.includes('dark:text-white')) return 'text-white';
    return 'text-slate-800 dark:text-white';
  });

  content = content.replace(/\btext-blue-400\b/g, 'text-blue-600 dark:text-blue-400');
  content = content.replace(/\btext-purple-400\b/g, 'text-purple-600 dark:text-purple-400');
  content = content.replace(/\btext-green-400\b/g, 'text-green-600 dark:text-green-400');

  // Hovers
  content = content.replace(/\bhover:bg-white\/5\b/g, 'hover:bg-slate-100 dark:hover:bg-white/5');
  content = content.replace(/\bhover:bg-white\/10\b/g, 'hover:bg-slate-200 dark:hover:bg-white/10');
  content = content.replace(/\bhover:text-white\b/g, 'hover:text-slate-900 dark:hover:text-white');

  if (content !== originalContent) {
    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`Added dark mode variants: ${filePath}`);
  }
}

function traverse(dir) {
  if (!fs.existsSync(dir)) return;
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      traverse(fullPath);
    } else if (fullPath.endsWith('.tsx') || fullPath.endsWith('.ts')) {
      processFile(fullPath);
    }
  }
}

directories.forEach(traverse);
console.log("Done adding dark variants.");
