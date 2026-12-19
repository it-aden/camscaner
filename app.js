'use strict';
/* ===== helpers ===== */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const LS = { get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } }, set(k, v) { localStorage.setItem(k, JSON.stringify(v)) } };
const LANGS = [['ar', 'العربية'], ['en', 'English'], ['fr', 'Français'], ['es', 'Español'], ['de', 'Deutsch'], ['tr', 'Türkçe'], ['pt', 'Português']];
const OCRL = [['ara', 'العربية'], ['eng', 'English'], ['fra', 'Français'], ['spa', 'Español'], ['deu', 'Deutsch'], ['tur', 'Türkçe'], ['por', 'Português'], ['ita', 'Italiano'], ['rus', 'Русский'], ['ind', 'Bahasa Indonesia'], ['hin', 'हिन्दी'], ['urd', 'اردو'], ['fas', 'فارسی'], ['chi_sim', '简体中文'], ['jpn', '日本語'], ['kor', '한국어']], BUNDLED = ['ara', 'eng'];
const devL = (navigator.language || 'en').toLowerCase(), DL = LANGS.some(l => l[0] === devL.slice(0, 2)) ? devL.slice(0, 2) : 'en';
const cfg = Object.assign({ sort: 'date', lang: DL, ocrLangs: ['ara', 'eng'], pdf: /-(us|ca|mx|ph)$/.test(devL) ? 'letter' : 'a4', q: 0.85, filter: 'magic', view: 'grid' }, LS.get('cfg', {}));
const saveCfg = () => LS.set('cfg', cfg);
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const toBlob = (c, q = .9) => new Promise(r => c.toBlob(r, 'image/jpeg', q));
const sleep = ms => new Promise(r => setTimeout(r, ms));

/* ===== i18n ===== */
const TR = {
  ar: { app: 'ماسح المستندات', docs: 'مستنداتي', tools: 'الأدوات', me: 'الإعدادات', search: 'ابحث في المستندات والنصوص', empty: 'لا توجد مستندات بعد<br>اضغط زر الكاميرا لبدء المسح', page: 'صفحة', pages: 'صفحات',
    doc: 'مستند', id: 'بطاقة', ocr: 'نص', importImg: 'استيراد صور', merge: 'دمج مستندات', scanDoc: 'مسح مستند', scanId: 'بطاقة هوية', scanOcr: 'استخراج نص', settings: 'الإعدادات',
    lang: 'اللغة', pdfSize: 'حجم PDF', a4: 'A4', fit: 'حسب الصورة', quality: 'جودة الصور', defFilter: 'الفلتر الافتراضي', clear: 'حذف كل البيانات', clearQ: 'حذف جميع المستندات نهائياً؟',
    magic: 'تلقائي', orig: 'الأصل', bw: 'أبيض وأسود', gray: 'رمادي', light: 'إضاءة', crop: 'قص', rotate: 'تدوير', save: 'حفظ', cancel: 'إلغاء', done: 'تم', auto: 'تلقائي', full: 'كامل',
    bright: 'السطوع', contrast: 'التباين', rename: 'إعادة تسمية', del: 'حذف', delQ: 'حذف نهائياً؟', share: 'مشاركة PDF', dlPdf: 'تنزيل PDF', imgs: 'مشاركة كصور', edit: 'تعديل', moveA: 'تقديم', moveB: 'تأخير', add: 'إضافة صفحة',
    ocrRun: 'استخراج النص', copy: 'نسخ', copied: 'تم النسخ', txt: 'ملف TXT', ocrLoad: 'جارٍ تحميل محرك النص…', ocrFail: 'تعذّر تشغيل محرك استخراج النص', camFail: 'تعذر فتح الكاميرا، اختر صورة', hint: 'وجّه الكاميرا نحو المستند',
    idBack: 'الآن صوّر الوجه الخلفي', idFront: 'صوّر الوجه الأمامي', processing: 'جارٍ المعالجة…', select: 'تحديد', selN: 'محدد', mergeDone: 'تم الدمج', retake: 'إعادة', noText: 'لم يُعثر على نص', name: 'الاسم', ok: 'موافق', scan: 'مسح', lang2: 'English', tourch: 'الفلاش', created: 'تم الإنشاء', sign: 'توقيع', textT: 'نص', wm: 'علامة مائية', qr: 'قارئ QR', folder: 'نقل إلى مجلد', folderQ: 'اسم المجلد (فارغ = بدون)', all: 'الكل', autoCap: 'التقاط تلقائي', clearSig: 'مسح', useSaved: 'التوقيع المحفوظ', qrNo: 'المتصفح لا يدعم قراءة QR', open: 'فتح', signHere: 'وقّع هنا', textQ: 'النص', trash: 'سلة المحذوفات', restore: 'استعادة', delForever: 'حذف نهائي', trashEmpty: 'السلة فارغة', pinLock: 'قفل التطبيق (PIN)', setPin: 'أدخل رمزاً من 4 أرقام', confirmPin: 'أعد إدخال الرمز', enterPin: 'أدخل الرمز', wrongPin: 'رمز خاطئ', pinMismatch: 'الرمزان غير متطابقين', draw: 'رسم', hl: 'تمييز', moved: 'نُقل إلى السلة', word: 'تصدير Word', pdfPw: 'PDF بكلمة سر', pwQ: 'كلمة السر', backup: 'نسخ احتياطي لكل المستندات', restoreB: 'استعادة نسخة احتياطية', restored: 'تمت الاستعادة', letter: 'Letter (أمريكي)', ocrLangs: 'لغات استخراج النص', ocrLangsHint: 'العربية والإنجليزية تعملان دون إنترنت. اللغات الأخرى تُنزَّل مرة واحدة.', needNet: 'يلزم اتصال بالإنترنت لتنزيل اللغة', spdf: 'PDF قابل للبحث', selPages: 'تحديد صفحات', undo: 'تراجع', redo: 'إعادة', fltr: 'فلاتر', adj: 'ضبط', addT: 'إضافة', drawT: 'رسم', cropHint: 'اسحب الزوايا والحواف لضبط حدود المستند', folders: 'المجلدات', emptyT: 'لا توجد مستندات بعد', emptyP: 'صوّر أول مستند، أو استورد صوراً وملفات PDF من الأدوات.', folderHint: 'لتنظيم مستنداتك، افتح قائمة المستند (⋮) واختر «نقل إلى مجلد».', erase: 'ممحاة', sharp: 'حاد', importPdf: 'استيراد PDF', sort: 'ترتيب المستندات', byDate: 'الأحدث', byName: 'الاسم', pdfBuild: 'جارٍ إنشاء PDF قابل للبحث…' },
  en: { app: 'Doc Scanner', docs: 'Documents', tools: 'Tools', me: 'Settings', search: 'Search documents & text', empty: 'No documents yet<br>Tap the camera button to scan', page: 'page', pages: 'pages',
    doc: 'Document', id: 'ID Card', ocr: 'Text', importImg: 'Import images', merge: 'Merge docs', scanDoc: 'Scan document', scanId: 'ID card', scanOcr: 'Extract text', settings: 'Settings',
    lang: 'Language', pdfSize: 'PDF size', a4: 'A4', fit: 'Fit image', quality: 'Image quality', defFilter: 'Default filter', clear: 'Delete all data', clearQ: 'Delete all documents permanently?',
    magic: 'Auto', orig: 'Original', bw: 'B&W', gray: 'Gray', light: 'Light', crop: 'Crop', rotate: 'Rotate', save: 'Save', cancel: 'Cancel', done: 'Done', auto: 'Auto', full: 'Full',
    bright: 'Brightness', contrast: 'Contrast', rename: 'Rename', del: 'Delete', delQ: 'Delete permanently?', share: 'Share PDF', dlPdf: 'Download PDF', imgs: 'Share as images', edit: 'Edit', moveA: 'Move earlier', moveB: 'Move later', add: 'Add page',
    ocrRun: 'Extract text', copy: 'Copy', copied: 'Copied', txt: 'TXT file', ocrLoad: 'Loading OCR engine…', ocrFail: 'Could not start the text engine', camFail: 'Camera unavailable, pick an image', hint: 'Point the camera at the document',
    idBack: 'Now scan the back side', idFront: 'Scan the front side', processing: 'Processing…', select: 'Select', selN: 'selected', mergeDone: 'Merged', retake: 'Retake', noText: 'No text found', name: 'Name', ok: 'OK', scan: 'Scan', lang2: 'العربية', tourch: 'Flash', created: 'Created', sign: 'Sign', textT: 'Text', wm: 'Watermark', qr: 'QR reader', folder: 'Move to folder', folderQ: 'Folder name (empty = none)', all: 'All', autoCap: 'Auto capture', clearSig: 'Clear', useSaved: 'Saved signature', qrNo: 'QR reading not supported', open: 'Open', signHere: 'Sign here', textQ: 'Text', trash: 'Trash', restore: 'Restore', delForever: 'Delete forever', trashEmpty: 'Trash is empty', pinLock: 'App lock (PIN)', setPin: 'Enter a 4-digit PIN', confirmPin: 'Re-enter PIN', enterPin: 'Enter PIN', wrongPin: 'Wrong PIN', pinMismatch: 'PINs do not match', draw: 'Draw', hl: 'Highlight', moved: 'Moved to trash', word: 'Export Word', pdfPw: 'Password-protected PDF', pwQ: 'Password', backup: 'Back up all documents', restoreB: 'Restore backup', restored: 'Restored', letter: 'US Letter', ocrLangs: 'Text languages', ocrLangsHint: 'Arabic and English work offline. Other languages download once.', needNet: 'Internet is needed to download the language', spdf: 'Searchable PDF', selPages: 'Select pages', undo: 'Undo', redo: 'Redo', fltr: 'Filters', adj: 'Adjust', addT: 'Add', drawT: 'Draw', cropHint: 'Drag corners and edges to fit the document', folders: 'Folders', emptyT: 'No documents yet', emptyP: 'Scan your first document, or import images and PDFs from Tools.', folderHint: 'To organize documents, open a document menu (⋮) and choose “Move to folder”.', erase: 'Eraser', sharp: 'Sharp', importPdf: 'Import PDF', sort: 'Sort documents', byDate: 'Newest', byName: 'Name', pdfBuild: 'Building searchable PDF…' }
};
Object.assign(TR, typeof I18N_EXTRA !== 'undefined' ? I18N_EXTRA : {});
Object.assign(TR.ar, { k_inv: 'فواتير', k_con: 'عقود', k_id: 'هويات', k_rec: 'إيصالات', k_frm: 'نماذج', kind: 'التصنيف التلقائي', diag: 'سجل التشخيص', diagE: 'لا أحداث', diagC: 'نسخ' });
Object.assign(TR.en, { k_inv: 'Invoices', k_con: 'Contracts', k_id: 'IDs', k_rec: 'Receipts', k_frm: 'Forms', kind: 'Auto category', diag: 'Diagnostics log', diagE: 'No events', diagC: 'Copy' });
Object.assign(TR.ar, { book: 'كتاب', exp: 'المصروفات', expTot: 'الإجمالي', expCsv: 'تصدير CSV', expE: 'صوّر إيصالاتك واستخرج نصها لتظهر هنا', expAll: 'كل المستندات', expAmt: 'المبلغ', expMer: 'المتجر', expDate: 'التاريخ', bio: 'فتح بالبصمة / الوجه', bioReason: 'افتح التطبيق', bioNo: 'البصمة غير متاحة على هذا الجهاز', fDate: 'تاريخ اليوم', fNote: 'ملاحظة', fNoteQ: 'نص الملاحظة' });
Object.assign(TR.en, { book: 'Book', exp: 'Expenses', expTot: 'Total', expCsv: 'Export CSV', expE: 'Scan receipts and run text extraction to list them here', expAll: 'All documents', expAmt: 'Amount', expMer: 'Merchant', expDate: 'Date', bio: 'Fingerprint / Face unlock', bioReason: 'Unlock the app', bioNo: 'Biometrics unavailable on this device', fDate: "Today's date", fNote: 'Note', fNoteQ: 'Note text' });
Object.assign(TR.ar, { redact: 'تعتيم', ln: 'خط', ar: 'سهم', rc: 'مربع', el: 'دائرة', size: 'الحجم', opac: 'الشفافية', rotT: 'تدوير', editT: 'تعديل', dup: 'تكرار', front: 'للأمام', addImg: 'صورة', fontT: 'الخط', colorT: 'اللون', width: 'السمك', applyAll: 'تطبيق على كل الصفحات', applied: 'تم التطبيق', stPaid: 'مدفوع', stOk: 'معتمد', stDraft: 'مسودة', stCopy: 'نسخة', stConf: 'سري', stamps: 'أختام', shapes: 'أشكال' });
Object.assign(TR.en, { redact: 'Redact', ln: 'Line', ar: 'Arrow', rc: 'Box', el: 'Circle', size: 'Size', opac: 'Opacity', rotT: 'Rotate', editT: 'Edit', dup: 'Duplicate', front: 'To front', addImg: 'Image', fontT: 'Font', colorT: 'Color', width: 'Width', applyAll: 'Apply to all pages', applied: 'Applied', stPaid: 'PAID', stOk: 'APPROVED', stDraft: 'DRAFT', stCopy: 'COPY', stConf: 'CONFIDENTIAL', stamps: 'Stamps', shapes: 'Shapes' });
Object.assign(TR.ar, { theme: 'المظهر', thDark: 'ليلي', thLight: 'نهاري', thAuto: 'حسب الجهاز' });
Object.assign(TR.en, { theme: 'Appearance', thDark: 'Night', thLight: 'Day', thAuto: 'System' });
if (typeof I18N_UX !== 'undefined') for (const k in I18N_UX) TR[k] = Object.assign(TR[k] || {}, I18N_UX[k]);
const t = k => TR[cfg.lang]?.[k] ?? TR.en[k] ?? k;
function applyTheme() { const v = cfg.theme === 'light' || (cfg.theme === 'auto' && matchMedia('(prefers-color-scheme:light)').matches) ? 'light' : 'dark'; document.documentElement.dataset.theme = v; const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = v === 'light' ? '#f6f3ff' : '#0b0a24' }
matchMedia('(prefers-color-scheme:light)').addEventListener && matchMedia('(prefers-color-scheme:light)').addEventListener('change', () => cfg.theme === 'auto' && applyTheme());
function applyLang() { document.documentElement.lang = cfg.lang; document.documentElement.dir = cfg.lang === 'ar' ? 'rtl' : 'ltr'; document.title = t('app') }

