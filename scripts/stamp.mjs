import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { buildStampComment, buildTime, injectHtmlStamp, readGitInfo, walk } from '@jswork/build-stamp';

const DIR = 'doc_build';
const SW = path.join(DIR, 'sw.js');

const files = walk(DIR);

// 基于「产物内容」计算构建指纹：排除 sw.js（自指），html 先剥掉上一轮的戳再计入
const digest = createHash('sha256');
for (const file of files.sort()) {
  if (file === SW) continue;
  const raw = readFileSync(file);
  const content = file.endsWith('.html') ? injectHtmlStamp(raw.toString('utf8'), '') : raw;
  digest.update(path.relative(DIR, file));
  digest.update('\0');
  digest.update(content);
  digest.update('\0');
}
const buildHash = digest.digest('hex').slice(0, 8);

// 给每个 html 顶部注入构建戳
const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
const git = readGitInfo();
const comment = buildStampComment({
  name: pkg.name,
  version: pkg.version,
  build_time: buildTime(),
  build_hash: buildHash,
  git_commit: git.commit,
  git_branch: git.branch,
});
let stamped = 0;
for (const file of files) {
  if (!file.endsWith('.html')) continue;
  writeFileSync(file, injectHtmlStamp(readFileSync(file, 'utf8'), comment));
  stamped += 1;
}

// Service Worker 的缓存版本复用同一个指纹
writeFileSync(
  SW,
  readFileSync(SW, 'utf8').replace(/(const BUILD = )['"][^'"]*['"]/, `$1${JSON.stringify(buildHash)}`),
);

console.log(`[stamp] build_hash=${buildHash} html=${stamped}`);
