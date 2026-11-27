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
  content = content.replace(/\bbg-slate-50\b/g, 'bg-slate-900');
  content = content.replace(/\bbg-white\b/g, 'bg-slate-800');
  
  // Borders
  content = content.replace(/\bborder-slate-200\b/g, 'border-white/10');
  content = content.replace(/\bborder-slate-100\b/g, 'border-white/5');
  content = content.replace(/\bborder-slate-300\b/g, 'border-white/20');
  
  // Texts
  content = content.replace(/\btext-slate-800\b/g, 'text-white');
  content = content.replace(/\btext-slate-900\b/g, 'text-white');
  content = content.replace(/\btext-slate-700\b/g, 'text-slate-300');
  content = content.replace(/\btext-slate-600\b/g, 'text-slate-400');
  content = content.replace(/\btext-slate-500\b/g, 'text-slate-400');
  
  content = content.replace(/\btext-blue-600\b/g, 'text-blue-400');
  content = content.replace(/\btext-purple-600\b/g, 'text-purple-400');
  content = content.replace(/\btext-green-600\b/g, 'text-green-400');
  
  // Hovers
  content = content.replace(/\bhover:bg-slate-100\b/g, 'hover:bg-white/5');
  content = content.replace(/\bhover:bg-slate-200\b/g, 'hover:bg-white/10');
  content = content.replace(/\bhover:text-slate-900\b/g, 'hover:text-white');

  if (content !== originalContent) {
    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`Updated to dark mode: ${filePath}`);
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
console.log("Done reverting to dark mode.");