/* ===== icons ===== */
const P = {
  cam: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>', search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>', grid: '<rect x="4" y="4" width="7" height="7"/><rect x="13" y="4" width="7" height="7"/><rect x="4" y="13" width="7" height="7"/><rect x="13" y="13" width="7" height="7"/>',
  list: '<path d="M4 6h16M4 12h16M4 18h16"/>', back: '<path d="M5 12h14M13 6l6 6-6 6"/>', more: '<circle cx="12" cy="5" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="12" cy="19" r="1.2"/>', check: '<path d="M5 12l5 5 9-10"/>',
  flash: '<path d="M13 2L5 14h6l-1 8 8-12h-6z"/>', close: '<path d="M6 6l12 12M18 6L6 18"/>', rot: '<path d="M20 11a8 8 0 10-2.5 6"/><path d="M20 4v7h-7"/>', crop: '<path d="M6 2v16h16M2 6h16v16"/>', filter: '<circle cx="9" cy="12" r="6"/><circle cx="15" cy="12" r="6"/>',
  share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 10.6l6.8-4M8.6 13.4l6.8 4"/>', pdf: '<path d="M6 2h9l5 5v15H6z"/><path d="M14 2v6h6M9 14h6M9 18h6"/>', text: '<path d="M4 6h16M12 6v14M8 20h8"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14"/>', edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>', img: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 17l-5-5-9 8"/>',
  id: '<rect x="2" y="5" width="20" height="14" rx="2"/><circle cx="8" cy="12" r="2.2"/><path d="M13 10h6M13 14h5M5 16.5c.8-1.5 4.2-1.5 5 0"/>', home: '<path d="M3 11l9-8 9 8v10H3z"/><path d="M9 21v-7h6v7"/>', tools: '<path d="M14 6l4 4-9 9H5v-4zM12 8l4 4"/>', user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 15-5 16 0"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', merge: '<path d="M6 3v6a6 6 0 006 6h0a6 6 0 016 6M18 3v6a6 6 0 01-6 6"/>', up: '<path d="M12 19V5M5 12l7-7 7 7"/>', down: '<path d="M12 5v14M5 12l7 7 7-7"/>', gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
  docI: '<path d="M6 2h9l5 5v15H6z"/><path d="M14 2v6h6"/>', flip: '<path d="M4 8h13l-3-3M20 16H7l3 3"/>', full: '<rect x="4" y="4" width="16" height="16"/>', undo: '<path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 010 12h-3"/>', redo: '<path d="M15 14l5-5-5-5"/><path d="M20 9H10a6 6 0 000 12h3"/>', scan: '<path d="M4 8V5a1 1 0 011-1h3M16 4h3a1 1 0 011 1v3M20 16v3a1 1 0 01-1 1h-3M8 20H5a1 1 0 01-1-1v-3"/>', pen: '<path d="M3 21l3-1 13-13-2-2L4 18zM14 6l4 4"/>', qr: '<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><path d="M14 14h3v3h-3zM20 14v7M14 20h3"/>', folder: '<path d="M3 6h7l2 2h9v11H3z"/>',
  auto: '<path d="M4 8V4h4M20 8V4h-4M4 16v4h4M20 16v4h-4"/><path d="M9 12h6"/>'
};
P.cash = '<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 9v.01M18 15v.01"/>';
const ic = n => `<svg viewBox="0 0 24 24">${P[n]}</svg>`;
const ibtn = (n, id, extra = '') => `<button class="ib ${extra}" id="${id}" aria-label="${n === 'back' ? t('aBack') : n === 'more' ? t('aMore') : (TR[cfg.lang]?.[n] ?? TR.en[n] ?? n)}">${ic(n)}</button>`;
const LOG = []; const dlog = m => { LOG.push(new Date().toLocaleTimeString() + ' ' + String(m).slice(0, 300)); if (LOG.length > 80) LOG.shift() };
window.addEventListener('error', e => dlog('ERR ' + e.message)); window.addEventListener('unhandledrejection', e => dlog('REJ ' + (e.reason && e.reason.message || e.reason)));
const KINDS = [['inv', /invoice|bill to|tax|vat|total due|فاتورة|الضريبة|المبلغ المستحق/i], ['rec', /receipt|cashier|change due|thank you|إيصال|سند|الكاشير|شكرا لزيارتكم/i], ['con', /agreement|contract|hereby|party|terms and conditions|عقد|اتفاقية|الطرف الأول|الطرف الثاني/i], ['id', /passport|identity|id card|date of birth|nationality|هوية|جواز|تاريخ الميلاد|الجنسية|رقم الهوية/i], ['frm', /application form|signature|please fill|نموذج|طلب|توقيع المتقدم/i]];
const kindOf = tx => { if (!tx) return ''; let best = '', n = 0; for (const [k, re] of KINDS) { const m = tx.match(new RegExp(re.source, 'gi')); if (m && m.length > n) { n = m.length; best = k } } return best };
const buzz = ms => { try { navigator.vibrate && navigator.vibrate(ms) } catch (e) { } };

/* ===== storage ===== */
const metaOf = d => ({ id: d.id, name: d.name, folder: d.folder || '', created: d.created, updated: d.updated, deleted: d.deleted || 0, thumb: d.thumb || d.pages[0]?.thumb || '', count: d.pages.length, text: d.pages.map(p => p.text || '').join(' ').toLowerCase().slice(0, 20000) });
const DB = {
  db: null,
  open() { return new Promise((res, rej) => { const r = indexedDB.open('scanner', 2); r.onupgradeneeded = () => { const d = r.result; if (!d.objectStoreNames.contains('docs')) d.createObjectStore('docs', { keyPath: 'id' }); if (!d.objectStoreNames.contains('meta')) d.createObjectStore('meta', { keyPath: 'id' }) }; r.onsuccess = () => { this.db = r.result; this.migrate().then(res, rej) }; r.onerror = () => rej(r.error) }) },
  st(n, m) { return this.db.transaction(n, m).objectStore(n) },
  rq(r) { return new Promise((res, rej) => { r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error) }) },
  tx(fn) { const t = this.db.transaction(['docs', 'meta'], 'readwrite'); fn(t.objectStore('docs'), t.objectStore('meta')); return new Promise((res, rej) => { t.oncomplete = res; t.onerror = t.onabort = () => rej(t.error) }) },
  all() { return this.rq(this.st('docs', 'readonly').getAll()) }, allMeta() { return this.rq(this.st('meta', 'readonly').getAll()) }, get(id) { return this.rq(this.st('docs', 'readonly').get(id)) },
  put(d) { return this.tx((a, m) => { a.put(d); m.put(metaOf(d)) }) }, del(id) { return this.tx((a, m) => { a.delete(id); m.delete(id) }) }, clear() { return this.tx((a, m) => { a.clear(); m.clear() }) },
  async migrate() { if (await this.rq(this.st('meta', 'readonly').count())) return; for (const d of await this.all()) await this.tx((a, m) => m.put(metaOf(d))) }
};
async function saveDoc(d) { d.updated = Date.now(); d.thumb = d.pages[0]?.thumb || ''; await DB.put(d) }
async function softDel(id) { const d = await DB.get(id); if (d) { d.deleted = Date.now(); await DB.put(d) } }
async function saveDoc(d) { d.updated = Date.now(); d.thumb = d.pages[0]?.thumb || ''; await DB.put(d) }

/* ===== UI plumbing ===== */
const app = $('#app'); let cleanupFn = null, backFn = null;
let curLv = 0;
function mount(html, { cls = '', cleanup = null, back = null, lv = 1 } = {}) {
  const up = lv === 'up', L = up ? 3 : lv, dir = up ? 'up' : L > curLv ? 'fwd' : L < curLv ? 'bck' : ''; curLv = L;
  if (cleanupFn) { try { cleanupFn() } catch { } } cleanupFn = cleanup; backFn = back;
  const old = app.lastElementChild; let ghost = null;
  if (dir && old && old.classList.contains('screen') && !matchMedia('(prefers-reduced-motion:reduce)').matches) { ghost = old.cloneNode(true); ghost.querySelectorAll('[id]').forEach(n => n.removeAttribute('id')); ghost.classList.remove('fwd', 'bck', 'up'); ghost.classList.add('ghost', 'g-' + dir); ghost.style.transform = ''; ghost.style.setProperty('--x', (window.SWX || 0) + 'px'); ghost.inert = true }
  window.SWX = 0; app.innerHTML = ''; const el = document.createElement('div'); el.className = 'screen ' + cls + ' ' + dir; el.innerHTML = html;
  if (ghost && dir !== 'bck') app.appendChild(ghost); app.appendChild(el); if (ghost && dir === 'bck') app.appendChild(ghost);
  if (ghost) setTimeout(() => ghost.remove(), 420);
  if (!NATIVE) history.pushState({}, ''); return el;
}
addEventListener('popstate', () => { if (backFn) backFn() });
let toastT; function toast(m, act, fn) { const e = $('#toast'); e.textContent = m; if (act) { const b = document.createElement('button'); b.textContent = act; b.onclick = () => { e.classList.remove('on'); fn() }; e.appendChild(b) } e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('on'), act ? 5000 : 2200) }
async function restore(ids) { for (const id of ids) { const d = await DB.get(id); if (d) { delete d.deleted; d.deleted = 0; await DB.put(d) } } }
function busy(msg) { const e = document.createElement('div'); e.className = 'busy'; e.innerHTML = `<div style="text-align:center"><div class="spin" style="margin:auto"></div><div style="margin-top:12px;color:#456">${msg || t('processing')}</div></div>`; app.appendChild(e); return () => e.remove() }
function sheet(html) {
  const bg = document.createElement('div'); bg.className = 'sheet-bg'; bg.innerHTML = `<div class="sheet">${html}</div>`; app.appendChild(bg);
  const sh = $('.sheet', bg), close = () => { if (bg._c) return; bg._c = 1; bg.classList.add('out'); setTimeout(() => bg.remove(), 220) }; bg.addEventListener('click', e => { if (e.target === bg) close() });
  let y0 = 0, dy = 0, dr = false, t0 = 0, id = -1;
  sh.addEventListener('pointerdown', e => { y0 = e.clientY; dy = 0; dr = false; t0 = Date.now(); id = e.pointerId });
  sh.addEventListener('pointermove', e => { if (e.pointerId !== id) return; dy = e.clientY - y0; if (!dr) { if (dy > 10 && sh.scrollTop <= 0 && !e.target.closest('textarea,input,select')) { dr = true; sh.style.animation = 'none'; sh.style.transition = 'none'; sh.setPointerCapture(id) } else return } sh.style.transform = `translateY(${Math.max(0, dy)}px)`; bg.style.background = `rgba(10,14,30,${.5 * Math.max(0, 1 - dy / 500)})` });
  const end = () => { if (!dr) return; dr = false; if (dy > 110 || dy / Math.max(1, Date.now() - t0) > .6) { sh.style.transition = 'transform .2s cubic-bezier(.4,0,1,1)'; sh.style.transform = 'translateY(100%)'; close() } else { sh.style.transition = 'transform .25s cubic-bezier(.32,.72,0,1)'; sh.style.transform = ''; bg.style.background = '' } };
  sh.addEventListener('pointerup', end); sh.addEventListener('pointercancel', end);
  return { el: sh, close };
}
function menu(items) { // [{ic,label,fn,d}]
  const s = sheet(items.map((m, i) => `<button class="mi ${m.d ? 'd' : ''}" data-i="${i}">${ic(m.ic)}<span>${m.label}</span></button>`).join(''));
  $$('.mi', s.el).forEach(b => b.onclick = () => { s.close(); items[b.dataset.i].fn() }); return s;
}
function prompt2(title, val) {
  return new Promise(res => {
    const s = sheet(`<h2>${title}</h2><input class="t" value="${val.replace(/"/g, '&quot;')}"><div class="btns"><button class="pill o" id="c">${t('cancel')}</button><button class="pill" id="o">${t('ok')}</button></div>`);
    const inp = $('input', s.el); inp.focus(); inp.select();
    $('#c', s.el).onclick = () => { s.close(); res(null) }; $('#o', s.el).onclick = () => { s.close(); res(inp.value.trim() || val) };
  });
}
const confirm2 = msg => new Promise(res => { const s = sheet(`<h2>${msg}</h2><div class="btns"><button class="pill o" id="c">${t('cancel')}</button><button class="pill" id="o" style="background:var(--red)">${t('del')}</button></div>`); $('#c', s.el).onclick = () => { s.close(); res(false) }; $('#o', s.el).onclick = () => { s.close(); res(true) } });

/* ===== image engine ===== */
async function bmp(blob) { try { return await createImageBitmap(blob, { imageOrientation: 'from-image' }) } catch { return await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = URL.createObjectURL(blob) }) } }
async function srcCanvas(blob, max = 2600) {
  const b = await bmp(blob), w = b.width || b.naturalWidth, h = b.height || b.naturalHeight, s = Math.min(1, max / Math.max(w, h));
  const c = cnv(Math.round(w * s), Math.round(h * s)); c.getContext('2d').drawImage(b, 0, 0, c.width, c.height); b.close && b.close(); return c;
}
const DEF = [[.05, .05], [.95, .05], [.95, .95], [.05, .95]];

function detect(src, sw, sh) { // returns normalized [TL,TR,BR,BL] or null
  const w = 150, h = Math.max(8, Math.round(sh * w / sw)), c = cnv(w, h), x = c.getContext('2d', { willReadFrequently: true });
  x.drawImage(src, 0, 0, w, h); const d = x.getImageData(0, 0, w, h).data, n = w * h;
  let g = new Float32Array(n); for (let i = 0; i < n; i++) g[i] = .299 * d[i * 4] + .587 * d[i * 4 + 1] + .114 * d[i * 4 + 2];
  const b = new Float32Array(n); // 3x3 box blur
  for (let y = 0; y < h; y++)for (let xx = 0; xx < w; xx++) { let s = 0, k = 0; for (let dy = -1; dy <= 1; dy++)for (let dx = -1; dx <= 1; dx++) { const X = xx + dx, Y = y + dy; if (X >= 0 && Y >= 0 && X < w && Y < h) { s += g[Y * w + X]; k++ } } b[y * w + xx] = s / k }
  const hist = new Array(256).fill(0); for (let i = 0; i < n; i++)hist[b[i] | 0]++;
  let sum = 0; for (let i = 0; i < 256; i++)sum += i * hist[i]; let sB = 0, wB = 0, best = 0, thr = 128;
  for (let i = 0; i < 256; i++) { wB += hist[i]; if (!wB) continue; const wF = n - wB; if (!wF) break; sB += i * hist[i]; const mB = sB / wB, mF = (sum - sB) / wF, v = wB * wF * (mB - mF) ** 2; if (v > best) { best = v; thr = i } }
  let result = null, bestScore = 0;
  for (const inv of [false, true]) {
    const m = new Uint8Array(n); for (let i = 0; i < n; i++)m[i] = (inv ? b[i] <= thr : b[i] > thr) ? 1 : 0;
    const seen = new Uint8Array(n), st = new Int32Array(n);
    for (let i = 0; i < n; i++) {
      if (!m[i] || seen[i]) continue; let sp = 0, area = 0; st[sp++] = i; seen[i] = 1;
      let a = [1e9, 0, 0], bq = [-1e9, 0, 0], cq = [-1e9, 0, 0], dq = [1e9, 0, 0]; // TL min(x+y), BR max(x+y), TR max(x-y), BL min(x-y)
      while (sp) {
        const p = st[--sp], px = p % w, py = (p / w) | 0; area++;
        const s1 = px + py, s2 = px - py;
        if (s1 < a[0]) a = [s1, px, py]; if (s1 > bq[0]) bq = [s1, px, py]; if (s2 > cq[0]) cq = [s2, px, py]; if (s2 < dq[0]) dq = [s2, px, py];
        if (px > 0 && m[p - 1] && !seen[p - 1]) { seen[p - 1] = 1; st[sp++] = p - 1 } if (px < w - 1 && m[p + 1] && !seen[p + 1]) { seen[p + 1] = 1; st[sp++] = p + 1 }
        if (py > 0 && m[p - w] && !seen[p - w]) { seen[p - w] = 1; st[sp++] = p - w } if (py < h - 1 && m[p + w] && !seen[p + w]) { seen[p + w] = 1; st[sp++] = p + w }
      }
      const fr = area / n; if (fr < .12 || fr > .9) continue;
      const q = [[a[1], a[2]], [cq[1], cq[2]], [bq[1], bq[2]], [dq[1], dq[2]]];
      let ar = 0; for (let k = 0; k < 4; k++) { const p1 = q[k], p2 = q[(k + 1) % 4]; ar += p1[0] * p2[1] - p2[0] * p1[1] } ar = Math.abs(ar) / 2;
      if (ar < .1 * n) continue; const score = area * (inv ? .8 : 1) * Math.min(1, area / ar);
      if (score > bestScore) { bestScore = score; result = q.map(([qx, qy]) => [clamp((qx + .5) / w, 0, 1), clamp((qy + .5) / h, 0, 1)]) }
    }
  }
  return result;
}

