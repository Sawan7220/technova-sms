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

  // Backgrounds
  content = content.replace(/\bbg-slate-900(\/\d+)?\b/g, 'bg-white');
  content = content.replace(/\bbg-slate-800(\/\d+)?\b/g, 'bg-slate-50');
  
  // Borders
  content = content.replace(/\bborder-white\/10\b/g, 'border-slate-200');
  content = content.replace(/\bborder-white\/5\b/g, 'border-slate-100');
  content = content.replace(/\bborder-white\/20\b/g, 'border-slate-300');
  
  // Texts
  content = content.replace(/\btext-slate-300\b/g, 'text-slate-600');
  content = content.replace(/\btext-slate-400\b/g, 'text-slate-500');
  // Be careful with text-white: we only want to change it if it's likely a heading or table text, 
  // but a simple regex might break buttons. Let's just do text-slate-800 for now.
  // Actually, standard text-white on a dark background should become text-slate-800 on a light background.
  // Buttons usually have bg-blue-600 text-white.
  // We can leave text-white alone and just manually fix it if needed, or we can replace it and fix buttons.
  // Let's replace 'text-white' with 'text-slate-800' ONLY IF it's not near 'bg-blue', 'bg-red', 'bg-green' etc.
  // A safer approach: don't blind replace text-white globally. But in the screenshots, the text is white on white background.
  // Let's replace text-white with text-slate-800, and then any buttons with bg-blue-600 will just need text-white put back.
  // Let's do a smart replace for text-white.
  content = content.replace(/text-white/g, (match, offset, str) => {
    // Look at surrounding 50 characters to see if it's a button or badge
    const context = str.substring(Math.max(0, offset - 50), Math.min(str.length, offset + 50));
    if (context.includes('bg-blue') || context.includes('bg-red') || context.includes('bg-green') || context.includes('bg-purple') || context.includes('bg-gradient')) {
      return 'text-white';
    }
    return 'text-slate-800';
  });

  // Hovers
  content = content.replace(/\bhover:bg-white\/5\b/g, 'hover:bg-slate-100');
  content = content.replace(/\bhover:bg-white\/10\b/g, 'hover:bg-slate-200');
  content = content.replace(/\bhover:text-white\b/g, 'hover:text-slate-900');

  if (content !== originalContent) {
    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`Updated: ${filePath}`);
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
console.log("Done updating themes.");
