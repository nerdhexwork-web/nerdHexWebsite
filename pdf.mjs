// node pdf.mjs  ->  rebuilds every guide's PDF in content/pdf/, then the site. Needs Google Chrome.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
const root = import.meta.dirname, build = () => execFileSync('node', [path.join(root, 'build.mjs')], { stdio: 'inherit' });
build();
fs.mkdirSync(path.join(root, 'content/pdf'), { recursive: true });
for (const f of fs.readdirSync(path.join(root, 'print')).filter(f => fs.existsSync(path.join(root, 'content', f.replace('.html', '.json')))))
  execFileSync(process.env.CHROME || 'google-chrome', ['--headless', '--no-sandbox', '--no-pdf-header-footer', '--virtual-time-budget=8000',
    '--print-to-pdf=' + path.join(root, 'content/pdf', f.replace('.html', '.pdf')), pathToFileURL(path.join(root, 'print', f)).href], { stdio: 'pipe' });
build();