let W = null; try { if (typeof Worker !== 'undefined' && typeof OffscreenCanvas !== 'undefined') W = new Worker('imgworker.js') } catch { W = null }
const waits = new Map(), sids = new WeakMap(); let jid = 0, sidN = 0;
if (W) { W.onmessage = e => { const m = e.data, k = m.t === 'loaded' ? 'L' + m.sid : m.id, w = waits.get(k); if (w) { waits.delete(k); w(m) } }; W.onerror = () => { W = null; waits.forEach(w => w({ error: 1 })); waits.clear() } }
const withTimeout = (p, ms) => Promise.race([p, new Promise(r => setTimeout(() => r({ error: 'timeout' }), ms))]);
async function renderBase(p, max, sc) {
  for (let tries = 0; W && tries < 2; tries++) {
    let sid = sids.get(sc);
    if (!sid) { sid = ++sidN; sids.set(sc, sid); const bmp = await createImageBitmap(sc); W.postMessage({ t: 'load', sid, bmp }, [bmp]) }
    const id = ++jid, m = await withTimeout(new Promise(r => { waits.set(id, r); W && W.postMessage({ t: 'render', id, sid, corners: p.corners, max, rot: p.rot || 0, filter: p.filter, br: p.bright || 0, ct: p.contrast || 0 }) }), 30000);
    if (m.missing) { sids.delete(sc); continue } if (m.error || !m.bmp) { if (m.error === 'timeout') W = null; break }
    const c = cnv(m.bmp.width, m.bmp.height); c.getContext('2d').drawImage(m.bmp, 0, 0); m.bmp.close(); return c;
  }
  return coreRender(sc, p.corners.map(([x, y]) => [x * sc.width, y * sc.height]), max, p.rot || 0, p.filter, p.bright || 0, p.contrast || 0);
}
const FONTS = { sans: 'sans-serif', serif: 'Georgia,"Times New Roman",serif', mono: 'ui-monospace,Menlo,monospace', hand: '"Segoe Print","Comic Sans MS",cursive' };
const COLS = ['#111111', '#ffffff', '#e5231b', '#ff7a00', '#ffd400', '#0a8f3c', '#1a5cff', '#7c3aed'];
const fontOf = (s, c) => `${s.bold === false ? '' : 'bold '}${s.w * c.width}px ${FONTS[s.font || 'sans']}`;
function stampBox(c, s) {
  if (s.type === 'img') { const i = STI.get(s.src); if (!i) return null; const w = s.w * c.width; return { w, h: w * i.height / i.width } }
  const x = c.getContext('2d'); x.save(); x.font = fontOf(s, c); const m = x.measureText(s.text); x.restore(); const pd = s.w * c.width * .4; return { w: m.width + pd, h: s.w * c.width * 1.5 };
}
const STI = new Map(), loadI = src => STI.has(src) ? Promise.resolve(STI.get(src)) : new Promise(r => { const i = new Image(); i.onload = () => { STI.set(src, i); r(i) }; i.src = src });
function drawStamps(c, p) {
  const x = c.getContext('2d'); for (const s of p.stamps || []) {
    x.save(); if (s.type !== 'path' && s.type !== 'shape') { x.translate(s.x * c.width, s.y * c.height); if (s.rot) x.rotate(s.rot) }
    if (s.type === 'shape') {
      x.globalAlpha = s.alpha ?? 1; x.strokeStyle = x.fillStyle = s.color; x.lineWidth = s.lw * c.width; x.lineCap = x.lineJoin = 'round'; const X1 = s.x1 * c.width, Y1 = s.y1 * c.height, X2 = s.x2 * c.width, Y2 = s.y2 * c.height; x.beginPath();
      if (s.kind === 'rect') { s.fill ? x.fillRect(Math.min(X1, X2), Math.min(Y1, Y2), Math.abs(X2 - X1), Math.abs(Y2 - Y1)) : x.strokeRect(Math.min(X1, X2), Math.min(Y1, Y2), Math.abs(X2 - X1), Math.abs(Y2 - Y1)) }
      else if (s.kind === 'ellipse') { x.ellipse((X1 + X2) / 2, (Y1 + Y2) / 2, Math.abs(X2 - X1) / 2 || 1, Math.abs(Y2 - Y1) / 2 || 1, 0, 0, 7); x.stroke() }
      else { x.moveTo(X1, Y1); x.lineTo(X2, Y2); if (s.kind === 'arrow') { const a = Math.atan2(Y2 - Y1, X2 - X1), L = Math.max(14, s.lw * c.width * 4); x.moveTo(X2, Y2); x.lineTo(X2 - L * Math.cos(a - .45), Y2 - L * Math.sin(a - .45)); x.moveTo(X2, Y2); x.lineTo(X2 - L * Math.cos(a + .45), Y2 - L * Math.sin(a + .45)) } x.stroke() }
    }
    else if (s.type === 'img') { const i = STI.get(s.src); if (i) { const w = s.w * c.width, h = w * i.height / i.width; x.drawImage(i, -w / 2, -h / 2, w, h) } }
    else if (s.type === 'path') { x.restore(); x.save(); x.globalAlpha = s.alpha; x.strokeStyle = s.color; x.lineWidth = s.lw * c.width; x.lineCap = x.lineJoin = 'round'; x.beginPath(); s.pts.forEach(([a, b], i) => { const X = a * c.width, Y = b * c.height; i ? x.lineTo(X, Y) : x.moveTo(X, Y) }); if (s.pts.length === 1) x.lineTo(s.pts[0][0] * c.width + .1, s.pts[0][1] * c.height); x.stroke() }
    else { x.font = fontOf(s, c); x.globalAlpha = s.alpha ?? 1; x.textAlign = 'center'; x.textBaseline = 'middle'; if (s.bg) { const m = x.measureText(s.text), pd = s.w * c.width * .35; x.fillStyle = s.bg; x.fillRect(-m.width / 2 - pd, -s.w * c.width * .75, m.width + pd * 2, s.w * c.width * 1.5) } x.fillStyle = s.color; x.fillText(s.text, 0, 0); if (s.box) { const b = stampBox(c, s); x.strokeStyle = s.color; x.lineWidth = s.w * c.width * .1; x.strokeRect(-b.w / 2, -b.h / 2 + s.w * c.width * .1, b.w, b.h) } }
    x.restore();
  }
}
async function renderPage(p, max, sc, nostamp) {
  sc = sc || await srcCanvas(p.orig); const c = await renderBase(p, max, sc);
  if (!nostamp && p.stamps?.length) { await Promise.all(p.stamps.filter(s => s.type === 'img').map(s => loadI(s.src))); drawStamps(c, p) } return c;
}
async function bake(p, sc) {
  p.pdf = null;
  const c = await renderPage(p, 2200, sc); p.res = await toBlob(c, cfg.q); p.w = c.width; p.h = c.height;
  const s = 360 / Math.max(c.width, c.height), t2 = cnv(Math.max(1, Math.round(c.width * s)), Math.max(1, Math.round(c.height * s))); t2.getContext('2d').drawImage(c, 0, 0, t2.width, t2.height); p.thumb = t2.toDataURL('image/jpeg', .7);
}
async function newPage(blob, corners, filter) {
  const sc = await srcCanvas(blob), orig = await toBlob(sc, .92);
  const p = { id: uid(), orig, corners: corners || detect(sc, sc.width, sc.height) || DEF, filter: filter || cfg.filter, rot: 0, bright: 0, contrast: 0, text: '' };
  await bake(p, sc); return p;
}

/* ===== PDF / share ===== */
function md5(bytes) {
  const K = new Uint32Array(64), S = [7, 12, 17, 22, 5, 9, 14, 20, 4, 11, 16, 23, 6, 10, 15, 21]; for (let i = 0; i < 64; i++)K[i] = Math.floor(Math.abs(Math.sin(i + 1)) * 4294967296) >>> 0;
  const n = bytes.length, l = ((n + 8) >> 6) + 1, w = new Uint32Array(l * 16); for (let i = 0; i < n; i++)w[i >> 2] |= bytes[i] << ((i & 3) * 8); w[n >> 2] |= 0x80 << ((n & 3) * 8); w[l * 16 - 2] = (n * 8) >>> 0; w[l * 16 - 1] = Math.floor(n / 536870912);
  let a0 = 0x67452301, b0 = 0xefcdab89, c0 = 0x98badcfe, d0 = 0x10325476;
  for (let i = 0; i < l; i++) {
    let A = a0, B = b0, C = c0, D = d0;
    for (let j = 0; j < 64; j++) { let F, g; const r = j >> 4; if (r == 0) { F = (B & C) | (~B & D); g = j } else if (r == 1) { F = (D & B) | (~D & C); g = (5 * j + 1) & 15 } else if (r == 2) { F = B ^ C ^ D; g = (3 * j + 5) & 15 } else { F = C ^ (B | ~D); g = (7 * j) & 15 }
      F = (F + A + K[j] + w[i * 16 + g]) >>> 0; A = D; D = C; C = B; const sh = S[(r << 2) | (j & 3)]; B = (B + ((F << sh) | (F >>> (32 - sh)))) >>> 0 }
    a0 = (a0 + A) >>> 0; b0 = (b0 + B) >>> 0; c0 = (c0 + C) >>> 0; d0 = (d0 + D) >>> 0;
  }
  const o = new Uint8Array(16), dv = new DataView(o.buffer); dv.setUint32(0, a0, true); dv.setUint32(4, b0, true); dv.setUint32(8, c0, true); dv.setUint32(12, d0, true); return o;
}
function rc4(key, data) { const s = new Uint8Array(256); for (let i = 0; i < 256; i++)s[i] = i; let j = 0; for (let i = 0; i < 256; i++) { j = (j + s[i] + key[i % key.length]) & 255;[s[i], s[j]] = [s[j], s[i]] } const o = new Uint8Array(data.length); let a = 0, b = 0; for (let k = 0; k < data.length; k++) { a = (a + 1) & 255; b = (b + s[a]) & 255;[s[a], s[b]] = [s[b], s[a]]; o[k] = data[k] ^ s[(s[a] + s[b]) & 255] } return o }
const cat = (...a) => { const o = new Uint8Array(a.reduce((x, y) => x + y.length, 0)); let p = 0; for (const y of a) { o.set(y, p); p += y.length } return o };
const hex = u => [...u].map(b => b.toString(16).padStart(2, '0')).join('');
function pdfCrypt(pw) { // standard security handler, RC4 128-bit (V2/R3)
  const PAD = Uint8Array.from([0x28, 0xBF, 0x4E, 0x5E, 0x4E, 0x75, 0x8A, 0x41, 0x64, 0x00, 0x4E, 0x56, 0xFF, 0xFA, 0x01, 0x08, 0x2E, 0x2E, 0x00, 0xB6, 0xD0, 0x68, 0x3E, 0x80, 0x2F, 0x0C, 0xA9, 0xFE, 0x64, 0x53, 0x69, 0x7A]);
  const pad = s => { const b = new TextEncoder().encode(s).slice(0, 32), o = new Uint8Array(32); o.set(b); o.set(PAD.slice(0, 32 - b.length), b.length); return o };
  const ownerPad = pad(hex(crypto.getRandomValues(new Uint8Array(12)))); let h = md5(ownerPad); for (let i = 0; i < 50; i++)h = md5(h); const ok = h.slice(0, 16);
  let O = rc4(ok, pad(pw)); for (let i = 1; i <= 19; i++)O = rc4(ok.map(b => b ^ i), O);
  const P = Uint8Array.from([0xFC, 0xFF, 0xFF, 0xFF]), id = crypto.getRandomValues(new Uint8Array(16));
  let k = md5(cat(pad(pw), O, P, id)); for (let i = 0; i < 50; i++)k = md5(k.slice(0, 16)); const key = k.slice(0, 16);
  let U = rc4(key, md5(cat(PAD, id))); for (let i = 1; i <= 19; i++)U = rc4(key.map(b => b ^ i), U); U = cat(U, new Uint8Array(16));
  return { O, U, id, enc: (n, d) => rc4(md5(cat(key, Uint8Array.from([n & 255, (n >> 8) & 255, (n >> 16) & 255, 0, 0]))).slice(0, 16), d) };
}
async function makePDF(pages, pw) {
  const enc = new TextEncoder(), parts = [], off = []; let len = 0, cr = pw ? pdfCrypt(pw) : null;
  const push = d => { const u = typeof d === 'string' ? enc.encode(d) : d; parts.push(u); len += u.length };
  const begin = id => { off[id] = len; push(`${id} 0 obj\n`) };
  push('%PDF-1.4\n'); const N = pages.length, kids = pages.map((_, i) => `${3 + i * 3} 0 R`).join(' ');
  begin(1); push('<< /Type /Catalog /Pages 2 0 R >>\nendobj\n'); begin(2); push(`<< /Type /Pages /Kids [${kids}] /Count ${N} >>\nendobj\n`);
  for (let i = 0; i < N; i++) {
    const p = pages[i], pg = 3 + i * 3; let jpg = new Uint8Array(await p.res.arrayBuffer()), pw_, ph, dw, dh, dx = 0, dy = 0;
    if (cfg.pdf === 'a4' || cfg.pdf === 'letter') { [pw_, ph] = cfg.pdf === 'a4' ? [595, 842] : [612, 792]; const sc = Math.min(pw_ / p.w, ph / p.h); dw = p.w * sc; dh = p.h * sc; dx = (pw_ - dw) / 2; dy = (ph - dh) / 2 } else { pw_ = dw = Math.round(p.w * .75); ph = dh = Math.round(p.h * .75) }
    begin(pg); push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pw_} ${ph}] /Resources << /XObject << /Im0 ${pg + 2} 0 R >> >> /Contents ${pg + 1} 0 R >>\nendobj\n`);
    let cs = enc.encode(`q ${dw.toFixed(2)} 0 0 ${dh.toFixed(2)} ${dx.toFixed(2)} ${dy.toFixed(2)} cm /Im0 Do Q`); if (cr) { cs = cr.enc(pg + 1, cs); jpg = cr.enc(pg + 2, jpg) }
    begin(pg + 1); push(`<< /Length ${cs.length} >>\nstream\n`); push(cs); push('\nendstream\nendobj\n');
    begin(pg + 2); push(`<< /Type /XObject /Subtype /Image /Width ${p.w} /Height ${p.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpg.length} >>\nstream\n`); push(jpg); push('\nendstream\nendobj\n');
  }
  let total = 3 + N * 3; const eid = cr ? total++ : 0;
  if (cr) { begin(eid); push(`<< /Filter /Standard /V 2 /R 3 /Length 128 /P -4 /O <${hex(cr.O)}> /U <${hex(cr.U)}> >>\nendobj\n`) }
  const xr = len; push(`xref\n0 ${total}\n0000000000 65535 f \n`);
  for (let i = 1; i < total; i++)push(String(off[i]).padStart(10, '0') + ' 00000 n \n');
  push(`trailer\n<< /Size ${total} /Root 1 0 R${cr ? ` /Encrypt ${eid} 0 R /ID [<${hex(cr.id)}> <${hex(cr.id)}>]` : ''} >>\nstartxref\n${xr}\n%%EOF`);
  return new Blob(parts, { type: 'application/pdf' });
}
/* ===== ZIP / DOCX / BACKUP ===== */
const crcT = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++)c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0 } return t })();
const crc32 = d => { let c = 0xFFFFFFFF; for (let i = 0; i < d.length; i++)c = crcT[(c ^ d[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0 };
function zip(files, mime) {
  const parts = [], cd = [], enc = new TextEncoder(); let off = 0;
  for (const f of files) {
    const nm = enc.encode(f.name), crc = crc32(f.data), lh = new DataView(new ArrayBuffer(30));
    lh.setUint32(0, 0x04034b50, true); lh.setUint16(4, 20, true); lh.setUint16(6, 0x0800, true); lh.setUint16(12, 0x21, true); lh.setUint32(14, crc, true); lh.setUint32(18, f.data.length, true); lh.setUint32(22, f.data.length, true); lh.setUint16(26, nm.length, true);
    parts.push(new Uint8Array(lh.buffer), nm, f.data);
    const ch = new DataView(new ArrayBuffer(46)); ch.setUint32(0, 0x02014b50, true); ch.setUint16(4, 20, true); ch.setUint16(6, 20, true); ch.setUint16(8, 0x0800, true); ch.setUint16(14, 0x21, true); ch.setUint32(16, crc, true); ch.setUint32(20, f.data.length, true); ch.setUint32(24, f.data.length, true); ch.setUint16(28, nm.length, true); ch.setUint32(42, off, true);
    cd.push(new Uint8Array(ch.buffer), nm); off += 30 + nm.length + f.data.length;
  }
  const cds = cd.reduce((a, b) => a + b.length, 0), e = new DataView(new ArrayBuffer(22)); e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, cds, true); e.setUint32(16, off, true);
  return new Blob([...parts, ...cd, new Uint8Array(e.buffer)], { type: mime });
}
async function makeDocx(doc) {
  const enc = new TextEncoder(), esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'), files = [], rels = []; let body = ''; const n = doc.pages.length;
  for (let i = 0; i < n; i++) {
    const p = doc.pages[i], k = i + 1; files.push({ name: `word/media/img${k}.jpg`, data: new Uint8Array(await p.res.arrayBuffer()) });
    rels.push(`<Relationship Id="rI${k}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/img${k}.jpg"/>`);
    let w = 5400000, h = Math.round(w * p.h / p.w); if (h > 7600000) { w = Math.round(w * 7600000 / h); h = 7600000 }
    body += `<w:p><w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${w}" cy="${h}"/><wp:docPr id="${k}" name="img${k}"/><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="${k}" name="img${k}.jpg"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="rI${k}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${w}" cy="${h}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>`;
    if (p.text) for (const line of p.text.split('\n')) { if (!line.trim()) continue; const rtl = /[؀-ۿ]/.test(line); body += `<w:p>${rtl ? '<w:pPr><w:bidi/></w:pPr>' : ''}<w:r>${rtl ? '<w:rPr><w:rtl/></w:rPr>' : ''}<w:t xml:space="preserve">${esc(line)}</w:t></w:r></w:p>` }
    if (i < n - 1) body += '<w:p><w:r><w:br w:type="page"/></w:r></w:p>';
  }
  const x = s => ({ name: s[0], data: enc.encode(s[1]) }), H = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
  return zip([x(['[Content_Types].xml', `${H}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="jpg" ContentType="image/jpeg"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>`]),
  x(['_rels/.rels', `${H}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>`]),
  x(['word/_rels/document.xml.rels', `${H}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${rels.join('')}</Relationships>`]),
  x(['word/document.xml', `${H}<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"><w:body>${body}</w:body></w:document>`]), ...files], 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
}
const du = b => new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(b) });
async function backupAll() {
  const dn = busy(); try {
    const out = []; for (const d of await DB.all()) { const c = { ...d, pages: [] }; for (const p of d.pages) c.pages.push({ ...p, pdf: null, orig: await du(p.orig), res: await du(p.res) }); out.push(c) }
    const f = new File([new Blob([JSON.stringify({ v: 1, docs: out })])], `scanner-backup-${new Date().toISOString().slice(0, 10)}.json`, { type: 'application/json' }); await shareFiles([f], 'Backup');
  } finally { dn() }
}
async function restoreBackup() {
  const [f] = await pickFiles(false, '.json,application/json'); if (!f) return; const dn = busy();
  try { const j = JSON.parse(await f.text()); for (const d of j.docs) { for (const p of d.pages) { p.orig = await (await fetch(p.orig)).blob(); p.res = await (await fetch(p.res)).blob() } await DB.put(d) } toast(t('restored')); home() } catch { toast('✕') } finally { dn() }
}
const NATIVE = !!(window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform());
const b64 = blob => new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result.split(',')[1]); f.readAsDataURL(blob) });
const nat = (p, m, o) => Capacitor.nativePromise(p, m, o || {});
async function nativeShare(files, title) {
  try {
    const urls = []; for (const f of files) { const r = await nat('Filesystem', 'writeFile', { path: 'share/' + f.name, data: await b64(f), directory: 'CACHE', recursive: true }); urls.push(r.uri) }
    await nat('Share', 'share', { title, files: urls, dialogTitle: title });
  } catch (e) { if (!/cancel/i.test(String(e && (e.message || e)))) toast(String(e && (e.message || e)).slice(0, 80)) }
}
function download(blob, name) {
  if (NATIVE) { nativeShare([new File([blob], name, { type: blob.type })], name); return }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000)
}
async function shareFiles(files, title) {
  if (NATIVE) { await nativeShare(files, title); return }
  try { if (navigator.canShare && navigator.canShare({ files })) { await navigator.share({ files, title }); return } } catch (e) { if (e.name === 'AbortError') return }
  files.forEach(f => download(f, f.name));
}
const safe = s => s.replace(/[\\/:*?"<>|]/g, '_');

/* ===== OCR ===== */
let tessP; const loadTess = () => tessP || (tessP = new Promise((res, rej) => { const s = document.createElement('script'); s.src = 'ocr/tesseract.min.js'; s.onload = res; s.onerror = () => { tessP = null; rej() }; document.head.appendChild(s) }));
function ocrLangsSheet() {
  const sel = new Set(cfg.ocrLangs), s = sheet(`<h2>${t('ocrLangs')}</h2>${OCRL.map(([c, n]) => `<button class="row" data-c="${c}" style="width:100%;margin-bottom:4px"><span>${n}${BUNDLED.includes(c) ? '' : ' ↓'}</span><span class="sw ${sel.has(c) ? 'on' : ''}"></span></button>`).join('')}<p class="note">${t('ocrLangsHint')}</p>`);
  $$('[data-c]', s.el).forEach(b => b.onclick = () => { const c = b.dataset.c; if (sel.has(c)) { if (sel.size > 1) sel.delete(c) } else { sel.add(c); if (!BUNDLED.includes(c)) toast(t('needNet')) } $('.sw', b).classList.toggle('on', sel.has(c)); cfg.ocrLangs = [...sel]; saveCfg() });
  s.close0 = s.close; s.close = () => { s.close0(); drawHome() }; s.el.parentElement.addEventListener('click', e => { if (e.target === s.el.parentElement) drawHome() });
}
const absU = u => new URL(u, document.baseURI).href;
async function ocrWorker(extra) { // absolute URLs; falls back to a blob worker if the direct one cannot start
  const langs = cfg.ocrLangs?.length ? cfg.ocrLangs : ['ara', 'eng'], local = langs.every(l => BUNDLED.includes(l)); let last; for (const blob of [false, true]) {
    try { return await Promise.race([Tesseract.createWorker(langs.join('+'), 1, { workerPath: absU('ocr/worker.min.js'), corePath: absU('ocr/'), ...(local ? { langPath: absU('ocr/lang') } : {}), workerBlobURL: blob, ...extra }), new Promise((_, rej) => setTimeout(() => rej(new Error('OCR engine timeout')), local ? 40000 : 180000))]) } catch (e) { last = e }
  } throw last;
}
async function ocrInput(blob) { // downscale big photos: LSTM time grows with pixels and phones stall on 12MP images
  try { const bm = await createImageBitmap(blob), k = Math.min(1, 1800 / Math.max(bm.width, bm.height)), c = cnv(Math.round(bm.width * k), Math.round(bm.height * k)); c.getContext('2d').drawImage(bm, 0, 0, c.width, c.height); bm.close && bm.close(); return c.convertToBlob ? await c.convertToBlob({ type: 'image/png' }) : await new Promise(r => c.toBlob(r, 'image/png')) } catch { return blob }
}
const rejTimeout = (p, ms, msg) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error(msg)), ms))]);
const ST = { 'loading tesseract core': 'ocrLoad', 'initializing tesseract': 'ocrLoad', 'loading language traineddata': 'ocrLoad', 'initializing api': 'ocrLoad' };
async function runOCR(doc, idxs) {
  try { await runOCR0(doc, idxs) } catch (e) {
    console.error(e); dlog('OCR ' + (e && (e.stack || e.message) || e)); $$('.sheet-bg').forEach(x => x.remove()); const m = String(e && (e.message || e)).slice(0, 160);
    const s = sheet(`<h2>${t('ocrRun')}</h2><p>${t('ocrFail')}</p><p style="color:var(--mu);font-size:12px;direction:ltr;user-select:text">${esc(m)}</p><div class="btns"><button class="pill" id="cl">${t('done')}</button></div>`); $('#cl', s.el).onclick = s.close;
  }
}
async function runOCR0(doc, idxs) {
  const s = sheet(`<h2>${t('ocrRun')}</h2><div id="st">${t('ocrLoad')}</div><div class="prog"><i id="pr"></i></div><div class="btns"><button class="pill o" id="oc">${t('cancel')}</button></div>`);
  let wk, dead = false; $('#oc', s.el).onclick = () => { dead = true; try { wk && wk.terminate() } catch { } s.close() };
  try { await loadTess() } catch { s.close(); toast(t('ocrFail')); return }
  const pg = i => $('#pr', s.el) && ($('#pr', s.el).style.width = i + '%'); let cur = 0;
  const stt = x => { const e = $('#st', s.el); if (e) e.textContent = x };
  wk = await ocrWorker({ logger: m => { if (m.status === 'recognizing text') { pg(((cur + m.progress) / idxs.length) * 100); stt(`${cur + 1} / ${idxs.length} · ${Math.round(m.progress * 100)}%`) } else if (!dead) { stt(t('ocrLoad') + ' · ' + String(m.status || '')); dlog('ocr ' + m.status) } } });
  if (dead) { try { wk.terminate() } catch { } return }
  const out = [];
  for (let k = 0; k < idxs.length; k++) {
    if (dead) return; cur = k; stt(`${k + 1} / ${idxs.length}`);
    const r = await rejTimeout(wk.recognize(await ocrInput(doc.pages[idxs[k]].res)), 150000, 'OCR timeout (page ' + (k + 1) + ')'); if (dead) return;
    doc.pages[idxs[k]].text = r.data.text.trim(); out.push(doc.pages[idxs[k]].text)
  }
  await wk.terminate();
  if (doc.auto) { const ln = (doc.pages[idxs[0]].text || '').split('\n').map(z => z.trim()).find(z => z.length >= 4); if (ln) { doc.name = ln.slice(0, 40); doc.auto = false; toast(doc.name) } }
  await saveDoc(doc);
  const text = out.join('\n\n').trim(); s.el.innerHTML = `<h2>${t('ocrRun')}</h2><textarea id="tx" dir="auto">${text.replace(/</g, '&lt;') || t('noText')}</textarea><div class="btns"><button class="pill o" id="cp">${t('copy')}</button><button class="pill o" id="tf">${t('txt')}</button><button class="pill" id="cl">${t('done')}</button></div>`;
  $('#cp', s.el).onclick = async () => { try { await navigator.clipboard.writeText($('#tx', s.el).value); toast(t('copied')) } catch { $('#tx', s.el).select(); document.execCommand('copy'); toast(t('copied')) } };
  $('#tf', s.el).onclick = () => download(new Blob([$('#tx', s.el).value], { type: 'text/plain;charset=utf-8' }), safe(doc.name) + '.txt'); $('#cl', s.el).onclick = s.close;
}

