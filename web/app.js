/* Markdown Studio. ISC; original editor by James Taylor / jbt. */
(() => {
  'use strict';
  const $ = (selector) => document.querySelector(selector);
  const KEY = 'markdown-studio-vn:library:v1';
  const THEME_KEY = 'markdown-studio-vn:theme';
  const MAX_FILE = 2 * 1024 * 1024;
  const welcome = `# Một khoảng trống cho ý tưởng ✦

Chào mừng đến **Markdown Studio** — không gian nhỏ để bạn ghi chép, sắp xếp suy nghĩ và viết nên điều có ý nghĩa.

> Viết không chỉ để người khác hiểu. Đôi khi, viết là cách để mình hiểu chính mình.

## Bắt đầu từ những điều đơn giản

Gõ Markdown ở bên trái, xem thành quả ngay bên phải. Mọi thay đổi đều được **tự động lưu trên thiết bị của bạn**.

- **Ghi chú** cho một ngày nhiều ý tưởng
- **Tài liệu** cho dự án bạn đang ấp ủ
- **Bài viết** bạn đã muốn bắt đầu từ lâu

## Một kế hoạch nhỏ

- [x] Mở một trang viết mới
- [x] Dành một khoảng thời gian cho mình
- [ ] Viết xuống ý tưởng đầu tiên

## Markdown có thể làm gì?

| Bạn muốn | Cách viết |
| --- | --- |
| In đậm | **nội dung** |
| In nghiêng | *nội dung* |
| Đoạn mã | \`const idea = 'bắt đầu';\` |

### Một chút mã, một chút sáng tạo

\`\`\`javascript
const homNay = {
  motYTuong: true,
  motTrangViet: 'đang chờ bạn',
};
\`\`\`

---

*Không cần viết thật hay ngay từ đầu. Chỉ cần bắt đầu viết.*
`;
  const uid = () => (crypto.randomUUID ? crypto.randomUUID() : Date.now() + '-' + Math.random().toString(36).slice(2));
  const makeDocument = (title = 'Tài liệu không tên', content = '') => ({id: uid(), title, content, updatedAt: new Date().toISOString()});
  let state;
  let storageAvailable = true;
  let saveTimer;
  let toastTimer;
  let loading = false;
  function validDocument(item) {
    return item && typeof item.id === 'string' && item.id.length > 0 && typeof item.title === 'string' && typeof item.content === 'string' && item.content.length <= MAX_FILE && typeof item.updatedAt === 'string';
  }
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (saved && Array.isArray(saved.documents) && saved.documents.length && saved.documents.every(validDocument)) {
      state = saved;
      if (!state.documents.some((d) => d.id === state.activeId)) state.activeId = state.documents[0].id;
    }
  } catch (_) { storageAvailable = false; }
  if (!state) { const first = makeDocument('Một khoảng trống cho ý tưởng', welcome); state = {version: 1, activeId: first.id, documents: [first]}; }
  const active = () => state.documents.find((d) => d.id === state.activeId);
  const md = window.markdownit({html: false, linkify: true, breaks: false, typographer: true});
  md.renderer.rules.image = (tokens, index) => {
    const token = tokens[index];
    const src = token.attrGet('src') || '';
    const label = md.utils.escapeHtml(token.content || 'Hình ảnh bên ngoài');
    if (/^data:image\/(?:png|jpeg|webp|gif);base64,[A-Za-z0-9+/=\s]+$/.test(src)) return '<img alt="' + label + '" src="' + md.utils.escapeHtml(src) + '">';
    const href = /^https?:\/\//i.test(src) && md.validateLink(src) ? ' href="' + md.utils.escapeHtml(src) + '" target="_blank" rel="noopener noreferrer"' : '';
    return '<a class="image-placeholder"' + href + '>▧ ' + label + ' ↗</a>';
  };
  md.core.ruler.after('inline', 'task-lists', (parserState) => {
    parserState.tokens.forEach((token, i) => {
      if (token.type !== 'inline' || !token.children || parserState.tokens[i - 1]?.type !== 'paragraph_open' || parserState.tokens[i - 2]?.type !== 'list_item_open') return;
      const first = token.children[0];
      const match = first?.type === 'text' && /^\[([ xX])\]\s/.exec(first.content);
      if (!match) return;
      first.content = first.content.slice(match[0].length);
      const checkbox = new parserState.Token('html_inline', '', 0);
      checkbox.content = '<input type="checkbox" disabled aria-label="Việc cần làm"' + (match[1].toLowerCase() === 'x' ? ' checked' : '') + '>';
      token.children.unshift(checkbox);
      parserState.tokens[i - 2].attrJoin('class', 'task-item');
    });
  });
  const editor = CodeMirror.fromTextArea($('#editor'), {mode: 'gfm', theme: 'studio', lineNumbers: true, lineWrapping: true, tabSize: 2, viewportMargin: 20, extraKeys: {
    Enter: 'newlineAndIndentContinueMarkdownList',
    'Ctrl-B': () => format('bold'), 'Cmd-B': () => format('bold'),
    'Ctrl-I': () => format('italic'), 'Cmd-I': () => format('italic'),
    'Ctrl-S': () => exportMarkdown(), 'Cmd-S': () => exportMarkdown(),
  }});
  editor.getInputField().setAttribute('aria-label', 'Nội dung Markdown');
  editor.getWrapperElement().setAttribute('data-testid', 'markdown-editor');
  function toast(message) { const el = $('#toast'); el.textContent = message; el.hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(() => el.hidden = true, 4000); }
  function persist() {
    clearTimeout(saveTimer);
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
      storageAvailable = true;
      $('#save-status').textContent = 'Đã lưu trên máy';
      $('#save-status').classList.remove('warning');
    } catch (_) {
      storageAvailable = false;
      $('#save-status').textContent = 'Chưa lưu — hãy tải bản sao';
      $('#save-status').classList.add('warning');
    }
  }
  function scheduleSave() { $('#save-status').textContent = 'Đang lưu…'; clearTimeout(saveTimer); saveTimer = setTimeout(persist, 350); }
  function renderList() {
    const query = $('#search-documents').value.toLocaleLowerCase('vi');
    const list = $('#document-list'); list.replaceChildren();
    $('#document-count').textContent = state.documents.length;
    state.documents.filter((d) => (d.title + ' ' + d.content).toLocaleLowerCase('vi').includes(query)).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).forEach((doc) => {
      const button = document.createElement('button'); button.className = 'document-item' + (doc.id === state.activeId ? ' selected' : '');
      button.setAttribute('aria-current', doc.id === state.activeId ? 'page' : 'false');
      const icon = document.createElement('span'); icon.className = 'document-icon'; icon.textContent = '≡';
      const info = document.createElement('span'); info.className = 'document-info';
      const title = document.createElement('strong'); title.textContent = doc.title || 'Tài liệu không tên';
      const excerpt = document.createElement('small'); excerpt.textContent = doc.content.replace(/[#*`>\[\]]/g, '').trim().slice(0, 42) || 'Một ý tưởng đang chờ…';
      info.append(title, excerpt); button.append(icon, info); button.addEventListener('click', () => openDocument(doc.id)); list.append(button);
    });
    if (!list.childElementCount) { const empty = document.createElement('p'); empty.className = 'empty'; empty.textContent = 'Chưa tìm thấy tài liệu.'; list.append(empty); }
  }
  function updateMeta() {
    const doc = active(); $('#breadcrumb-title').textContent = doc.title || 'Tài liệu không tên';
    document.title = (doc.title || 'Tài liệu không tên') + ' — Markdown Studio';
    const content = editor.getValue();
    const count = content.trim() ? content.trim().split(/\s+/u).length : 0;
    $('#word-count').textContent = count.toLocaleString('vi-VN') + ' từ';
    $('#character-count').textContent = Array.from(content).length.toLocaleString('vi-VN') + ' ký tự';
    $('#reading-time').textContent = Math.max(1, Math.ceil(count / 200)) + ' phút đọc';
    const date = new Date(doc.updatedAt);
    $('#modified-date').textContent = 'Cập nhật ' + (Number.isFinite(date.getTime()) ? new Intl.DateTimeFormat('vi-VN', {day: '2-digit', month: 'long'}).format(date) : 'hôm nay');
  }
  function renderPreview() {
    const preview = $('#preview');
    preview.innerHTML = DOMPurify.sanitize(md.render(editor.getValue()), {USE_PROFILES: {html: true}, FORBID_TAGS: ['style', 'iframe', 'form'], FORBID_ATTR: ['style']});
    preview.querySelectorAll('a').forEach((a) => {
      a.rel = 'noopener noreferrer';
      if (!a.getAttribute('href')?.startsWith('#')) a.target = '_blank';
    });
    // Markdown images are opt-in: opening a document never contacts an image host.
    preview.querySelectorAll('img').forEach((img) => {
      const src = img.getAttribute('src') || '';
      if (src.startsWith('data:image/')) return;
      const placeholder = document.createElement('a'); placeholder.textContent = '▧ ' + (img.alt || 'Hình ảnh bên ngoài') + ' ↗';
      try { const url = new URL(src); if (url.protocol === 'https:' || url.protocol === 'http:') { placeholder.href = url.href; placeholder.target = '_blank'; placeholder.rel = 'noopener noreferrer'; } } catch (_) {}
      placeholder.className = 'image-placeholder'; img.replaceWith(placeholder);
    });
    const outline = $('#outline'); outline.replaceChildren();
    preview.querySelectorAll('h1,h2,h3').forEach((heading, i) => {
      heading.id = 'section-' + i;
      const link = document.createElement('a'); link.href = '#section-' + i; link.textContent = heading.textContent; link.className = 'outline-level-' + heading.tagName.slice(1);
      link.addEventListener('click', (e) => { e.preventDefault(); heading.scrollIntoView({behavior: 'smooth', block: 'start'}); }); outline.append(link);
    });
    if (!outline.childElementCount) { const empty = document.createElement('p'); empty.className = 'empty'; empty.textContent = 'Thêm tiêu đề với # để tạo mục lục.'; outline.append(empty); }
    updateMeta();
  }
  function closeSidebar() { $('#sidebar').classList.remove('open'); $('#toggle-sidebar').setAttribute('aria-expanded', 'false'); }
  function openDocument(id) {
    persist(); state.activeId = id; loading = true; editor.setValue(active().content); editor.clearHistory(); $('#document-title').value = active().title; loading = false;
    renderPreview(); renderList(); persist(); closeSidebar();
  }
  function addDocument(title, content) {
    const doc = makeDocument(title, content); state.documents.unshift(doc); openDocument(doc.id); toast('Đã tạo tài liệu mới');
  }
  editor.on('change', () => { if (loading) return; active().content = editor.getValue(); active().updatedAt = new Date().toISOString(); renderPreview(); renderList(); scheduleSave(); });
  $('#document-title').addEventListener('input', (e) => { active().title = e.target.value; active().updatedAt = new Date().toISOString(); updateMeta(); renderList(); scheduleSave(); });
  $('#search-documents').addEventListener('input', renderList);
  $('#new-document').addEventListener('click', () => { $('#search-documents').value = ''; addDocument('Tài liệu không tên', '# Ý tưởng mới\n\n'); editor.focus(); });
  function format(kind) {
    const selected = editor.getSelection();
    const templates = {heading: '## ' + (selected || 'Tiêu đề'), bold: '**' + (selected || 'nội dung in đậm') + '**', italic: '*' + (selected || 'nội dung in nghiêng') + '*', link: '[' + (selected || 'tên liên kết') + '](https://example.com)', quote: '> ' + (selected || 'Một điều đáng nhớ'), code: '\n```javascript\n' + (selected || '// Viết đoạn mã của bạn') + '\n```\n', list: '- ' + (selected || 'Mục trong danh sách'), task: '- [ ] ' + (selected || 'Việc cần làm'), table: '\n| Cột 1 | Cột 2 |\n| --- | --- |\n| Nội dung | Nội dung |\n'};
    editor.replaceSelection(templates[kind] || '', 'around'); editor.focus();
  }
  document.querySelectorAll('[data-format]').forEach((button) => button.addEventListener('click', () => format(button.dataset.format)));
  function setView(view) {
    $('#editor-grid').dataset.view = view;
    document.querySelectorAll('[data-view]').forEach((b) => { b.classList.toggle('active', b.dataset.view === view); b.setAttribute('aria-pressed', String(b.dataset.view === view)); });
    requestAnimationFrame(() => editor.refresh());
  }
  document.querySelectorAll('[data-view]').forEach((b) => b.addEventListener('click', () => setView(b.dataset.view)));
  function setTheme(theme) {
    document.documentElement.dataset.theme = theme; $('#theme').setAttribute('aria-label', theme === 'dark' ? 'Bật giao diện sáng' : 'Bật giao diện tối');
    try { localStorage.setItem(THEME_KEY, theme); } catch (_) {}
  }
  let preferredTheme; try { preferredTheme = localStorage.getItem(THEME_KEY); } catch (_) {}
  setTheme(preferredTheme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
  $('#theme').addEventListener('click', () => setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'));
  const fileName = (title) => (title || 'tai-lieu').normalize('NFC').replace(/[<>:"/\\|?*\x00-\x1F]/g, '-').replace(/[. ]+$/g, '').slice(0, 100) || 'tai-lieu';
  function download(text, name, type) {
    const url = URL.createObjectURL(new Blob([text], {type})); const a = document.createElement('a'); a.href = url; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  function exportMarkdown() { persist(); download(editor.getValue(), fileName(active().title) + '.md', 'text/markdown;charset=utf-8'); toast('Đã tải bản Markdown'); }
  $('#export-markdown').addEventListener('click', exportMarkdown);
  function escapeHTML(str) { const el = document.createElement('span'); el.textContent = str; return el.innerHTML; }
  $('#export-html').addEventListener('click', () => {
    const title = escapeHTML(active().title || 'Tài liệu');
    const html = '<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + title + '</title><style>body{font:18px/1.75 system-ui,sans-serif;max-width:800px;margin:48px auto;padding:0 24px;color:#242633}pre{padding:20px;background:#f1f3f7;overflow:auto;border-radius:8px}code{font-family:monospace}table{border-collapse:collapse;width:100%}td,th{border:1px solid #ddd;padding:8px;text-align:left}blockquote{border-left:3px solid #7462df;margin-left:0;padding-left:20px;color:#555}img{max-width:100%}a{color:#6652ce}h1,h2,h3{line-height:1.3}input{accent-color:#7462df}</style></head><body><article>' + $('#preview').innerHTML + '</article></body></html>';
    download(html, fileName(active().title) + '.html', 'text/html;charset=utf-8'); toast('Đã xuất trang HTML độc lập');
  });
  $('#print').addEventListener('click', () => window.print());
  $('#import-document').addEventListener('click', () => $('#file-input').click());
  $('#file-input').addEventListener('change', async (e) => {
    const file = e.target.files[0]; e.target.value = ''; if (!file) return;
    if (file.size > MAX_FILE) return toast('Tài liệu quá lớn. Vui lòng chọn file dưới 2 MB.');
    try { addDocument(file.name.replace(/\.(md|markdown|txt)$/i, ''), (await file.text()).replace(/^\uFEFF/, '')); } catch (_) { toast('Không đọc được file này.'); }
  });
  $('#backup').addEventListener('click', () => { persist(); download(JSON.stringify(state, null, 2), 'markdown-studio-backup-' + new Date().toISOString().slice(0, 10) + '.json', 'application/json'); toast('Đã tải bản sao lưu thư viện'); });
  $('#restore').addEventListener('click', () => $('#restore-input').click());
  $('#restore-input').addEventListener('change', async (e) => {
    const file = e.target.files[0]; e.target.value = ''; if (!file) return;
    if (file.size > 10 * MAX_FILE) return toast('Bản sao lưu quá lớn (tối đa 20 MB).');
    try {
      const data = JSON.parse(await file.text());
      if (!Array.isArray(data.documents) || !data.documents.length || data.documents.length > 500 || !data.documents.every(validDocument)) throw new Error('format');
      const imported = data.documents.map((d) => ({...d, id: uid(), title: d.title.slice(0, 160)}));
      state.documents.push(...imported); $('#search-documents').value = ''; openDocument(imported[0].id); toast('Đã thêm ' + imported.length + ' tài liệu từ bản sao lưu');
    } catch (_) { toast('Bản sao lưu không hợp lệ. Các tài liệu hiện tại vẫn được giữ.'); }
  });
  $('#delete-document').addEventListener('click', () => {
    if (!confirm('Xóa “' + (active().title || 'Tài liệu không tên') + '”? Hãy tải bản sao trước nếu bạn cần giữ lại.')) return;
    state.documents = state.documents.filter((d) => d.id !== state.activeId);
    if (!state.documents.length) state.documents.push(makeDocument());
    $('#search-documents').value = ''; openDocument(state.documents[0].id); toast('Đã xóa tài liệu');
  });
  $('#toggle-sidebar').addEventListener('click', () => { const open = $('#sidebar').classList.toggle('open'); $('#toggle-sidebar').setAttribute('aria-expanded', String(open)); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeSidebar(); if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') { e.preventDefault(); exportMarkdown(); } });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') persist(); });
  window.addEventListener('pagehide', persist);
  loading = true; editor.setValue(active().content); $('#document-title').value = active().title; loading = false;
  renderList(); renderPreview(); persist();
  if (matchMedia('(max-width: 760px)').matches) setView('edit');
  window.addEventListener('resize', () => editor.refresh());
})();
