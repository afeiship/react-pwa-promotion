import { readFileSync, writeFileSync } from 'node:fs';

// sass CLI 编译出的 dist/style.css 不带 banner，这里补上，与 rslib 的 js/dts banner 一致。
const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
const meta = [pkg.name, `v${pkg.version}`, pkg.license, pkg.homepage]
  .filter(Boolean)
  .join(' | ');
const banner = `/*! ${meta} */`;

const file = 'dist/style.css';
const css = readFileSync(file, 'utf8');
if (!css.startsWith('/*!')) writeFileSync(file, `${banner}\n${css}`);
console.log(`[banner] ${file}`);