let plP; const loadPdfLib = () => plP || (plP = new Promise((res, rej) => { const s = document.createElement('script'); s.src = 'lib/pdf-lib.min.js'; s.onload = res; s.onerror = () => { plP = null; rej() }; document.head.appendChild(s) }));
async function searchablePDF(doc) { // OCR text layer (any language) via Tesseract's PDF renderer, merged with pdf-lib
  const s = sheet(`<h2>${t('spdf')}</h2><div id="st">${t('ocrLoad')}</div><div class="prog"><i id="pr"></i></div>`);
  try {
    await Promise.all([loadTess(), loadPdfLib()]); const todo = doc.pages.map((p, i) => i).filter(i => !doc.pages[i].pdf); let cur = 0;
    if (todo.length) {
      const wk = await ocrWorker({ logger: m => { if (m.status === 'recognizing text' && $('#pr', s.el)) $('#pr', s.el).style.width = ((cur + m.progress) / todo.length) * 100 + '%' } });
      for (let k = 0; k < todo.length; k++) { cur = k; $('#st', s.el).textContent = `${t('pdfBuild')} ${k + 1} / ${todo.length}`; const p = doc.pages[todo[k]], r = await wk.recognize(p.res, { pdfTitle: doc.name }, { text: true, pdf: true }); p.text = r.data.text.trim(); p.pdf = new Blob([new Uint8Array(r.data.pdf)], { type: 'application/pdf' }) }
      await wk.terminate(); await saveDoc(doc);
    }
    const out = await PDFLib.PDFDocument.create(); for (const p of doc.pages) { const src = await PDFLib.PDFDocument.load(await p.pdf.arrayBuffer()), [pg] = await out.copyPages(src, [0]); out.addPage(pg) }
    out.setTitle(doc.name); const blob = new Blob([await out.save()], { type: 'application/pdf' }); s.close(); return blob;
  } catch (e) { s.close(); console.error(e); toast(t('ocrFail') + ': ' + String(e && (e.message || e)).slice(0, 60)); return null }
}

/* ===== VIEWER ===== */
function openViewer(doc, idx, back) {
  let i = idx, sc = 1, tx = 0, ty = 0, url, ps = 1, pd = 1, sx = 0, sy = 0, last = 0; const pts = new Map();
  const el = mount(`<div class="hdr">${ibtn('back', 'bk', 'flip')}<h1 id="vt" style="direction:ltr;unicode-bidi:isolate;text-align:center"></h1><span class="ib"></span></div><div class="vw" id="vw"><img id="vi" draggable="false"></div><div class="vbar"><button id="vs">${ic('share')}<span>${t('shareImg')}</span></button><button id="ve2">${ic('edit')}<span>${t('edit')}</span></button><button id="vo2">${ic('text')}<span>OCR</span></button></div>`, { lv: 2, cls: 'viewer', back, cleanup: () => url && URL.revokeObjectURL(url) });
  const img = $('#vi', el), vw = $('#vw', el), apply = () => img.style.transform = `translate(${tx}px,${ty}px) scale(${sc})`;
  const show = () => { url && URL.revokeObjectURL(url); url = URL.createObjectURL(doc.pages[i].res); img.src = url; sc = 1; tx = ty = 0; apply(); $('#vt', el).textContent = `${i + 1} / ${doc.pages.length}` };
  const dist = () => { const [a, b] = [...pts.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]) || 1 };
  vw.onpointerdown = e => { vw.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size === 2) { pd = dist(); ps = sc } else { sx = e.clientX; sy = e.clientY } };
  vw.onpointermove = e => { const o = pts.get(e.pointerId); if (!o) return; pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size === 2) { sc = clamp(ps * dist() / pd, 1, 6); if (sc <= 1) tx = ty = 0; apply() } else if (sc > 1) { tx += e.clientX - o[0]; ty += e.clientY - o[1]; apply() } };
  vw.onpointerup = vw.onpointercancel = e => {
    const had = pts.size; pts.delete(e.pointerId); if (had !== 1) return; const dx = e.clientX - sx, dy = e.clientY - sy;
    if (sc <= 1.02 && Math.abs(dx) > 60 && Math.abs(dy) < 90) { const j = i + ((dx > 0) === (cfg.lang === 'ar') ? 1 : -1); if (j >= 0 && j < doc.pages.length) { i = j; show() } }
    else if (Math.abs(dx) < 10 && Math.abs(dy) < 10) { if (Date.now() - last < 300) { sc = sc > 1 ? 1 : 2.5; tx = ty = 0; apply(); last = 0 } else last = Date.now() }
  };
  $('#bk', el).onclick = back; $('#vo2', el).onclick = () => runOCR(doc, [i]); $('#ve2', el).onclick = () => editPage(doc, i);
  $('#vs', el).onclick = () => shareFiles([new File([doc.pages[i].res], safe(doc.name) + '-' + (i + 1) + '.jpg', { type: 'image/jpeg' })], doc.name); show();
}

let pjP; const loadPdfJs = () => pjP || (pjP = new Promise((res, rej) => { const s = document.createElement('script'); s.src = 'lib/pdf.min.js'; s.onload = () => { pdfjsLib.GlobalWorkerOptions.workerSrc = 'lib/pdf.worker.min.js'; res() }; s.onerror = () => { pjP = null; rej() }; document.head.appendChild(s) }));
async function importPdf() {
  const [f] = await pickFiles(false, 'application/pdf,.pdf'); if (!f) return; const dn = busy();
  try {
    await loadPdfJs(); const pdf = await pdfjsLib.getDocument({ data: new Uint8Array(await f.arrayBuffer()) }).promise, pages = [];
    for (let i = 1; i <= pdf.numPages; i++) {
      const pg = await pdf.getPage(i), v0 = pg.getViewport({ scale: 1 }), v = pg.getViewport({ scale: Math.min(3, 2200 / Math.max(v0.width, v0.height)) }), c = cnv(Math.round(v.width), Math.round(v.height));
      const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); await pg.render({ canvasContext: x, viewport: v }).promise;
      pages.push(await newPage(await toBlob(c, .92), [[0, 0], [1, 0], [1, 1], [0, 1]], 'orig'));
    }
    await addPages(pages, null, f.name.replace(/\.pdf$/i, ''));
  } catch { toast('✕') } finally { dn() }
}

