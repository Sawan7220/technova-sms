const fs = require('fs');
const path = require('path');

const directories = [
  './src/pages/admin',
  './src/pages/faculty',
  './src/pages/student',
  './src/components'
];

function processFile(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');
  let originalContent = content;

  content = content.replace(/\btext-slate-200\b/g, 'text-slate-800');
  content = content.replace(/\btext-slate-300\b/g, 'text-slate-700');
  content = content.replace(/\bbg-slate-900\/\d+\b/g, 'bg-slate-50');
  content = content.replace(/\btext-blue-400\b/g, 'text-blue-600');
  content = content.replace(/\btext-purple-400\b/g, 'text-purple-600');
  content = content.replace(/\btext-green-400\b/g, 'text-green-600');
  content = content.replace(/\bborder-white\/\d+\b/g, 'border-slate-200');
  content = content.replace(/\bbg-slate-800\/\d+\b/g, 'bg-white');
  
  if (content !== originalContent) {
    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`Updated more classes: ${filePath}`);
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
console.log("Done updating themes round 2.");
