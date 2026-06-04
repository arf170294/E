import fs from 'fs';
import path from 'path';

// US English search terms (various endings/forms)
const usTermsMap: Record<string, string> = {
  // Authorize
  'authorization': 'authorisation',
  'authorizations': 'authorisations',
  'authorized': 'authorised',
  'authorize': 'authorise',
  'authorizes': 'authorises',
  'authorizing': 'authorising',
  
  // Optimize
  'optimization': 'optimisation',
  'optimizations': 'optimisations',
  'optimized': 'optimised',
  'optimize': 'optimise',
  'optimizes': 'optimises',
  'optimizing': 'optimising',
  'optimizer': 'optimiser',
  'optimizers': 'optimisers',

  // Analyze
  'organization': 'organisation',
  'organizations': 'organisations',
  'organizational': 'organisational',
  'organized': 'organised',
  'organize': 'organise',
  'organizes': 'organises',
  'organising': 'organising', // some US also write organising

  // Customise
  'customization': 'customisation',
  'customizations': 'customisations',
  'customized': 'customised',
  'customize': 'customise',
  'customizes': 'customises',
  'customizing': 'customising',
  'customizer': 'customiser',
  'customizers': 'customisers',

  // Analyze
  'analyze': 'analyse',
  'analyzed': 'analysed',
  'analyzes': 'analyses',
  'analyzing': 'analysing',
  'analyzer': 'analyser',
  'analyzers': 'analysers',

  // Catalog
  'catalog': 'catalogue',
  'catalogs': 'catalogues',
  'cataloged': 'catalogued',
  'cataloging': 'cataloguing',

  // Behavior
  'behavior': 'behaviour',
  'behaviors': 'behaviours',
  'behavioral': 'behavioural',

  // Favorite
  'favorite': 'favourite',
  'favorites': 'favourites',

  // Color
  'color': 'colour',
  'colors': 'colours',

  // Center
  'center': 'centre',
  'centers': 'centres',

  // License
  'license': 'licence',
  'licenses': 'licences',

  // Synchronize
  'synchronize': 'synchronise',
  'synchronized': 'synchronised',
  'synchronizes': 'synchronises',
  'synchronizing': 'synchronising',
  'synchronization': 'synchronisation',
  'synchronizations': 'synchronisations',

  // Initialize
  'initialize': 'initialise',
  'initialized': 'initialised',
  'initializes': 'initialises',
  'initializing': 'initialising',
  'initialization': 'initialisation',
  'initializations': 'initialisations',
  'initializer': 'initialiser',
  'initializers': 'initialisers',

  // Misc endings
  'modeling': 'modelling',
  'modeled': 'modelled',
  'traveling': 'travelling',
  'traveled': 'travelled',
  'labeling': 'labelling',
  'labeled': 'labelled'
};

const searchTerms = Object.keys(usTermsMap);

interface MatchInfo {
  file: string;
  line: number;
  wordIndex: number;
  matchedWord: string;
  replacementWord: string;
  lineText: string;
  classification: 'A' | 'B' | 'C' | 'D' | 'E';
  explanation: string;
}

function walkDir(dir: string, list: string[] = []): string[] {
  if (!fs.existsSync(dir)) return list;
  const files = fs.readdirSync(dir);
  for (const f of files) {
    const full = path.join(dir, f);
    if (fs.statSync(full).isDirectory()) {
      if (f !== 'node_modules' && f !== '.git' && f !== 'dist' && f !== '.next') {
        walkDir(full, list);
      }
    } else {
      const ext = path.extname(f);
      if (['.ts', '.tsx', '.js', '.jsx', '.json'].includes(ext)) {
        list.push(full);
      }
    }
  }
  return list;
}

