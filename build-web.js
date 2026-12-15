// Copies web assets (+ offline OCR engine and language data) into www/ for Capacitor.
const fs = require('fs'), path = require('path');
const out = path.join(__dirname, 'www');
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(path.join(out, 'ocr/lang'), { recursive: true });
const cp = (from, to) => fs.cpSync(path.join(__dirname, from), path.join(out, to), { recursive: true });
['index.html', 'style.css', 'app.js', 'sw.js', 'manifest.webmanifest', 'icons'].forEach(f => cp(f, f));
const nm = 'node_modules/';
cp(nm + 'tesseract.js/dist/tesseract.min.js', 'ocr/tesseract.min.js');
cp(nm + 'tesseract.js/dist/worker.min.js', 'ocr/worker.min.js');
cp(nm + 'tesseract.js-core/tesseract-core-simd-lstm.wasm.js', 'ocr/tesseract-core-simd-lstm.wasm.js');
cp(nm + 'tesseract.js-core/tesseract-core-lstm.wasm.js', 'ocr/tesseract-core-lstm.wasm.js');
cp(nm + '@tesseract.js-data/ara/4.0.0_best_int/ara.traineddata.gz', 'ocr/lang/ara.traineddata.gz');
cp(nm + '@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz', 'ocr/lang/eng.traineddata.gz');
fs.mkdirSync(path.join(out, 'lib'), { recursive: true });
cp(nm + 'pdf-lib/dist/pdf-lib.min.js', 'lib/pdf-lib.min.js');
cp(nm + 'pdfjs-dist/build/pdf.min.js', 'lib/pdf.min.js');
cp(nm + 'pdfjs-dist/build/pdf.worker.min.js', 'lib/pdf.worker.min.js');