/* ===== screens: HOME ===== */
const S = { tab: 'docs', docs: [], q: '', sel: null, folder: '' };
async function home(tab) {
  if (tab) S.tab = tab; const all = await DB.allMeta(), now = Date.now(); for (const d of all) if (d.deleted && now - d.deleted > 30 * 864e5) await DB.del(d.id); S.docs = all.filter(d => !d.deleted).sort((a, b) => cfg.sort === 'name' ? a.name.localeCompare(b.name) : b.updated - a.updated); S.sel = null; drawHome();
}
function fmtDate(ts) { return new Date(ts).toLocaleDateString(cfg.lang, { year: 'numeric', month: 'short', day: 'numeric' }) }
function drawHome() {
  const sel = S.sel, hdr = sel ? `${ibtn('close', 'x')}<h1>${sel.size} ${t('selN')}</h1>${ibtn('merge', 'mg')}${ibtn('trash', 'dl')}` : `<h1>${t(S.tab)}</h1>${S.tab === 'docs' ? ibtn(cfg.view === 'grid' ? 'list' : 'grid', 'vw') + ibtn('check', 'sl') : ''}`;
  const tb = (k, n) => `<button class="tab ${S.tab === k ? 'on' : ''}" data-t="${k}">${ic(n)}${t(k)}</button>`;
  const tabs = `<nav class="dock">${tb('docs', 'home')}${tb('folders', 'folder')}<button class="scan" id="fab" aria-label="${t('scanDoc')}">${ic('scan')}</button>${tb('tools', 'tools')}${tb('me', 'user')}</nav>`;
  const fresh = curLv !== 0 || S._pt !== S.tab; S._fresh = fresh; const pt = S._pt; S._pt = S.tab;
  const el = mount(`<div class="hdr ${sel ? '' : 'big'}">${hdr}</div><div class="body" id="bd"></div>${tabs}`, { lv: 0, back: () => { if (S.sel) { S.sel = null; drawHome(); return true } if (S.tab !== 'docs') { S.tab = 'docs'; drawHome(); return true } return false } });
  if (pt && pt !== S.tab) { const ord = ['docs', 'folders', 'tools', 'me']; $('#bd', el).style.setProperty('--sd', Math.sign(ord.indexOf(S.tab) - ord.indexOf(pt)) * (cfg.lang === 'ar' ? -1 : 1)); $('#bd', el).classList.add('tin') }
  $$('.tab', el).forEach(b => b.onclick = () => { S.tab = b.dataset.t; S.sel = null; drawHome() }); $('#fab', el).onclick = () => openCamera({ mode: 'doc' });
  if ($('#vw', el)) $('#vw', el).onclick = () => { cfg.view = cfg.view === 'grid' ? 'list' : 'grid'; saveCfg(); drawHome() };
  if ($('#sl', el)) $('#sl', el).onclick = () => { S.sel = new Set(); drawHome() };
  if ($('#x', el)) $('#x', el).onclick = () => { S.sel = null; drawHome() };
  if ($('#dl', el)) $('#dl', el).onclick = async () => { if (!sel.size || !await confirm2(t('delQ'))) return; const ids = [...sel]; for (const id of ids) await softDel(id); home(); toast(t('moved'), t('undo'), async () => { await restore(ids); home() }) };
  if ($('#mg', el)) $('#mg', el).onclick = async () => { if (sel.size < 2) return; const ds = await Promise.all([...sel].map(i => DB.get(i))), m = { id: uid(), name: ds[0].name + ' +', created: Date.now(), pages: ds.flatMap(d => d.pages) }; await saveDoc(m); toast(t('mergeDone')); home() };
  const bd = $('#bd', el);
  if (S.tab === 'docs') homeDocs(bd); else if (S.tab === 'folders') homeFolders(bd); else if (S.tab === 'tools') homeTools(bd); else homeSettings(bd);
  $('.dock', el).style.display = sel ? 'none' : '';
}
function homeDocs(bd) {
  bd.innerHTML = `<div class="search">${ic('search')}<input id="q" placeholder="${t('search')}" value="${S.q.replace(/"/g, '&quot;')}"></div><div class="chips">${[''].concat([...new Set(S.docs.map(d => d.folder).filter(Boolean))]).map(f => `<button class="chip ${S.folder === f ? 'on' : ''}" data-f="${f.replace(/"/g, '&quot;')}">${f || t('all')}</button>`).join('')}</div>${(() => { const ks = [...new Set(S.docs.map(d => kindOf(d.text)).filter(Boolean))]; return ks.length ? `<div class="chips">${ks.map(k => `<button class="chip kc ${S.kind === k ? 'on' : ''}" data-k="${k}">${t('k_' + k)}</button>`).join('')}</div>` : '' })()}<div id="gl"></div>`; $$('.chip:not(.kc)', bd).forEach(c => c.onclick = () => { S.folder = c.dataset.f; drawHome() }); $$('.kc', bd).forEach(c => c.onclick = () => { S.kind = S.kind === c.dataset.k ? '' : c.dataset.k; drawHome() });
  const draw = () => {
    const ws = S.q.toLowerCase().split(/\s+/).filter(Boolean), ds = S.docs.filter(d => (!S.folder || d.folder === S.folder) && (!S.kind || kindOf(d.text) === S.kind) && ws.every(w => d.name.toLowerCase().includes(w) || (d.text || '').toLowerCase().includes(w))), gl = $('#gl', bd);
    if (!ds.length) { gl.innerHTML = `<div class="empty"><svg class="eill" viewBox="0 0 128 128" fill="none"><rect x="30" y="16" width="68" height="92" rx="10" fill="var(--card)" stroke="var(--bd)" stroke-width="2"/><rect x="42" y="34" width="44" height="6" rx="3" fill="var(--pt)"/><rect x="42" y="48" width="44" height="6" rx="3" fill="var(--pt)"/><rect x="42" y="62" width="28" height="6" rx="3" fill="var(--pt)"/><rect x="18" y="80" width="92" height="5" rx="2.5" fill="#FFB020"/></svg><h2>${t('emptyT')}</h2><p>${t('emptyP')}</p><button class="pill" id="e1">${t('scanDoc')}</button></div>`; $('#e1', gl).onclick = () => openCamera({ mode: 'doc' }); return }
    gl.classList.toggle('enter', !!S._fresh); S._fresh = false; gl.innerHTML = `<div class="grid ${cfg.view}">` + ds.map((d, ix) => `<div class="card ${S.sel && S.sel.has(d.id) ? 'sel' : ''}" data-id="${d.id}" style="--i:${Math.min(ix, 12)}"><div class="th" style="background-image:url(${d.thumb})"></div><span class="badge">${d.count}</span>${S.sel ? `<span class="chk">${S.sel.has(d.id) ? ic('check').replace('<svg', '<svg width=16 height=16') : ''}</span>` : ''}<div class="meta"><div class="nm">${d.name.replace(/</g, '&lt;')}</div><div class="sub">${fmtDate(d.updated)}${kindOf(d.text) ? ' · ' + t('k_' + kindOf(d.text)) : ''}</div></div></div>`).join('') + '</div>';
    $$('.card', gl).forEach(c => {
      let tm, lp = false; const id = c.dataset.id;
      c.onpointerdown = () => { lp = false; tm = setTimeout(() => { lp = true; if (!S.sel) { S.sel = new Set([id]); drawHome() } }, 550) }; c.onpointerup = c.onpointerleave = c.onpointercancel = () => clearTimeout(tm);
      c.onclick = () => { if (lp) return; if (S.sel) { S.sel.has(id) ? S.sel.delete(id) : S.sel.add(id); drawHome() } else openDoc(id) };
    });
  };
  $('#q', bd).oninput = e => { S.q = e.target.value; draw() }; draw();
}
function homeFolders(bd) {
  const fs = [...new Set(S.docs.map(d => d.folder).filter(Boolean))], row = (f, label, n) => `<button class="frow" data-f="${esc(f)}"><span class="fi">${ic('folder')}</span><span class="fn">${esc(label)}</span><span class="fc">${n}</span></button>`;
  bd.innerHTML = `<div class="grp">${row('', t('all'), S.docs.length)}${fs.map(f => row(f, f, S.docs.filter(d => d.folder === f).length)).join('')}</div>${fs.length ? '' : `<p class="note">${t('folderHint')}</p>`}`;
  $$('.frow', bd).forEach(b => b.onclick = () => { S.folder = b.dataset.f; S.tab = 'docs'; drawHome() });
}
function homeTools(bd) {
  const T = [['cam', t('scanDoc'), () => openCamera({ mode: 'doc' })], ['id', t('scanId'), () => openCamera({ mode: 'id' })], ['text', t('scanOcr'), () => openCamera({ mode: 'ocr' })], ['img', t('importImg'), () => importImages()], ['pdf', t('importPdf'), () => importPdf()], ['qr', t('qr'), () => qrScreen()], ['cash', t('exp'), () => expenseScreen()], ['merge', t('merge'), () => { S.tab = 'docs'; S.sel = new Set(); drawHome() }], ['gear', t('settings'), () => { S.tab = 'me'; drawHome() }]];
  bd.innerHTML = `<div class="tools">${T.map((x, i) => `<button class="tool" data-i="${i}">${ic(x[0])}<span>${x[1]}</span></button>`).join('')}</div>`; $$('.tool', bd).forEach(b => b.onclick = T[b.dataset.i][2]);
}
function homeSettings(bd) {
  const opt = (v, arr) => arr.map(([k, l]) => `<option value="${k}" ${String(v) === String(k) ? 'selected' : ''}>${l}</option>`).join('');
  bd.innerHTML = `<div class="grp"><div class="row"><span>${t('lang')}</span><select id="s1">${opt(cfg.lang, LANGS)}</select></div>
  <div class="row"><span>${t('theme')}</span><select id="s6">${opt(cfg.theme || 'dark', [['dark', t('thDark')], ['light', t('thLight')], ['auto', t('thAuto')]])}</select></div>
  <div class="row"><span>${t('sort')}</span><select id="s5">${opt(cfg.sort, [['date', t('byDate')], ['name', t('byName')]])}</select></div>
  <div class="row"><span>${t('pdfSize')}</span><select id="s2">${opt(cfg.pdf, [['a4', t('a4')], ['letter', t('letter')], ['fit', t('fit')]])}</select></div>
  <div class="row"><span>${t('quality')}</span><select id="s3">${opt(cfg.q, [[.7, '70%'], [.85, '85%'], [.95, '95%']])}</select></div>
  <div class="row"><span>${t('defFilter')}</span><select id="s4">${opt(cfg.filter, ['magic', 'sharp', 'book', 'orig', 'bw', 'gray', 'light'].map(k => [k, t(k)]))}</select></div>
  <div class="row" id="ol"><span>${t('ocrLangs')}</span><span style="color:var(--mu);font-size:13px">${cfg.ocrLangs.join(' + ')}</span></div>
  <div class="row" id="pn"><span>${t('pinLock')}</span><span class="sw ${cfg.pin ? 'on' : ''}"></span></div>
  ${NATIVE && cfg.pin ? `<div class="row" id="bi"><span>${t('bio')}</span><span class="sw ${cfg.bio ? 'on' : ''}"></span></div>` : ''}
  <div class="row" id="bk1"><span>${t('backup')}</span>${ic('share').replace('<svg', '<svg width=22 height=22')}</div>
  <div class="row" id="bk2"><span>${t('restoreB')}</span>${ic('down').replace('<svg', '<svg width=22 height=22')}</div>
  <div class="row" id="dg"><span>${t('diag')}</span><span style="color:var(--mu);font-size:13px">${LOG.length}</span></div>
  <div class="row" id="tr"><span>${t('trash')}</span>${ic('trash').replace('<svg', '<svg width=22 height=22')}</div>
  <div class="row" id="clr" style="color:var(--red)"><span>${t('clear')}</span>${ic('trash').replace('<svg', '<svg width=22 height=22')}</div></div>`;
  $('#dg', bd).onclick = () => { const s = sheet(`<h2>${t('diag')}</h2><textarea id="lg" readonly style="direction:ltr;font-size:11px">${esc(LOG.join('\n') || t('diagE'))}</textarea><div class="btns"><button class="pill o" id="lc">${t('diagC')}</button><button class="pill" id="cl">${t('done')}</button></div>`); $('#cl', s.el).onclick = s.close; $('#lc', s.el).onclick = () => { $('#lg', s.el).select(); document.execCommand('copy'); toast(t('copied')) } };
  $('#s1', bd).onchange = e => { cfg.lang = e.target.value; saveCfg(); applyLang(); drawHome() };
  $('#s6', bd).onchange = e => { cfg.theme = e.target.value; saveCfg(); applyTheme() }; $('#s5', bd).onchange = e => { cfg.sort = e.target.value; saveCfg() }; $('#s2', bd).onchange = e => { cfg.pdf = e.target.value; saveCfg() }; $('#s3', bd).onchange = e => { cfg.q = +e.target.value; saveCfg() }; $('#s4', bd).onchange = e => { cfg.filter = e.target.value; saveCfg() };
  $('#bk1', bd).onclick = backupAll; $('#bk2', bd).onclick = restoreBackup; $('#ol', bd).onclick = ocrLangsSheet; $('#tr', bd).onclick = trashScreen; $('#pn', bd).onclick = togglePin;
  if ($('#bi', bd)) $('#bi', bd).onclick = async () => { if (cfg.bio) { cfg.bio = false; saveCfg(); drawHome(); return } try { const r = await nat('BiometricAuthNative', 'checkBiometry'); if (!r.isAvailable) { toast(t('bioNo')); return } await nat('BiometricAuthNative', 'internalAuthenticate', { reason: t('bioReason'), title: t('app'), allowDeviceCredential: true }); cfg.bio = true; saveCfg(); drawHome() } catch (e) { dlog('bio ' + (e && e.message)); toast(t('bioNo')) } };
  $('#clr', bd).onclick = async () => { if (await confirm2(t('clearQ'))) { await DB.clear(); home() } };
}
function pickFiles(multiple = true, accept = 'image/*') {
  return new Promise(res => { const i = document.createElement('input'); i.type = 'file'; i.accept = accept; i.multiple = multiple; i.onchange = () => res([...i.files]); i.oncancel = () => res([]); i.click() });
}
async function importImages(docId) {
  const files = await pickFiles(); if (!files.length) return; const done = busy();
  try { const pages = []; for (const f of files) pages.push(await newPage(f)); await addPages(pages, docId) } finally { done() }
}
async function addPages(pages, docId, name) {
  let d = docId ? await DB.get(docId) : null;
  if (!d) d = { id: uid(), auto: !name, name: name || `${t('scan')} ${new Date().toLocaleString(cfg.lang, { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' })}`, created: Date.now(), pages: [] };
  d.pages.push(...pages); await saveDoc(d); openDoc(d.id); return d;
}

