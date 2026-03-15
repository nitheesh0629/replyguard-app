const fs = require('fs');
const path = require('path');

const walk = (dir) => {
  let results = [];
  const list = fs.readdirSync(dir);
  list.forEach((file) => {
    file = path.join(dir, file);
    const stat = fs.statSync(file);
    if (stat && stat.isDirectory()) {
      results = results.concat(walk(file));
    } else if (file.endsWith('.tsx') || file.endsWith('.ts')) {
      results.push(file);
    }
  });
  return results;
};

const files = walk('./src');

files.forEach(file => {
  let content = fs.readFileSync(file, 'utf8');
  
  // Colors
  content = content.replace(/\btext-white\b/g, 'text-slate-900');
  content = content.replace(/\bhover:text-white\b/g, 'hover:text-slate-900');
  content = content.replace(/\btext-slate-300\b/g, 'text-slate-600');
  content = content.replace(/\btext-slate-400\b/g, 'text-slate-500');
  
  // Backgrounds
  content = content.replace(/\bbg-slate-950\b/g, 'bg-slate-50');
  content = content.replace(/\bbg-slate-900\/60\b/g, 'bg-white');
  content = content.replace(/\bbg-slate-900\/70\b/g, 'bg-slate-50');
  content = content.replace(/\bbg-slate-900\b/g, 'bg-slate-50');
  content = content.replace(/\bbg-slate-800\b/g, 'bg-slate-100');
  content = content.replace(/\bbg-([a-z]+)-500\/10\b/g, 'bg-$1-50');
  content = content.replace(/\bbg-([a-z]+)-500\/15\b/g, 'bg-$1-50');
  
  // Borders
  content = content.replace(/\bborder-slate-800\b/g, 'border-slate-200');
  content = content.replace(/\bborder-slate-700(?:\/50)?\b/g, 'border-slate-200');
  content = content.replace(/\bborder-indigo-500\/30\b/g, 'border-indigo-200');
  content = content.replace(/\bborder-indigo-500\/40\b/g, 'border-indigo-300');
  
  // Specific fix for "text-slate-900" in gradient/primary buttons where we ACTUALLY want text-white.
  content = content.replace(/bg-indigo-600([^>]+)text-slate-900/g, 'bg-indigo-600$1text-white');
  
  fs.writeFileSync(file, content, 'utf8');
});

console.log('Done replacing colors.');
