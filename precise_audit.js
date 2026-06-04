import fs from 'fs';
import path from 'path';

const searchTerms = [
  'behavior', 'behaviors', 'behavioral',
  'organization', 'organizations', 'organizational',
  'optimize', 'optimized', 'optimization', 'optimizations', 'optimizer', 'optimizers', 'optimizing',
  'analyze', 'analyzed', 'analyzing', 'analyzer', 'analyzers',
  'catalog', 'catalogs', 'cataloged', 'cataloging',
  'customize', 'customized', 'customization', 'customizations', 'customizer', 'customizers', 'customizing',
  'favorite', 'favorites',
  'color', 'colors',
  'center', 'centers',
  'license', 'licenses',
  'modeling', 'modeled',
  'traveling', 'traveled',
  'labeling', 'labeled'
];

function matchesTerm(str) {
  const lower = str.toLowerCase();
  return searchTerms.some(term => {
    const idx = lower.indexOf(term);
    if (idx === -1) return false;
    
    const beforeChar = idx > 0 ? lower[idx - 1] : '';
    const afterChar = idx + term.length < lower.length ? lower[idx + term.length] : '';
    
    const isWordStart = beforeChar === '' || !/[a-zA-Z]/.test(beforeChar);
    const isWordEnd = afterChar === '' || !/[a-zA-Z]/.test(afterChar);
    
    return isWordStart && isWordEnd;
  });
}

function isUserFacingText(file, lineStr) {
  const trimmed = lineStr.trim();
  const lower = trimmed.toLowerCase();
  
  if (trimmed.startsWith('import') || trimmed.startsWith('export type') || trimmed.startsWith('type ') || trimmed.startsWith('interface ') || trimmed.startsWith('export interface')) {
    return false;
  }
  if (trimmed.startsWith('//') || trimmed.startsWith('/*') || trimmed.startsWith('*')) {
    return false;
  }
  if (trimmed.includes('console.log') || trimmed.includes('console.warn') || trimmed.includes('console.error')) {
    return false;
  }
  
  if (trimmed.includes('const [') && trimmed.includes('useState(')) return false;
  
  if (trimmed.includes('behavior: "smooth"') || trimmed.includes("behavior: 'smooth'") || trimmed.includes('behavior:\'smooth\'') || trimmed.includes('behavior:"smooth"')) return false;
  if (trimmed.includes('scroll-behavior') || trimmed.includes('scrollBehavior')) return false;
  
  if (trimmed.includes('className=')) {
    const cleanOfTags = trimmed.replace(/className="[^"]*"/g, '').replace(/className='[^']*'/g, '');
    if (!/[a-zA-Z]{3,}/.test(cleanOfTags.replace(/[^a-zA-Z]/g, ''))) {
      return false;
    }
  }
  
  if (file.includes('LocalizationGovernanceManager.ts')) return false;
  if (file.includes('precise_audit.js')) return false;
  if (file.includes('node_modules') || file.includes('dist') || file.includes('.git') || file.includes('.json')) return false;
  
  if (lower.includes('organizationid') || lower.includes('ownertype') || lower.includes('owner_type') || lower.includes('repositoryscope')) {
    if (!trimmed.includes('>') && !trimmed.includes('"') && !trimmed.includes("'")) {
      return false;
    }
  }
  
  if (lower.includes('--color-') || lower.includes('bg-') || lower.includes('text-') || lower.includes('border-') || lower.includes('fill=') || lower.includes('stroke=')) {
    if (!lower.includes('label') && !lower.includes('title') && !lower.includes('placeholder') && !lower.includes('heading') && !trimmed.includes('>')) {
      return false;
    }
  }

  if (lower.includes('colortheme') || lower.includes('accentcolor') || lower.includes('colorcontrast') || lower.includes('colors=')) {
    if (!lower.includes('title') && !lower.includes('desc') && !lower.includes('label') && !trimmed.includes('>')) {
      return false;
    }
  }

  if (lower.includes('center')) {
    if (lower.includes('items-center') || lower.includes('justify-center') || lower.includes('text-center') || lower.includes('self-center') || lower.includes('place-center') || lower.includes('items_center')) {
      const cleanOfCenterClasses = trimmed
        .replace(/items-center/g, '')
        .replace(/justify-center/g, '')
        .replace(/text-center/g, '')
        .replace(/self-center/g, '')
        .replace(/place-center/g, '');
      if (!cleanOfCenterClasses.toLowerCase().includes('center')) {
        return false;
      }
    }
  }

  return true;
}

function walk(dir, list = []) {
  const files = fs.readdirSync(dir);
  for (const f of files) {
    const full = path.join(dir, f);
    if (fs.statSync(full).isDirectory()) {
      if (f !== 'node_modules' && f !== '.git' && f !== 'dist') {
        walk(full, list);
      }
    } else if (f.endsWith('.tsx') || f.endsWith('.ts') || f.endsWith('.md')) {
      list.push(full);
    }
  }
  return list;
}

const files = walk('./src');
const results = [];

for (const file of files) {
  const content = fs.readFileSync(file, 'utf8');
  const lines = content.split('\n');
  lines.forEach((line, idx) => {
    const lineNum = idx + 1;
    if (matchesTerm(line)) {
      if (isUserFacingText(file, line)) {
        results.push({
          file,
          line: lineNum,
          text: line.trim()
        });
      }
    }
  });
}

fs.writeFileSync('./audit_results.json', JSON.stringify(results, null, 2));
console.log(`FOUND ${results.length} POSSIBLE MATCHES WRITTEN TO /audit_results.json`);
for (let i = 0; i < Math.min(50, results.length); i++) {
  console.log(`${i+1}. ${results[i].file}:${results[i].line} -> ${results[i].text}`);
}