/* ===== CAMERA ===== */
async function openCamera({ mode = 'doc', docId = null } = {}) {
  let stream, timer, track, torch = false, shots = [], idStage = 0, autoOn = LS.get('auto', true), lastQ = null, stable = 0, cool = 0;
  const stop = () => { clearInterval(timer); stream && stream.getTracks().forEach(t => t.stop()) };
  const close = () => { stop(); docId ? openDoc(docId) : home() };
  const el = mount(`<video playsinline muted autoplay></video><div class="vf"><i></i><i></i><i></i><i></i><b class="beam"></b></div><canvas class="ov"></canvas>
  <div class="top">${ibtn('close', 'cx')}<span><button class="ib" id="au" title="${t('autoCap')}">${ic('auto')}</button><button class="ib" id="fl">${ic('flash')}</button></span></div>
  <div class="hint"><span id="hn">${mode === 'id' ? t('idFront') : t('hint')}</span></div>
  <div class="bot"><div class="modes">${[['doc', t('doc')], ['id', t('id')], ['ocr', t('ocr')]].map(([k, l]) => `<button data-m="${k}" class="${k === mode ? 'on' : ''}">${l}</button>`).join('')}</div>
  <div class="shut"><button class="thumbc" id="gal">${ic('img')}</button><button class="shutter" id="sh"><i></i></button><button class="thumbc" id="th" style="visibility:hidden"><b id="ct">0</b></button></div></div>`, { lv: 'up', cls: 'cam', cleanup: stop, back: close });
  const v = $('video', el), ov = $('canvas.ov', el), th = $('#th', el);
  $('#cx', el).onclick = close; const ab = $('#au', el); ab.style.background = autoOn ? 'var(--p)' : ''; ab.onclick = () => { autoOn = !autoOn; LS.set('auto', autoOn); ab.style.background = autoOn ? 'var(--p)' : ''; toast(t('autoCap') + (autoOn ? ' ✓' : ' ✕')) };
  $$('.modes button', el).forEach(b => b.onclick = () => { mode = b.dataset.m; idStage = 0; $$('.modes button', el).forEach(x => x.classList.toggle('on', x === b)); $('#hn', el).textContent = mode === 'id' ? t('idFront') : t('hint') });
  const addBlob = async (blob, corners) => { shots.push({ blob, corners }); th.style.visibility = 'visible'; th.style.backgroundImage = `url(${URL.createObjectURL(blob)})`; $('#ct', el).textContent = shots.length };
  $('#gal', el).onclick = async () => { const fs = await pickFiles(); for (const f of fs) { const sc = await srcCanvas(f); await handleShot(await toBlob(sc, .92), detect(sc, sc.width, sc.height)) } };
  async function handleShot(blob, corners) {
    if (mode === 'id') {
      if (idStage === 0) { idStage = 1; shots.push({ blob, corners }); $('#hn', el).textContent = t('idBack'); toast(t('idBack')); return }
      shots.push({ blob, corners }); idStage = 0; $('#hn', el).textContent = t('idFront'); await finish(true); return
    }
    await addBlob(blob, corners);
    if (mode === 'ocr') finish(false, true);
  }
  async function finish(isId, ocr) {
    stop(); const done = busy();
    try {
      let pages = [];
      if (isId) {
        const a = shots.slice(-2), cs = []; for (const s of a) { const sc = await srcCanvas(s.blob); cs.push(warp(sc, (s.corners || DEF).map(([x, y]) => [x * sc.width, y * sc.height]), 1000)) }
        const W = 1240, H = 1754, page = cnv(W, H), x = page.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, W, H);
        cs.forEach((c, i) => { const s = Math.min(1000 / c.width, 700 / c.height), w = c.width * s, h = c.height * s; x.drawImage(c, (W - w) / 2, 150 + i * 820, w, h) });
        pages = [await newPage(await toBlob(page, .92), [[0, 0], [1, 0], [1, 1], [0, 1]], 'orig')];
      } else for (const s of shots) pages.push(await newPage(s.blob, s.corners));
      const d = await addPages(pages, docId); if (ocr) { const doc = await DB.get(d.id); runOCR(doc, doc.pages.map((_, i) => i).slice(-pages.length)) }
    } finally { done() }
  }
  th.onclick = () => finish(false);
  $('#sh', el).onclick = async () => {
    if (!stream) { $('#gal', el).click(); return }
    const c = cnv(v.videoWidth, v.videoHeight); c.getContext('2d').drawImage(v, 0, 0); const fl = document.createElement('div'); fl.style.cssText = 'position:absolute;inset:0;background:#fff;z-index:9;opacity:.8;transition:.3s;pointer-events:none'; el.appendChild(fl); setTimeout(() => { fl.style.opacity = 0; setTimeout(() => fl.remove(), 300) }, 30);
    await handleShot(await toBlob(c, .92), detect(c, c.width, c.height));
  };
  try {
    stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 2560 }, height: { ideal: 1920 } }, audio: false }); v.srcObject = stream; await v.play().catch(() => { });
    track = stream.getVideoTracks()[0]; const caps = track.getCapabilities ? track.getCapabilities() : {}; if (!caps.torch) $('#fl', el).style.visibility = 'hidden';
    $('#fl', el).onclick = async () => { torch = !torch; try { await track.applyConstraints({ advanced: [{ torch }] }) } catch { } $('#fl', el).style.background = torch ? 'var(--p)' : ''; };
    timer = setInterval(() => { // live edge detection overlay
      if (!v.videoWidth) return; const cw = el.clientWidth, ch = el.clientHeight; if (ov.width !== cw) { ov.width = cw; ov.height = ch }
      const q = mode === 'ocr' || mode === 'doc' || mode === 'id' ? detect(v, v.videoWidth, v.videoHeight) : null, x = ov.getContext('2d'); x.clearRect(0, 0, cw, ch); if (!q) { lastQ = null; stable = 0; $('#sh', el).style.setProperty('--pg', 0); return }
      const ar = Math.abs(q.reduce((a, p1, i) => { const p2 = q[(i + 1) % 4]; return a + p1[0] * p2[1] - p2[0] * p1[1] }, 0)) / 2;
      if (lastQ && ar > .25 && q.every((p1, i) => Math.hypot(p1[0] - lastQ[i][0], p1[1] - lastQ[i][1]) < .02)) stable++; else stable = 0; lastQ = q; $('#sh', el).style.setProperty('--pg', autoOn ? Math.min(100, stable / 3 * 100) : 0);
      if (autoOn && stable >= 3 && Date.now() > cool) { cool = Date.now() + 2500; stable = 0; $('#sh', el).style.setProperty('--pg', 0); buzz(25); $('#sh', el).click() }
      const s = Math.max(cw / v.videoWidth, ch / v.videoHeight), ox = (cw - v.videoWidth * s) / 2, oy = (ch - v.videoHeight * s) / 2;
      x.beginPath(); q.forEach(([a, b], i) => { const X = a * v.videoWidth * s + ox, Y = b * v.videoHeight * s + oy; i ? x.lineTo(X, Y) : x.moveTo(X, Y) }); x.closePath(); x.fillStyle = 'rgba(36,87,245,.28)'; x.fill(); x.strokeStyle = '#FFB020'; x.lineWidth = 3; x.stroke();
    }, 450);
  } catch { stream = null; toast(t('camFail')); }
}

/* ===== DOC VIEW ===== */
let PSEL = null;
async function openDoc(id, keepSel) {
  if (!keepSel) PSEL = null; const doc = await DB.get(id); if (!doc) return home(); const urls = [];
  const el = mount(`<div class="hdr">${ibtn('back', 'bk', 'flip')}<h1 id="ttl">${doc.name.replace(/</g, '&lt;')}</h1>${ibtn('more', 'mo')}</div><div class="body" style="padding-bottom:120px"><div class="pages">${doc.pages.map((p, i) => { const u = URL.createObjectURL(p.res); urls.push(u); return `<div class="pg ${PSEL && PSEL.has(i) ? 'sel' : ''}" data-i="${i}"><img src="${u}"><span class="n">${i + 1}</span>${PSEL ? `<span class="chk">${PSEL.has(i) ? ic('check').replace('<svg', '<svg width=16 height=16') : ''}</span>` : '<button class="pgm" data-m>⋮</button>'}</div>` }).join('')}</div></div>
  <div class="bar c fl"><button class="act" id="a1">${ic('cam')}${t('add')}</button><button class="act" id="a2">${ic('share')}${t('share')}</button><button class="act" id="a3">${ic('text')}${t('ocrRun')}</button><button class="act" id="a4">${ic('img')}${t('importImg')}</button></div>`, { lv: 1, cleanup: () => urls.forEach(URL.revokeObjectURL), back: () => home() });
  $('#bk', el).onclick = () => home();
  const rename = async () => { const n = await prompt2(t('name'), doc.name); if (n) { doc.name = n; doc.auto = false; await saveDoc(doc); $('#ttl', el).textContent = n } };
  $('#ttl', el).onclick = rename;
  const pdf = async (share, pw) => { const dn = busy(); try { const b = await makePDF(doc.pages, pw), f = new File([b], safe(doc.name) + '.pdf', { type: 'application/pdf' }); share ? await shareFiles([f], doc.name) : download(f, f.name) } finally { dn() } };
  $('#a1', el).onclick = () => openCamera({ mode: 'doc', docId: id }); $('#a2', el).onclick = () => pdf(true); $('#a3', el).onclick = () => runOCR(doc, doc.pages.map((_, i) => i)); $('#a4', el).onclick = () => importImages(id);
  $('#mo', el).onclick = () => menu([{ ic: 'edit', label: t('rename'), fn: rename }, { ic: 'check', label: t('selPages'), fn: () => { PSEL = new Set(); openDoc(id, true) } }, { ic: 'folder', label: t('folder'), fn: async () => { const n = await prompt2(t('folderQ'), doc.folder || ''); if (n !== null) { doc.folder = n; await saveDoc(doc); toast(n || '—') } } }, { ic: 'pdf', label: t('dlPdf'), fn: () => pdf(false) }, { ic: 'pdf', label: t('spdf'), fn: async () => { const b = await searchablePDF(doc); if (b) await shareFiles([new File([b], safe(doc.name) + '.pdf', { type: 'application/pdf' })], doc.name) } }, { ic: 'pdf', label: t('pdfPw'), fn: async () => { const pw = await prompt2(t('pwQ'), ''); if (pw) pdf(true, pw) } }, { ic: 'docI', label: t('word'), fn: async () => { const dn = busy(); try { await shareFiles([new File([await makeDocx(doc)], safe(doc.name) + '.docx')], doc.name) } finally { dn() } } }, { ic: 'img', label: t('imgs'), fn: () => shareFiles(doc.pages.map((p, i) => new File([p.res], `${safe(doc.name)}-${i + 1}.jpg`, { type: 'image/jpeg' })), doc.name) },
  { ic: 'trash', label: t('del'), d: 1, fn: async () => { if (await confirm2(t('delQ'))) { await softDel(id); home(); toast(t('moved'), t('undo'), async () => { await restore([id]); home() }) } } }]);
  $$('.pg', el).forEach(pg => { pg.onclick = e => { const k = +pg.dataset.i; if (PSEL) { PSEL.has(k) ? PSEL.delete(k) : PSEL.add(k); openDoc(id, true); return } if (!e.target.closest('[data-m]')) openViewer(doc, k, () => openDoc(id)) }; const mb = $('[data-m]', pg); if (mb) mb.onclick = () => {
    const i = +pg.dataset.i, mv = async d => { const j = i + d; if (j < 0 || j >= doc.pages.length) return; [doc.pages[i], doc.pages[j]] = [doc.pages[j], doc.pages[i]]; await saveDoc(doc); openDoc(id) };
    menu([{ ic: 'edit', label: t('edit'), fn: () => editPage(doc, i) }, { ic: 'rot', label: t('rotate'), fn: async () => { const dn = busy(); const p = doc.pages[i]; p.rot = ((p.rot || 0) + 90) % 360; await bake(p); await saveDoc(doc); dn(); openDoc(id) } },
    { ic: 'text', label: t('ocrRun'), fn: () => runOCR(doc, [i]) }, { ic: 'up', label: t('moveA'), fn: () => mv(-1) }, { ic: 'down', label: t('moveB'), fn: () => mv(1) },
    { ic: 'trash', label: t('del'), d: 1, fn: async () => { doc.pages.splice(i, 1); if (!doc.pages.length) { await DB.del(id); home() } else { await saveDoc(doc); openDoc(id) } } }]);
  }; });
  if (PSEL) {
    $('.bar.c', el).innerHTML = `<button class="act" id="s1">${ic('share')}${t('share')}</button><button class="act" id="s2" style="color:var(--red)">${ic('trash')}${t('del')}</button><button class="act" id="s3">${ic('close')}${t('cancel')}</button>`;
    $('#s3', el).onclick = () => { PSEL = null; openDoc(id) };
    $('#s1', el).onclick = async () => { if (!PSEL.size) return; const dn = busy(); try { const b = await makePDF(doc.pages.filter((_, i) => PSEL.has(i))); await shareFiles([new File([b], safe(doc.name) + '.pdf', { type: 'application/pdf' })], doc.name) } finally { dn() } };
    $('#s2', el).onclick = async () => { if (!PSEL.size || !await confirm2(t('delQ'))) return; doc.pages = doc.pages.filter((_, i) => !PSEL.has(i)); PSEL = null; if (!doc.pages.length) { await DB.del(id); home() } else { await saveDoc(doc); openDoc(id) } };
  }
}

