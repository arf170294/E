// Safe no-op mock for Node.js modules in browser environment
export const existsSync = () => false;
export const mkdirSync = () => {};
export const readFileSync = () => '';
export const writeFileSync = () => {};
export const join = (...args: string[]) => args.join('/');
export const dirname = (p: string) => p.substring(0, p.lastIndexOf('/')) || '.';
export const resolve = (p: string) => p;
export const basename = (p: string) => p.split('/').pop() || '';

export default {
  existsSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
  join,
  dirname,
  resolve,
  basename
};
