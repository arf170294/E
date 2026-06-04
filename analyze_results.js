import fs from 'fs';

const results = JSON.parse(fs.readFileSync('./high_signal_results.json', 'utf8'));

const userFacingDirs = [
  'src/components/',
  'src/governance/',
  'src/hub/',
  'src/projects/',
  'src/settings/',
  'src/users/',
  'src/workspace/',
  'src/App.tsx'
];

const filtered = results.filter(r => {
  if (r.matchedKeyword === 'color' || r.matchedKeyword === 'colors') return false;
  
  const isUserFacingDir = userFacingDirs.some(dir => r.file.startsWith(dir) || r.file === dir);
  if (!isUserFacingDir) return false;
  
  return true;
});

// Format properly for JSON viewing
const output = filtered.map(item => ({
  file: item.file,
  line: item.line,
  term: item.matchedKeyword,
  text: item.text
}));

fs.writeFileSync('./filtered_user_facing.json', JSON.stringify(output, null, 2));
console.log(`Wrote ${output.length} user-facing non-color items to /filtered_user_facing.json`);