/* ===== EDITOR (filters) ===== */
async function editPage(doc, idx, st) {
  const p = st || { ...doc.pages[idx], corners: doc.pages[idx].corners.map(c => [...c]) }; const back = () => openDoc(doc.id);
  const sc = await srcCanvas(p.orig), F = ['magic', 'sharp', 'book', 'orig', 'light', 'gray', 'bw'];
  const tab = (k, n, l, on) => `<button data-t="${k}" class="${on ? 'on' : ''}">${ic(n)}${t(l)}</button>`;
  const el = mount(`<div class="hdr">${ibtn('back', 'bk', 'flip')}<h1>${t('edit')}</h1>${ibtn('undo', 'un')}${ibtn('redo', 're')}<button class="pill sm" id="sv">${t('save')}</button></div>
  <div class="stage" id="stg"><canvas id="pv"></canvas></div>
  <div class="panel">
   <div class="pn on" data-p="f"><div class="bar" id="fb">${F.map(f => `<button class="act ${f === p.filter ? 'on' : ''}" data-f="${f}"><span class="fth" data-f="${f}"></span>${t(f)}</button>`).join('')}</div><div class="bar c"><button class="act wide" id="fa">${ic('check')}${t('applyAll')}</button></div></div>
   <div class="pn" data-p="a"><div class="sliders"><label>${t('bright')}<input type="range" id="br" min="-50" max="50" value="${p.bright || 0}"></label><label>${t('contrast')}<input type="range" id="ct" min="-50" max="50" value="${p.contrast || 0}"></label></div>
    <div class="bar c"><button class="act" id="cr">${ic('crop')}${t('crop')}</button><button class="act" id="rl">${ic('rot')}${t('rotate')}</button></div></div>
   <div class="pn" data-p="s"><div class="bar c"><button class="act" id="sg">${ic('pen')}${t('sign')}</button><button class="act" id="tt">${ic('text')}${t('textT')}</button><button class="act" id="ai">${ic('img')}${t('addImg')}</button><button class="act" id="wm">${ic('docI')}${t('wm')}</button><button class="act" id="fk">✓</button><button class="act" id="fx">✗</button><button class="act" id="fd">${ic('docI')}${t('fDate')}</button><button class="act" id="fn">${ic('edit')}${t('fNote')}</button></div>
    <div class="bar c sm2">${[['stPaid', '#0a8f3c'], ['stOk', '#1a5cff'], ['stDraft', '#e5231b'], ['stCopy', '#7c3aed'], ['stConf', '#e5231b']].map(([k, c]) => `<button class="act stp" data-s="${k}" data-c="${c}" style="color:${c};border:2px solid ${c}">${t(k)}</button>`).join('')}</div></div>
   <div class="pn" data-p="d"><div class="bar c"><button class="act" id="dw">${ic('pen')}${t('draw')}</button><button class="act" id="hl">${ic('edit')}${t('hl')}</button><button class="act" id="er">${ic('close')}${t('erase')}</button><button class="act" data-sh="line">／<br>${t('ln')}</button><button class="act" data-sh="arrow">↗<br>${t('ar')}</button><button class="act" data-sh="rect">▭<br>${t('rc')}</button><button class="act" data-sh="ellipse">◯<br>${t('el')}</button><button class="act" data-sh="redact">█<br>${t('redact')}</button></div>
    <div class="bar c sws" id="dcs">${COLS.map(c => `<button class="sw2 ${c === '#e5231b' ? 'on' : ''}" data-c="${c}" style="background:${c}"></button>`).join('')}<label class="lw">${t('width')}<input type="range" id="dlw" min="1" max="30" value="6"></label></div></div>
   <div class="pn" data-p="i"><div class="bar c sws" id="ics">${COLS.map(c => `<button class="sw2" data-c="${c}" style="background:${c}"></button>`).join('')}</div>
    <div class="sliders"><label>${t('size')}<input type="range" id="isz" min="1" max="100"></label><label>${t('opac')}<input type="range" id="iop" min="10" max="100"></label><label>${t('rotT')}<input type="range" id="irt" min="-180" max="180"></label></div>
    <div class="bar c"><button class="act" id="ied">${ic('edit')}${t('editT')}</button><button class="act" id="ifn">Aa</button><button class="act" id="ibd"><b>B</b></button><button class="act" id="idp">${ic('merge')}${t('dup')}</button><button class="act" id="ifr">${ic('up')}${t('front')}</button><button class="act" id="sd">${ic('trash')}${t('del')}</button></div></div>
  </div>
  <div class="ptabs">${tab('f', 'filter', 'fltr', 1)}${tab('a', 'crop', 'adj')}${tab('s', 'plus', 'addT')}${tab('d', 'edit', 'drawT')}</div>`, { lv: 2, cls: 'ed', back });
  const pv = $('#pv', el); p.stamps = p.stamps ? p.stamps.map(s => ({ ...s })) : []; let baseC = null, sel = -1, last = -1, moved = false, inspOn = false, curTab = 'f';
  /* history (undo / redo) */
  const snapOf = () => JSON.parse(JSON.stringify({ corners: p.corners, filter: p.filter, rot: p.rot || 0, bright: p.bright || 0, contrast: p.contrast || 0, stamps: p.stamps }));
  const syncUI = () => { $('#br', el).value = p.bright || 0; $('#ct', el).value = p.contrast || 0; $$('#fb .act', el).forEach(x => x.classList.toggle('on', x.dataset.f === p.filter)); $('#un', el).disabled = p._i <= 0; $('#re', el).disabled = p._i >= p._h.length - 1 };
  const commit = () => { p._h.splice(p._i + 1); p._h.push(snapOf()); if (p._h.length > 60) p._h.shift(); p._i = p._h.length - 1; syncUI() };
  const jump = i => { p._i = i; Object.assign(p, JSON.parse(JSON.stringify(p._h[i]))); select(-1); syncUI(); draw() };
  const paint = () => { if (!baseC) return; pv.width = baseC.width; pv.height = baseC.height; const x = pv.getContext('2d'); x.drawImage(baseC, 0, 0); drawStamps(pv, p);
    const q = p.stamps[last]; if (q && q.x !== undefined && inspOn) { const b = stampBox(pv, q); if (b) { x.save(); x.translate(q.x * pv.width, q.y * pv.height); if (q.rot) x.rotate(q.rot); x.setLineDash([10, 7]); x.lineWidth = 3; x.strokeStyle = '#38e1ff'; x.shadowColor = '#000'; x.shadowBlur = 4; x.strokeRect(-b.w / 2 - 6, -b.h / 2 - 6, b.w + 12, b.h + 12); x.restore() } } };
  const showPn = k => $$('.pn', el).forEach(x => x.classList.toggle('on', x.dataset.p === k));
  const fillInsp = () => { const q = p.stamps[last]; if (!q) return; const isT = q.type === 'text'; $('#isz', el).value = q.type === 'img' ? q.w * 100 : q.w * 400; $('#iop', el).value = (q.alpha ?? 1) * 100; $('#irt', el).value = Math.round((q.rot || 0) * 180 / Math.PI);
    ['#ics', '#ied', '#ifn', '#ibd'].forEach(z => $(z, el).style.display = isT ? '' : 'none'); $$('#ics .sw2', el).forEach(b => b.classList.toggle('on', b.dataset.c === q.color)) };
  function select(i) { last = i; const q = p.stamps[i]; if (q && q.x !== undefined) { inspOn = true; fillInsp(); showPn('i') } else if (inspOn) { inspOn = false; showPn(curTab) } if (baseC) paint() }
  let drawing = false, again = false;
  const draw = async () => { if (drawing) { again = true; return } drawing = true; do { again = false; baseC = await renderPage(p, 1100, sc, true); paint() } while (again); drawing = false };
  if (!p._h) { p._h = [snapOf()]; p._i = 0 } else if (JSON.stringify(snapOf()) !== JSON.stringify(p._h[p._i])) commit();
  const addStamp = async s => { if (s.src) await loadI(s.src); p.stamps.push(s); commit(); select(p.stamps.length - 1) };
  const np = e => { const r = pv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height, r] };
  /* tabs */
  let dm = null, dcol = '#e5231b', dlw = .006; const setDm = m => { dm = dm === m ? null : m; $('#dw', el).classList.toggle('on', dm === 'pen'); $('#hl', el).classList.toggle('on', dm === 'hl'); $('#er', el).classList.toggle('on', dm === 'er'); $$('[data-sh]', el).forEach(b => b.classList.toggle('on', dm === 'sh:' + b.dataset.sh)); if (dm) { inspOn = false; last = -1; paint() } };
  $$('[data-sh]', el).forEach(b => b.onclick = () => setDm('sh:' + b.dataset.sh));
  $$('#dcs .sw2', el).forEach(b => b.onclick = () => { dcol = b.dataset.c; $$('#dcs .sw2', el).forEach(x => x.classList.toggle('on', x === b)) }); $('#dlw', el).oninput = e => dlw = e.target.value / 1000;
  $$('.ptabs button', el).forEach(b => b.onclick = () => { curTab = b.dataset.t; inspOn = false; last = -1; $$('.ptabs button', el).forEach(x => x.classList.toggle('on', x === b)); showPn(curTab); if (b.dataset.t !== 'd' && dm) setDm(dm); paint() });
  $('#dw', el).onclick = () => setDm('pen'); $('#hl', el).onclick = () => setDm('hl'); $('#er', el).onclick = () => setDm('er');
  let stroke = false;
  pv.onpointerdown = e => { const [nx, ny, r] = np(e); moved = false;
    if (dm) { const sh = dm.startsWith('sh:') ? dm.slice(3) : '';
      p.stamps.push(sh ? { type: 'shape', kind: sh === 'redact' ? 'rect' : sh, fill: sh === 'redact', x1: nx, y1: ny, x2: nx, y2: ny, color: sh === 'redact' ? '#000000' : dcol, lw: dlw, alpha: 1 } : dm === 'er' ? { type: 'path', pts: [[nx, ny]], color: '#ffffff', lw: .03, alpha: 1 } : dm === 'pen' ? { type: 'path', pts: [[nx, ny]], color: dcol, lw: dlw * .7, alpha: 1 } : { type: 'path', pts: [[nx, ny]], color: dcol === '#111111' ? '#ffe600' : dcol, lw: .025, alpha: .4 }); sel = p.stamps.length - 1; stroke = true; pv.setPointerCapture(e.pointerId); paint(); return }
    let bd = .25, bi = -1; p.stamps.forEach((s, i) => { if (s.x === undefined) return; const d = Math.hypot(s.x - nx, (s.y - ny) * r.height / r.width); if (d < bd) { bd = d; bi = i } }); sel = bi; if (bi >= 0) { pv.setPointerCapture(e.pointerId); if (bi !== last) select(bi) } else if (inspOn) select(-1) };
  pv.onpointermove = e => { if (sel < 0) return; const [nx, ny] = np(e); moved = true; if (stroke) { const q = p.stamps[sel]; if (q.type === 'shape') { q.x2 = nx; q.y2 = ny } else q.pts.push([nx, ny]); paint(); return } p.stamps[sel].x = clamp(nx, 0, 1); p.stamps[sel].y = clamp(ny, 0, 1); paint() };
  pv.onpointerup = pv.onpointercancel = () => { if (sel >= 0 && (stroke || moved)) commit(); sel = -1; stroke = false; moved = false };
  const Q = () => p.stamps[last], upd = () => { paint() };
  $('#isz', el).oninput = e => { const q = Q(); if (q) { q.w = q.type === 'img' ? e.target.value / 100 : e.target.value / 400; upd() } };
  $('#iop', el).oninput = e => { const q = Q(); if (q) { q.alpha = e.target.value / 100; upd() } };
  $('#irt', el).oninput = e => { const q = Q(); if (q) { q.rot = e.target.value * Math.PI / 180; upd() } };
  $('#isz', el).onchange = $('#iop', el).onchange = $('#irt', el).onchange = commit;
  $$('#ics .sw2', el).forEach(b => b.onclick = () => { const q = Q(); if (q) { q.color = b.dataset.c; fillInsp(); paint(); commit() } });
  $('#ied', el).onclick = async () => { const q = Q(); if (!q) return; const v = await prompt2(t('textQ'), q.text); if (v) { q.text = v; paint(); commit() } };
  $('#ifn', el).onclick = () => { const q = Q(); if (!q) return; const k = Object.keys(FONTS); q.font = k[(k.indexOf(q.font || 'sans') + 1) % k.length]; paint(); commit() };
  $('#ibd', el).onclick = () => { const q = Q(); if (!q) return; q.bold = q.bold === false; paint(); commit() };
  $('#idp', el).onclick = () => { const q = Q(); if (!q) return; p.stamps.push({ ...q, x: clamp(q.x + .05, 0, 1), y: clamp(q.y + .05, 0, 1) }); commit(); select(p.stamps.length - 1) };
  $('#ifr', el).onclick = () => { const q = Q(); if (!q) return; p.stamps.push(p.stamps.splice(last, 1)[0]); commit(); select(p.stamps.length - 1) };
  $('#sd', el).onclick = () => { if (Q()) { p.stamps.splice(last, 1); commit(); select(-1) } };
  $$('.stp', el).forEach(b => b.onclick = () => addStamp({ type: 'text', text: t(b.dataset.s), x: .5, y: .5, w: .07, color: b.dataset.c, alpha: .9, rot: -.25, box: true }));
  $('#ai', el).onclick = () => { const f = document.createElement('input'); f.type = 'file'; f.accept = 'image/*'; f.onchange = async () => { const fl = f.files[0]; if (!fl) return; const bm = await createImageBitmap(fl), k = Math.min(1, 700 / Math.max(bm.width, bm.height)), c = document.createElement('canvas'); c.width = Math.round(bm.width * k); c.height = Math.round(bm.height * k); c.getContext('2d').drawImage(bm, 0, 0, c.width, c.height); addStamp({ type: 'img', src: c.toDataURL('image/png'), x: .5, y: .5, w: .35, rot: 0 }) }; f.click() };
  $('#fa', el).onclick = async () => { if (!await confirm2(t('applyAll'))) return; const dn = busy(); try { for (let i = 0; i < doc.pages.length; i++) { const pg = i === idx ? doc.pages[i] : doc.pages[i]; pg.filter = p.filter; if (i === idx) Object.assign(pg, { corners: p.corners, rot: p.rot, bright: p.bright, contrast: p.contrast, stamps: p.stamps }); await bake(pg, await srcCanvas(pg.orig)) } await saveDoc(doc) } finally { dn() } toast(t('applied')); openDoc(doc.id) };
  $('#tt', el).onclick = async () => { const v = await prompt2(t('textQ'), ''); if (v) addStamp({ type: 'text', text: v, x: .5, y: .5, w: .05, color: '#111', alpha: 1, rot: 0 }) };
  $('#wm', el).onclick = async () => { const v = await prompt2(t('wm'), ''); if (v) addStamp({ type: 'text', text: v, x: .5, y: .5, w: .1, color: '#888', alpha: .3, rot: -.6 }) };
  const fill = (text, extra) => addStamp({ type: 'text', text, x: .5, y: .5, w: .04, color: '#111', alpha: 1, rot: 0, ...extra });
  $('#fk', el).onclick = () => fill('✓', { color: '#0a8f3c', w: .06 }); $('#fx', el).onclick = () => fill('✗', { color: '#d1242f', w: .06 });
  $('#fd', el).onclick = () => fill(new Date().toLocaleDateString(cfg.lang, { year: 'numeric', month: '2-digit', day: '2-digit' }));
  $('#fn', el).onclick = async () => { const v = await prompt2(t('fNoteQ'), ''); if (v) fill(v, { bg: '#fff3a0', w: .035 }) };
  $('#sg', el).onclick = () => signPad(src => addStamp({ type: 'img', src, x: .72, y: .85, w: .3, rot: 0 }));
  syncUI(); draw();
  setTimeout(async () => { for (const f of F) { const c = await renderPage({ ...p, filter: f, bright: 0, contrast: 0, stamps: [] }, 130, sc), s = $(`.fth[data-f=${f}]`, el); if (s) s.style.backgroundImage = `url(${c.toDataURL('image/jpeg', .6)})` } }, 50);
  $$('#fb .act', el).forEach(b => b.onclick = () => { p.filter = b.dataset.f; syncUI(); draw(); commit() });
  $('#br', el).oninput = e => { p.bright = +e.target.value; draw() }; $('#ct', el).oninput = e => { p.contrast = +e.target.value; draw() };
  $('#br', el).onchange = $('#ct', el).onchange = commit;
  $('#rl', el).onclick = () => { p.rot = ((p.rot || 0) + 90) % 360; draw(); commit() };
  $('#un', el).onclick = () => p._i > 0 && jump(p._i - 1); $('#re', el).onclick = () => p._i < p._h.length - 1 && jump(p._i + 1);
  $('#bk', el).onclick = back;
  $('#cr', el).onclick = () => cropScreen(sc, p.corners, c => { p.corners = c; editPage(doc, idx, p) }, () => editPage(doc, idx, p));
  $('#sv', el).onclick = async () => { const dn = busy(); const t2 = doc.pages[idx]; Object.assign(t2, { corners: p.corners, filter: p.filter, rot: p.rot, bright: p.bright, contrast: p.contrast, stamps: p.stamps }); await bake(t2, sc); await saveDoc(doc); dn(); openDoc(doc.id) };
}
function signPad(done) {
  const saved = LS.get('sig', null), s = sheet(`<h2>${t('signHere')}</h2><canvas id="pd" width="600" height="260" style="width:100%;border:1.5px dashed var(--bd);border-radius:12px;touch-action:none"></canvas><div class="btns"><button class="pill o" id="cl">${t('clearSig')}</button>${saved ? `<button class="pill o" id="sv2">${t('useSaved')}</button>` : ''}<button class="pill" id="ok">${t('ok')}</button></div>`);
  const cv = $('#pd', s.el), x = cv.getContext('2d'); x.lineWidth = 6; x.lineCap = x.lineJoin = 'round'; x.strokeStyle = '#1a2fd0'; let dr = false, any = false;
  const pt = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * cv.width / r.width, (e.clientY - r.top) * cv.height / r.height] };
  cv.onpointerdown = e => { dr = true; any = true; cv.setPointerCapture(e.pointerId); const [a, b] = pt(e); x.beginPath(); x.moveTo(a, b); x.lineTo(a + .1, b); x.stroke() }; cv.onpointermove = e => { if (!dr) return; const [a, b] = pt(e); x.lineTo(a, b); x.stroke() }; cv.onpointerup = () => dr = false;
  $('#cl', s.el).onclick = () => { x.clearRect(0, 0, cv.width, cv.height); any = false };
  if (saved) $('#sv2', s.el).onclick = () => { s.close(); done(saved) };
  $('#ok', s.el).onclick = () => { if (!any) return; const d = x.getImageData(0, 0, cv.width, cv.height).data; let x0 = 1e9, y0 = 1e9, x1 = 0, y1 = 0; for (let i = 3; i < d.length; i += 4)if (d[i] > 20) { const k = (i - 3) / 4, px = k % cv.width, py = (k / cv.width) | 0; x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py) }
    const o = cnv(x1 - x0 + 12, y1 - y0 + 12); o.getContext('2d').drawImage(cv, x0 - 6, y0 - 6, o.width, o.height, 0, 0, o.width, o.height); const u = o.toDataURL('image/png'); LS.set('sig', u); s.close(); done(u) };
}

/* ===== TRASH / PIN ===== */
async function trashScreen() {
  const ds = (await DB.allMeta()).filter(d => d.deleted).sort((a, b) => b.deleted - a.deleted);
  const el = mount(`<div class="hdr">${ibtn('back', 'bk', 'flip')}<h1>${t('trash')}</h1></div><div class="body">${ds.length ? ds.map(d => `<div class="row" data-id="${d.id}"><span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${d.name.replace(/</g, '&lt;')}</span><button class="act" data-r>${ic('up')}${t('restore')}</button><button class="act" data-x style="color:var(--red)">${ic('trash')}${t('delForever')}</button></div>`).join('') : `<div class="empty">${ic('trash')}<div>${t('trashEmpty')}</div></div>`}</div>`, { lv: 1, back: () => home('me') });
  $('#bk', el).onclick = () => home('me');
  $$('.row', el).forEach(r => { const id = r.dataset.id; $('[data-r]', r).onclick = async () => { const d = await DB.get(id); delete d.deleted; await DB.put(d); trashScreen() }; $('[data-x]', r).onclick = async () => { if (await confirm2(t('delQ'))) { await DB.del(id); trashScreen() } } });
}
const sha = async s => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('scanner:' + s)))].map(b => b.toString(16).padStart(2, '0')).join('');
function pinPad(title, cancellable, bio) {
  return new Promise(res => {
    const o = document.createElement('div'); o.className = 'lock'; let v = '';
    const done = r => { o.remove(); res(r) };
    const draw = () => { o.innerHTML = `<h2>${title}</h2><div class="dots">${[0, 1, 2, 3].map(i => `<i class="${i < v.length ? 'f' : ''}"></i>`).join('')}</div><div class="keys">${[1, 2, 3, 4, 5, 6, 7, 8, 9, bio ? 'b' : cancellable ? 'x' : '', 0, '<'].map(k => `<button data-k="${k}">${k === '<' ? '⌫' : k === 'x' ? '✕' : k === 'b' ? '☝' : k}</button>`).join('')}</div>`;
      $$('[data-k]', o).forEach(b => b.onclick = () => { const k = b.dataset.k; if (k === 'x') done(null); else if (k === 'b') bio().then(ok => ok && done('__bio')); else if (k === '<') { v = v.slice(0, -1); draw() } else if (k !== '') { v += k; draw(); if (v.length === 4) setTimeout(() => done(v), 120) } }) };
    draw(); document.body.appendChild(o); if (bio) setTimeout(() => bio().then(ok => ok && done('__bio')), 250);
  });
}
let locking = false, hideT = 0;
async function lockApp() {
  if (!cfg.pin || locking) return; locking = true;
  const bio = cfg.bio && NATIVE ? async () => { try { await nat('BiometricAuthNative', 'internalAuthenticate', { reason: t('bioReason'), title: t('app'), allowDeviceCredential: true }); return true } catch { return false } } : null;
  for (; ;) { const v = await pinPad(t('enterPin'), false, bio); if (v === '__bio' || await sha(v) === cfg.pin) break; toast(t('wrongPin')) }
  locking = false;
}
async function togglePin() {
  if (cfg.pin) { const v = await pinPad(t('enterPin'), true); if (v === null) return; if (await sha(v) !== cfg.pin) { toast(t('wrongPin')); return } cfg.pin = ''; cfg.bio = false; saveCfg(); drawHome(); return }
  const a = await pinPad(t('setPin'), true); if (a === null) return; const b = await pinPad(t('confirmPin'), true); if (b === null) return;
  if (a !== b) { toast(t('pinMismatch')); return } cfg.pin = await sha(a); saveCfg(); drawHome();
}
document.addEventListener('visibilitychange', () => { if (document.hidden) hideT = Date.now(); else if (cfg.pin && Date.now() - hideT > 15000) lockApp() });

