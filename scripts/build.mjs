import {cp, mkdir, readFile, rm, writeFile} from 'node:fs/promises';
import path from 'node:path';
const root = path.resolve(import.meta.dirname, '..');
const out = path.join(root, 'dist');
await rm(out, {recursive: true, force: true});
await mkdir(path.join(out, 'vendor'), {recursive: true});
await cp(path.join(root, 'web'), out, {recursive: true});
const assets = {
  'node_modules/markdown-it/dist/browser/markdown-it.umd.min.js': 'markdown-it.min.js',
  'node_modules/dompurify/dist/purify.min.js': 'purify.min.js',
  'codemirror/lib/codemirror.js': 'codemirror.js',
  'codemirror/lib/codemirror.css': 'codemirror.css',
  'codemirror/overlay.js': 'overlay.js',
  'codemirror/xml/xml.js': 'xml.js',
  'codemirror/markdown/markdown.js': 'markdown.js',
  'codemirror/gfm/gfm.js': 'gfm.js',
  'codemirror/lib/util/continuelist.js': 'continuelist.js',
};
for (const [from, to] of Object.entries(assets)) await cp(path.join(root, from), path.join(out, 'vendor', to));
await cp(path.join(root, 'LICENSE'), path.join(out, 'LICENSE.txt'));
await cp(path.join(root, 'THIRD_PARTY_NOTICES.md'), path.join(out, 'THIRD_PARTY_NOTICES.md'));
await mkdir(path.join(out, 'licenses'), {recursive: true});
await cp(path.join(root, 'LICENSE-CodeMirror'), path.join(out, 'licenses/CodeMirror.txt'));
await cp(path.join(root, 'node_modules/markdown-it/LICENSE'), path.join(out, 'licenses/markdown-it.txt'));
await cp(path.join(root, 'node_modules/dompurify/LICENSE'), path.join(out, 'licenses/DOMPurify.txt'));
await writeFile(path.join(out, '.nojekyll'), '');
console.log('Built Markdown Studio in dist/ with local assets.');
