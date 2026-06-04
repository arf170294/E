const fs = require('fs');
const content = fs.readFileSync('src/App.tsx', 'utf8');

const lines = content.split('\n');
const tagStack = [];

for (let i = 13110; i < 13165; i++) {
  const line = lines[i].trim();
  console.log(`[Line ${i + 1}] ${line}`);
  
  const regex = /<(\/?[A-Za-z0-9_.-]+)(\s|>|\/)/g;
  let match;
  while ((match = regex.exec(line)) !== null) {
    let tagName = match[1];
    if (tagName.startsWith('!--')) continue;
    
    const restOfLine = line.slice(match.index);
    const tagDecl = restOfLine.split('>')[0];
    if (tagDecl.endsWith('/') || tagName === 'img' || tagName === 'input' || tagName === 'br' || tagName === 'hr') {
      console.log(`  Self-closing: <${tagName}>`);
      continue;
    }
    
    if (tagName.startsWith('/')) {
      tagName = tagName.slice(1);
      const last = tagStack.pop();
      console.log(`  Pop: </${tagName}> vs expected </${last ? last.name : 'null'}> (opened on line ${last ? last.line : 'null'})`);
    } else {
      tagStack.push({ name: tagName, line: i + 1 });
      console.log(`  Push: <${tagName}>`);
    }
  }
}