/* ===== Expenses (local receipt table) ===== */
const EXO = { get: () => LS.get('exp', {}), set(id, v) { const o = LS.get('exp', {}); o[id] = { ...(o[id] || {}), ...v }; LS.set('exp', o) } };
function parseExp(d) {
  const raw = d.text || '', tx = raw.replace(/[٠-٩]/g, c => '٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/٫/g, '.').replace(/٬/g, ','), L = tx.split('\n').map(z => z.trim()).filter(Boolean);
  const merchant = (raw.split('\n').map(z => z.trim()).find(l => /[A-Za-z\u0600-\u06FF]{3,}/.test(l)) || d.name).slice(0, 40).replace(/\b[a-z]/g, c => c.toUpperCase());
  const dm = tx.match(/\d{4}[-/.]\d{1,2}[-/.]\d{1,2}|\d{1,2}[-/.]\d{1,2}[-/.]\d{2,4}/), num = l => (l.match(/\d{1,3}(?:,\d{3})+(?:\.\d{1,2})?|\d+(?:\.\d{1,2})?/g) || []).map(z => parseFloat(z.replace(/,/g, ''))).filter(z => isFinite(z));
  let amt = 0; const key = /total|amount due|grand|balance|net|المجموع|الإجمالي|الاجمالي|المبلغ|الصافي|الاجمالى/i;
  for (const l of L) if (key.test(l)) { const n = num(l); if (n.length) amt = Math.max(...n) }
  if (!amt) { const all = L.flatMap(num).filter(z => z < 1e7); if (all.length) amt = Math.max(...all) }
  return { m: merchant, d: dm ? dm[0] : new Date(d.created || d.updated).toISOString().slice(0, 10), a: amt };
}
function expenseScreen() {
  let all = false; const back = () => { home('tools'); return true };
  const el = mount(`<div class="hdr">${ibtn('back', 'bk', 'flip')}<h1>${t('exp')}</h1>${ibtn('share', 'ex')}</div><div class="body" id="bd"></div>`, { lv: 1, back });
  $('#bk', el).onclick = back;
  const rows = () => { const o = EXO.get(); return S.docs.filter(d => d.text && (all || ['rec', 'inv'].includes(kindOf(d.text)) || o[d.id])).map(d => ({ id: d.id, ...parseExp(d), ...(o[d.id] || {}), doc: d.name })).sort((a, b) => String(b.d).localeCompare(String(a.d))) };
  const draw = () => {
    const R = rows(), tot = R.reduce((z, r) => z + (+r.a || 0), 0), bd = $('#bd', el);
    bd.innerHTML = `<div class="chips"><button class="chip ${all ? 'on' : ''}" id="al">${t('expAll')}</button></div>` + (R.length ? `<div class="grp">${R.map(r => `<button class="frow" data-id="${r.id}"><span class="fn"><b>${esc(r.m)}</b><br><small style="color:var(--mu)">${esc(String(r.d))}</small></span><span class="fc" style="font-weight:700;color:var(--tx);direction:ltr">${(+r.a || 0).toFixed(2)}</span></button>`).join('')}</div><div class="row" style="margin-top:12px"><span>${t('expTot')}</span><b style="direction:ltr">${tot.toFixed(2)}</b></div>` : `<p class="note">${t('expE')}</p>`);
    $('#al', bd).onclick = () => { all = !all; draw() };
    $$('.frow', bd).forEach(b => b.onclick = async () => { const r = R.find(z => z.id === b.dataset.id), m = await prompt2(t('expMer'), r.m); if (m === null) return; const a = await prompt2(t('expAmt'), String(r.a)); if (a === null) return; EXO.set(r.id, { m, a: parseFloat(String(a).replace(/[٠-٩]/g, c => '٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(',', '.')) || 0 }); draw() });
  };
  $('#ex', el).onclick = async () => { const R = rows(); if (!R.length) return; const q = v => '"' + String(v).replace(/"/g, '""') + '"', csv = '\ufeff' + ['Date,Merchant,Amount,Document'].concat(R.map(r => [q(r.d), q(r.m), (+r.a || 0).toFixed(2), q(r.doc)].join(','))).concat([',Total,' + R.reduce((z, r) => z + (+r.a || 0), 0).toFixed(2) + ',']).join('\r\n'); await shareFiles([new File([csv], 'expenses.csv', { type: 'text/csv' })], t('exp')) };
  draw();
}

/* ===== QR ===== */
async function qrScreen() {
  if (!('BarcodeDetector' in window)) { toast(t('qrNo')); return }
  let stream, timer, shown = false; const stop = () => { clearInterval(timer); stream && stream.getTracks().forEach(t => t.stop()) }, close = () => home();
  const el = mount(`<video playsinline muted autoplay style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover"></video><div class="top" style="position:absolute;top:0;inset-inline:0;padding:calc(8px + var(--st)) 10px;z-index:2">${ibtn('close', 'cx')}</div>`, { lv: 'up', cls: 'cam', cleanup: stop, back: close }); $('#cx', el).onclick = close;
  const v = $('video', el), bd = new BarcodeDetector();
  try { stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } }); v.srcObject = stream; await v.play() } catch { toast(t('camFail')); return }
  timer = setInterval(async () => { if (shown || !v.videoWidth) return; const r = await bd.detect(v).catch(() => []); if (!r.length) return; shown = true; const val = r[0].rawValue, isU = /^https?:\/\//i.test(val);
    const s = sheet(`<h2>QR</h2><textarea dir="auto" readonly style="min-height:90px">${val.replace(/</g, '&lt;')}</textarea><div class="btns"><button class="pill o" id="cp">${t('copy')}</button>${isU ? `<button class="pill o" id="op">${t('open')}</button>` : ''}<button class="pill" id="cl">${t('done')}</button></div>`);
    $('#cp', s.el).onclick = () => { navigator.clipboard?.writeText(val); toast(t('copied')) }; if (isU) $('#op', s.el).onclick = () => open(val, '_blank'); $('#cl', s.el).onclick = () => { s.close(); shown = false } }, 400);
}

/* ===== CROP ===== */
async function cropScreen(sc, corners, onDone, onCancel) {
  let pts = corners.map(c => [...c]); const el = mount(`<div class="hdr">${ibtn('close', 'cx')}<h1>${t('crop')}</h1>${ibtn('check', 'ok')}</div><div class="stage" id="stg"><canvas class="h" id="cv" style="max-width:none;max-height:none;width:100%;height:100%"></canvas><div class="hint2">${t('cropHint')}</div></div>
  <div class="bar c"><button class="act" id="au">${ic('auto')}${t('auto')}</button><button class="act" id="fu">${ic('full')}${t('full')}</button></div>`, { lv: 3, cls: 'ed', back: onCancel, cleanup: () => removeEventListener('resize', layout) });
  const cv = $('#cv', el), stg = $('#stg', el), dpr = devicePixelRatio || 1; let R, drag = -1, lastP = [0, 0];
  const layout = () => { const w = stg.clientWidth, h = stg.clientHeight; cv.width = w * dpr; cv.height = h * dpr; const m = 28, s = Math.min((w - 2 * m) / sc.width, (h - 2 * m) / sc.height); R = { s, x: (w - sc.width * s) / 2, y: (h - sc.height * s) / 2 }; draw() };
  const toS = ([a, b]) => [R.x + a * sc.width * R.s, R.y + b * sc.height * R.s];
  function draw() {
    const x = cv.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, cv.width, cv.height); x.drawImage(sc, R.x, R.y, sc.width * R.s, sc.height * R.s);
    if (drag >= 0) { const dp = drag < 4 ? pts[drag] : [(pts[drag - 4][0] + pts[(drag - 3) % 4][0]) / 2, (pts[drag - 4][1] + pts[(drag - 3) % 4][1]) / 2], [px, py] = dp, r = 54, W = cv.width / dpr, [fx] = toS(dp), lx = fx < W / 2 ? W - r - 12 : r + 12, ly = r + 12, half = r / (R.s * 2.5); x.save(); x.beginPath(); x.arc(lx, ly, r, 0, 7); x.clip(); x.fillStyle = '#000'; x.fillRect(lx - r, ly - r, 2 * r, 2 * r); x.drawImage(sc, px * sc.width - half, py * sc.height - half, 2 * half, 2 * half, lx - r, ly - r, 2 * r, 2 * r); x.restore(); x.beginPath(); x.arc(lx, ly, r, 0, 7); x.strokeStyle = '#fff'; x.lineWidth = 3; x.stroke(); x.beginPath(); x.moveTo(lx - 8, ly); x.lineTo(lx + 8, ly); x.moveTo(lx, ly - 8); x.lineTo(lx, ly + 8); x.strokeStyle = '#2457F5'; x.lineWidth = 1.5; x.stroke() }
    const P2 = pts.map(toS); x.save(); x.beginPath(); x.rect(R.x, R.y, sc.width * R.s, sc.height * R.s); P2.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.closePath(); x.fillStyle = 'rgba(8,11,24,.55)'; x.fill('evenodd'); x.restore(); x.beginPath(); P2.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.closePath(); x.strokeStyle = '#fff'; x.lineWidth = 2; x.stroke();
    P2.forEach(([a, b], i) => { x.beginPath(); x.arc(a, b, 13, 0, 7); x.fillStyle = '#fff'; x.fill(); x.strokeStyle = '#2457F5'; x.lineWidth = 3; x.stroke(); const [c, d] = P2[(i + 1) % 4], mx = (a + c) / 2, my = (b + d) / 2; x.beginPath(); x.arc(mx, my, 8, 0, 7); x.fillStyle = '#fff'; x.fill(); x.strokeStyle = '#2457F5'; x.lineWidth = 2.5; x.stroke() });
  }
  const pos = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top] };
  cv.onpointerdown = e => { const [mx, my] = pos(e); lastP = [mx, my]; let bd = 44, bi = -1; const P2 = pts.map(toS); P2.forEach(([a, b], i) => { const d = Math.hypot(a - mx, b - my); if (d < bd) { bd = d; bi = i } }); if (bi < 0) { bd = 36; P2.forEach(([a, b], i) => { const [c, d2] = P2[(i + 1) % 4], d = Math.hypot((a + c) / 2 - mx, (b + d2) / 2 - my); if (d < bd) { bd = d; bi = 4 + i } }) } drag = bi; if (bi >= 0) cv.setPointerCapture(e.pointerId) };
  cv.onpointermove = e => { if (drag < 0) return; const [mx, my] = pos(e); if (drag >= 4) { const i = drag - 4, dx = (mx - lastP[0]) / (sc.width * R.s), dy = (my - lastP[1]) / (sc.height * R.s); for (const k of [i, (i + 1) % 4]) pts[k] = [clamp(pts[k][0] + dx, 0, 1), clamp(pts[k][1] + dy, 0, 1)]; lastP = [mx, my]; draw(); return } pts[drag] = [clamp((mx - R.x) / (sc.width * R.s), 0, 1), clamp((my - R.y) / (sc.height * R.s), 0, 1)]; draw() };
  cv.onpointerup = cv.onpointercancel = () => drag = -1;
  $('#cx', el).onclick = onCancel; $('#ok', el).onclick = () => onDone(pts); $('#fu', el).onclick = () => { pts = [[0, 0], [1, 0], [1, 1], [0, 1]]; draw() }; $('#au', el).onclick = () => { pts = detect(sc, sc.width, sc.height) || DEF.map(a => [...a]); draw() };
  layout(); addEventListener('resize', layout);
}

/* ===== boot ===== */
function onboard() {
  const S = [['scan', 1], ['auto', 2], ['user', 3]]; let k = 0;
  const o = document.createElement('div'); o.className = 'ob'; document.body.appendChild(o);
  const done = () => { LS.set('ob', true); o.remove() };
  const draw = () => { const [g, n] = S[k]; o.innerHTML = `<button class="obs" id="obs">${t('skip')}</button><div class="obi">${ic(g)}</div><h2>${t('obT' + n)}</h2><p>${t('obB' + n)}</p><div class="obd">${S.map((_, j) => `<i class="${j === k ? 'on' : ''}"></i>`).join('')}</div><button class="obn" id="obn">${k === 2 ? t('start') : t('next')}</button>`;
    $('#obs', o).onclick = done; $('#obn', o).onclick = () => { if (k === 2) done(); else { k++; draw() } } };
  draw();
}
(() => {
  let st = null; const rtl = () => cfg.lang === 'ar', DIRS = () => rtl() ? -1 : 1;
  app.addEventListener('pointerdown', e => {
    if (!backFn || curLv < 1 || $('.sheet-bg') || $('.lock') || (e.pointerType === 'mouse' && e.buttons !== 1)) return;
    const ex = rtl() ? innerWidth - e.clientX : e.clientX; if (ex > 22) return; st = { x: e.clientX, y: e.clientY, t: Date.now(), on: false, d: 0, el: app.lastElementChild, id: e.pointerId };
  });
  addEventListener('pointermove', e => {
    if (!st || e.pointerId !== st.id) return; const d = (e.clientX - st.x) * DIRS(), dy = e.clientY - st.y;
    if (!st.on) { if (Math.abs(dy) > 14 && Math.abs(dy) > d) { st = null; return } if (d > 12) { st.on = true; st.el.style.transition = 'none'; st.el.style.animation = 'none'; st.el.classList.add('swp') } else return }
    st.d = Math.max(0, d); st.el.style.transform = `translate3d(${st.d * DIRS()}px,0,0)`;
  });
  const end = () => {
    if (!st) return; const o = st; st = null; if (!o.on) return; const fast = o.d / Math.max(1, Date.now() - o.t) > .5;
    if (o.d > innerWidth * .33 || fast) { window.SWX = o.d * DIRS(); const r = backFn && backFn(); if (r !== false && app.lastElementChild !== o.el) return; if (r === false) { window.SWX = 0 } }
    o.el.style.transition = 'transform .25s cubic-bezier(.32,.72,0,1)'; o.el.style.transform = ''; setTimeout(() => { o.el.style.transition = ''; o.el.style.animation = ''; o.el.classList.remove('swp') }, 260);
  };
  addEventListener('pointerup', end); addEventListener('pointercancel', end);
})();
(async () => {
  applyTheme(); applyLang(); await DB.open(); home(); lockApp(); if (!LS.get('ob', false)) onboard();
  if (NATIVE) Capacitor.nativeCallback('App', 'addListener', { eventName: 'backButton' }, () => {
    const sh = $$('.sheet-bg:not(.out)'); if (sh.length) { sh[sh.length - 1].remove(); return } if ($('.lock')) return;
    const r = backFn ? backFn() : false; if (r === false) nat('App', 'exitApp');
  });
  if ('serviceWorker' in navigator) navigator.serviceWorker.getRegistrations().then(rs => rs.forEach(r => r.unregister())).catch(() => { }); if (window.caches) caches.keys().then(ks => ks.forEach(k => caches.delete(k))).catch(() => { });
})();
