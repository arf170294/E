const fs = require('fs');
const content = fs.readFileSync('src/App.tsx', 'utf8');

const lines = content.split('\n');
const tagStack = [];

for (let i = 0; i < lines.length; i++) {
  const line = lines[i].trim();
  
  // Find tags like <div, <ErrorBoundary, </div, </ErrorBoundary
  // We can match them with a regex
  const regex = /<(\/?[A-Za-z0-9_.:]+)(\s|>|\/)/g;
  let match;
  while ((match = regex.exec(line)) !== null) {
    let tagName = match[1];
    
    // Skip self-closing and comment indicators
    if (line.includes('/>') && line.indexOf('/>') > match.index) {
      // It's self closing in the line (a rough check)
      if (!line.slice(match.index).split('>')[0].includes('/>')) {
         // true self closer
      } else {
         continue;
      }
    }
    if (tagName.startsWith('!--')) continue;
    
    if (tagName.startsWith('/')) {
      tagName = tagName.slice(1);
      if (tagStack.length === 0) {
        console.log(`Extra closing tag </${tagName}> on line ${i + 1}`);
      } else {
        const last = tagStack.pop();
        if (last.name !== tagName) {
          console.log(`Mismatch on line ${i + 1}: expected </${last.name}> (opened on line ${last.line}), got </${tagName}>`);
        }
      }
    } else {
      // Check if self closing (ends with /> in the same match block or general line)
      const isSelfClosing = line.slice(match.index).split('>')[0].endsWith('/') || tagName === 'img' || tagName === 'input' || tagName === 'br' || tagName === 'hr';
      if (!isSelfClosing) {
        tagStack.push({ name: tagName, line: i + 1 });
      }
    }
  }
}

console.log('Unclosed tags:', tagStack.map(t => `${t.name} (line ${t.line})`));