// Check where match occurs to classify
function classifyMatch(file: string, lineStr: string, word: string, startIdx: number): { classification: 'A' | 'B' | 'C' | 'D' | 'E', explanation: string } {
  const trimmed = lineStr.trim();
  const lowerLine = lineStr.toLowerCase();
  
  if (file.includes('LocalizationGovernanceManager.ts') || file.includes('run_full_audit.ts') || file.includes('precise_audit.js') || file.includes('analyze_results.js')) {
    return { classification: 'E', explanation: 'Internal localisation/audit governance code itself' };
  }
  
  // Comments
  if (trimmed.startsWith('//') || trimmed.startsWith('*') || trimmed.includes('/*') || trimmed.includes('*/')) {
    return { classification: 'E', explanation: 'Internal developer comment block' };
  }

  // TypeScript / API Type definitions
  if (trimmed.startsWith('import ') || trimmed.startsWith('export type ') || trimmed.startsWith('type ') || trimmed.startsWith('interface ') || trimmed.startsWith('export interface ')) {
    return { classification: 'B', explanation: 'TypeScript structural type/import syntax definitions' };
  }

  // Object Property access is always B (technical identifier)
  // Check if preceded by . or ?.
  if (startIdx > 0 && lineStr[startIdx - 1] === '.') {
    return { classification: 'B', explanation: 'Object property access accessor' };
  }
  if (startIdx > 1 && lineStr.slice(startIdx - 2, startIdx) === '?.') {
    return { classification: 'B', explanation: 'Object-safe property access accessor' };
  }

  // Check if preceded by a slash or dot inside standard template/string path, e.g. path/or/file
  if (startIdx > 0 && (lineStr[startIdx - 1] === '/' || lineStr[startIdx - 1] === '\\')) {
    return { classification: 'E', explanation: 'Internal directory path segment' };
  }

  // Code log statements
  if (trimmed.includes('console.log') || trimmed.includes('console.warn') || trimmed.includes('console.error') || trimmed.includes('log(')) {
    if (!trimmed.includes('<span') && !trimmed.includes('<p') && !trimmed.includes('<div') && !trimmed.includes('<label')) {
      return { classification: 'E', explanation: 'Internal console logging diagnostics' };
    }
  }

  // If inside a markdown file or documentation
  if (file.endsWith('.md')) {
    if (trimmed.startsWith('```') || trimmed.trim() === '```') {
      return { classification: 'E', explanation: 'Markdown code block toggle' };
    }
    if (trimmed.startsWith('|') && (lowerLine.includes('schema') || lowerLine.includes('file') || lowerLine.includes('controller') || lowerLine.includes('path') || lowerLine.includes('type'))) {
      if (lowerLine.includes('manager') || lowerLine.includes('service') || lowerLine.includes('ts')) {
        return { classification: 'B', explanation: 'Markdown code technical inventory documentation table' };
      }
    }
    return { classification: 'A', explanation: 'User-facing markdown documentation text' };
  }

  // CSS variables, styling utility values, SVG, color attributes
  if (word === 'color' || word === 'colors') {
    const charBefore = startIdx > 0 ? lineStr[startIdx - 1] : '';
    const charAfter = startIdx + word.length < lineStr.length ? lineStr[startIdx + word.length] : '';
    if (charBefore === '-' || charBefore === '/' || charAfter === '-' || charAfter === '=' || charAfter === ':') {
      return { classification: 'C', explanation: 'Tailwind styling color utilities / theme references' };
    }
    // Check if part of custom class attributes or variable definitions: bg-color, text-color, etc.
    if (lowerLine.includes('--color-') || lowerLine.includes('bg-') || lowerLine.includes('text-') || lowerLine.includes('border-') || lowerLine.includes('fill=') || lowerLine.includes('stroke=')) {
      if (!lowerLine.includes('label') && !lowerLine.includes('title') && !lowerLine.includes('placeholder') && !lowerLine.includes('heading') && !trimmed.includes('>')) {
        return { classification: 'C', explanation: 'SVG/HTML styling elements' };
      }
    }
    if (lowerLine.includes('colortheme') || lowerLine.includes('accentcolor') || lowerLine.includes('colorcontrast') || lowerLine.includes('colors=')) {
      if (!lowerLine.includes('title') && !lowerLine.includes('desc') && !lowerLine.includes('label') && !trimmed.includes('>')) {
        return { classification: 'C', explanation: 'Programming layout/rendering color attributes' };
      }
    }
  }

  // CSS, React styles or Tailwind centers
  if (word === 'center' || word === 'centers') {
    if (lowerLine.includes('items-center') || lowerLine.includes('justify-center') || lowerLine.includes('text-center') || lowerLine.includes('self-center') || lowerLine.includes('place-center') || lowerLine.includes('items_center') || lowerLine.includes('content-center')) {
      return { classification: 'C', explanation: 'Tailwind centering layout utility classes' };
    }
    // check if style property: "alignitems: 'center'" or "justifycontent: 'center'" or "textalign: 'center'"
    if (lowerLine.includes('alignitems') || lowerLine.includes('justifycontent') || lowerLine.includes('textalign') || lowerLine.includes('center\'') || lowerLine.includes('center"')) {
      if (lowerLine.includes('align') || lowerLine.includes('justify')) {
        return { classification: 'C', explanation: 'CSS centering styles block' };
      }
    }
  }

  if (word === 'behavior' || word === 'behaviors') {
    if (lowerLine.includes('behavior: "smooth"') || lowerLine.includes("behavior: 'smooth'") || lowerLine.includes('scroll-behavior') || lowerLine.includes('scrollbehavior')) {
      return { classification: 'C', explanation: 'Standard web browser API scroll behavior' };
    }
  }

  // Handle keys of JSON file, or database schemas
  if (lowerLine.includes('organizationid') || lowerLine.includes('ownertype') || lowerLine.includes('owner_type') || lowerLine.includes('repositoryscope') || lowerLine.includes('featureid')) {
    if (!trimmed.includes('>') && !trimmed.includes('"') && !trimmed.includes("'")) {
      return { classification: 'D', explanation: 'Database schemas/key structure properties' };
    }
  }

  // Check JSX structures
  const isJSXLabelOrTag = 
    trimmed.includes('<option') || 
    trimmed.includes('<label') || 
    trimmed.includes('<span') || 
    trimmed.includes('<button') || 
    trimmed.includes('<div') || 
    trimmed.includes('<p') || 
    trimmed.includes('<h') || 
    trimmed.includes('<Tooltip') || 
    trimmed.includes('tooltip=') || 
    trimmed.includes('placeholder=') || 
    trimmed.includes('title=') || 
    trimmed.includes('label=') || 
    trimmed.includes('description=') || 
    trimmed.includes('subtitle=') || 
    trimmed.includes('details=') || 
    trimmed.includes('error=');

  if (isJSXLabelOrTag) {
    // Specifically verify if it's user facing inside JSX
    // If it is inside quotes of className, style, color, activeColor etc. -> Category C
    const classNameMatch = lineStr.match(/className=["'][^"']*(behavior|center|color)[^"']*["']/i);
    if (classNameMatch) {
      return { classification: 'C', explanation: 'Tailwind inline class matching parameter' };
    }
    // If it is inside curly braces of code, let's verify if there is an obj accessor or standard Tailwind CSS property
    if (trimmed.includes('style={{') || trimmed.includes('style={')) {
      if (trimmed.includes('center') || trimmed.includes('color')) {
        return { classification: 'C', explanation: 'JSX style property center/color' };
      }
    }
    return { classification: 'A', explanation: 'User-facing JSX elements, option labels, titles or attributes' };
  }

  // If we are in a TSX / JSX file, let's detect multi-line plain-text JSX nodes
  if (file.endsWith('.tsx') || file.endsWith('.jsx')) {
    // If the line has no single, double or backtick quotes AND contains no signs of variable assignment/expression/code
    const hasQuotes = lineStr.includes('"') || lineStr.includes("'") || lineStr.includes('`');
    if (!hasQuotes) {
      const isCodeLike = 
        trimmed.startsWith('const ') || 
        trimmed.startsWith('let ') || 
        trimmed.startsWith('var ') || 
        trimmed.startsWith('import ') || 
        trimmed.startsWith('export ') || 
        trimmed.startsWith('return') || 
        trimmed.includes('=>') || 
        trimmed.includes('instanceof') || 
        trimmed.includes('typeof') || 
        trimmed.includes('===') || 
        trimmed.includes('!==') || 
        (trimmed.includes('=') && !trimmed.includes('<')) || 
        trimmed.includes('class ') || 
        trimmed.startsWith('interface ') || 
        trimmed.startsWith('type ') || 
        trimmed.startsWith('enum ') || 
        (trimmed.endsWith(';') && !trimmed.includes('<') && !trimmed.includes('>')) || 
        trimmed.trim() === '}' || 
        trimmed.trim() === '};' || 
        trimmed.trim() === ')' || 
        trimmed.trim() === ');' || 
        trimmed.trim() === ']';

      // Ensure it is a textual sentence-like structure with at least two words
      if (!isCodeLike && /[a-zA-Z]/.test(trimmed) && trimmed.split(/\s+/).length >= 2) {
        return { classification: 'A', explanation: 'User-facing plain-text JSX text block inside TSX/JSX file' };
      }
    }
  }

  // If inside a JSON file representing user-facing descriptions
  if (file.endsWith('.json')) {
    // check if it is part of a key or value
    const matchLineRegex = new RegExp(`"[^"]*${word}[^"]*"\\s*:`, 'i');
    if (matchLineRegex.test(lineStr)) {
      return { classification: 'B', explanation: 'JSON metadata schema developer keys' };
    }
    return { classification: 'A', explanation: 'User-facing JSON text value' };
  }

  // Heuristic for user-facing English strings in code:
  // Usually inside quotation marks, but not doing variable declaration
  const insideStringMatch = lineStr.match(/["'`]([^"'`]*)\1/);
  const isDecl = trimmed.startsWith('const ') || trimmed.startsWith('let ') || trimmed.startsWith('var ') || trimmed.trim().endsWith(':') || trimmed.trim().endsWith(',');
  
  // Specific checks for object literal properties that represent user-facing titles, labels or descriptions
  if (trimmed.includes('title:') || trimmed.includes('description:') || trimmed.includes('subtitle:') || trimmed.includes('placeholder:') || trimmed.includes('label:') || trimmed.includes('message:') || trimmed.includes('text:')) {
    if (trimmed.includes("'") || trimmed.includes('"') || trimmed.includes('`')) {
      return { classification: 'A', explanation: 'User-facing structural component text details' };
    }
  }

  if (insideStringMatch && !isDecl) {
    return { classification: 'A', explanation: 'User-facing visual text literal inside code file' };
  }

  // If standard user facing messages like alert('...'), addLog('...', '...', '...') or triggerToast('...', '...') or triggerNotification('...', '...')
  if (trimmed.includes('alert(') || trimmed.includes('addLog(') || trimmed.includes('triggerToast(') || trimmed.includes('triggerNotification(') || trimmed.includes('showToast(')) {
    return { classification: 'A', explanation: 'User-facing alert, Toast, UI log or popup message' };
  }

  // Default to B (Technical identifier) if it seems like a variable or code property
  return { classification: 'B', explanation: 'Technical code properties, system states or functional identifiers' };
}

export function runAudit(applyRemediation: boolean = false): { totalMatches: number, counts: Record<string, number>, modifiedFiles: string[], remainingCatA: number } {
  const files = walkDir('./src');
  const allMatches: MatchInfo[] = [];
  const modifiedFiles = new Set<string>();

  for (const file of files) {
    const content = fs.readFileSync(file, 'utf8');
    const lines = content.split('\n');
    let fileModified = false;
    const newLines = [...lines];

    lines.forEach((line, idx) => {
      // Find all word matches in case-insensitive way
      const lowerLine = line.toLowerCase();
      
      searchTerms.forEach(term => {
        let index = 0;
        while ((index = lowerLine.indexOf(term, index)) !== -1) {
          // Check actual word boundaries
          const beforeChar = index > 0 ? lowerLine[index - 1] : '';
          const afterChar = index + term.length < lowerLine.length ? lowerLine[index + term.length] : '';
          
          const isWordStart = beforeChar === '' || !/[a-zA-Z0-9_]/.test(beforeChar);
          const isWordEnd = afterChar === '' || !/[a-zA-Z0-9_]/.test(afterChar);
          
          if (isWordStart && isWordEnd) {
            // Found a valid full word match
            const actualWord = line.slice(index, index + term.length);
            const replacement = usTermsMap[term];
            
            // Apply casing match
            let replacementWord = replacement;
            if (actualWord === actualWord.toUpperCase()) {
              replacementWord = replacement.toUpperCase();
            } else if (actualWord[0] === actualWord[0].toUpperCase()) {
              replacementWord = replacement[0].toUpperCase() + replacement.slice(1);
            }

            const { classification, explanation } = classifyMatch(file, line, term, index);

            allMatches.push({
              file,
              line: idx + 1,
              wordIndex: index,
              matchedWord: actualWord,
              replacementWord,
              lineText: line.trim(),
              classification,
              explanation
            });

            // If applying remediation and category is A, modify the word inside newLines
            if (applyRemediation && classification === 'A') {
              const currentLineText = newLines[idx];
              // replace only at specific index to be ultra-safe
              newLines[idx] = currentLineText.slice(0, index) + replacementWord + currentLineText.slice(index + term.length);
              fileModified = true;
            }
          }
          
          index += term.length;
        }
      });
    });

    if (fileModified) {
      fs.writeFileSync(file, newLines.join('\n'));
      modifiedFiles.add(file);
    }
  }

  // Count classifications
  const counts: Record<string, number> = { A: 0, B: 0, C: 0, D: 0, E: 0 };
  allMatches.forEach(m => {
    counts[m.classification]++;
  });

  const catA = allMatches.filter(m => m.classification === 'A');

  if (!applyRemediation) {
    console.log(`--- SCAN REPORT ---`);
    console.log(`Total found matches: ${allMatches.length}`);
    console.log(`Classifications:`, counts);
    console.log(`Category A Count: ${catA.length}`);
    fs.writeFileSync('./audit_results.json', JSON.stringify(allMatches, null, 2));
    
    // Output top 20 Cat A for diagnostics
    console.log(`\nSample User-Facing (Category A) matches:`);
    catA.slice(0, 30).forEach((m, i) => {
      console.log(`${i+1}. ${m.file}:${m.line} -> "${m.matchedWord}" -> "${m.replacementWord}"\n   Text: ${m.lineText}`);
    });
  }

  return {
    totalMatches: allMatches.length,
    counts,
    modifiedFiles: Array.from(modifiedFiles),
    remainingCatA: applyRemediation ? 0 : catA.length
  };
}

// If run directly
const args = process.argv.slice(2);
if (args.includes('--apply')) {
  console.log('Running audit and applying remediation for Category A...');
  // Run once to remediate
  const result = runAudit(true);
  console.log('REMEDIATION COMPLETED!');
  console.log('Files modified:', result.modifiedFiles.length);
  // Verify with a fresh diagnostic audit scan
  console.log('\nRunning post-remediation validation scan...');
  const verifyResult = runAudit(false);
  console.log(`Validation finished. Remaining Category A occurrences: ${verifyResult.remainingCatA}`);
} else {
  console.log('Running dry-run audit scan...');
  runAudit(false);
}
