import 'dart:convert';
import 'dart:io';
import 'dart:typed_data';

import 'package:file_picker/file_picker.dart';
import 'package:google_mlkit_document_scanner/google_mlkit_document_scanner.dart';
import 'package:google_mlkit_text_recognition/google_mlkit_text_recognition.dart';
import 'package:http/http.dart' as http;
import 'package:image_picker/image_picker.dart';
import 'package:path/path.dart' as p;
import 'package:path_provider/path_provider.dart';
import 'package:pdf/pdf.dart';
import 'package:pdf/widgets.dart' as pw;
import 'package:printing/printing.dart';
import 'package:share_plus/share_plus.dart';

import 'store.dart';
import 'util.dart';

// ======================= المسح والاستيراد =======================
class Scan {
  /// ماسح Google ML Kit: كشف الحواف، القص، تصحيح المنظور، الفلاتر، وعدة صفحات.
  /// إن لم تتوفر خدمات Google Play يرجع إلى الكاميرا العادية.
  static Future<List<String>> document({int pages = 30}) async {
    try {
      final scanner = DocumentScanner(
        options: DocumentScannerOptions(pageLimit: pages, mode: ScannerMode.full, isGalleryImport: true),
      );
      final res = await scanner.scanDocument();
      await scanner.close();
      final List? imgs = (res as dynamic).images as List?;
      return imgs?.cast<String>() ?? <String>[];
    } catch (e) {
      final msg = e.toString().toLowerCase();
      if (msg.contains('cancel')) return [];
      final x = await ImagePicker().pickImage(source: ImageSource.camera, imageQuality: 90);
      return x == null ? [] : [x.path];
    }
  }

  static Future<List<String>> gallery() async {
    final xs = await ImagePicker().pickMultiImage(imageQuality: 92);
    return xs.map((e) => e.path).toList();
  }

  /// استيراد ملف PDF أو صور من الملفات، وتحويل صفحات PDF إلى صور.
  static Future<List<Uint8List>> files() async {
    final r = await FilePicker.platform.pickFiles(
      type: FileType.custom,
      allowedExtensions: ['pdf', 'jpg', 'jpeg', 'png', 'webp'],
      allowMultiple: true,
    );
    if (r == null) return [];
    final out = <Uint8List>[];
    for (final f in r.files) {
      if (f.path == null) continue;
      if (p.extension(f.path!).toLowerCase() == '.pdf') {
        final bytes = await File(f.path!).readAsBytes();
        await for (final page in Printing.raster(bytes, dpi: 160)) {
          out.add(await page.toPng());
        }
      } else {
        out.add(await File(f.path!).readAsBytes());
      }
    }
    return out;
  }

  /// بطاقة هوية: وجه وظهر في صفحة واحدة.
  static Future<Uint8List?> idCard() async {
    final shots = await document(pages: 2);
    if (shots.isEmpty) return null;
    return Img.idCard(shots.first, shots.length > 1 ? shots[1] : null);
  }
}

// ======================= التصدير والمشاركة =======================
class Export {
  static Future<Directory> _tmp() async {
    final d = Directory(p.join((await getTemporaryDirectory()).path, 'export'));
    if (await d.exists()) await d.delete(recursive: true);
    await d.create(recursive: true);
    return d;
  }

  static Future<File> pdf(Doc d, {bool compact = false}) async {
    final doc = pw.Document(title: d.title, creator: 'الماسح الذكي');
    for (final path in d.paths) {
      final bytes = compact ? await Img.shrink(path, maxSide: 1400, q: 70) : await File(path).readAsBytes();
      final im = pw.MemoryImage(bytes);
      doc.addPage(pw.Page(
        pageFormat: PdfPageFormat.a4,
        margin: const pw.EdgeInsets.all(14),
        build: (_) => pw.Center(child: pw.Image(im, fit: pw.BoxFit.contain)),
      ));
    }
    final f = File(p.join((await _tmp()).path, '${safeName(d.title)}.pdf'));
    await f.writeAsBytes(await doc.save(), flush: true);
    return f;
  }

  /// ملف Word: مستند HTML بامتداد .doc يفتحه Word وWPS وGoogle Docs.
  static Future<File> word(Doc d) async {
    String e(String s) => const HtmlEscape().convert(s);
    final body = d.text.trim().isEmpty
        ? '<p>(لا يوجد نص مستخرج بعد. استخدم «تحليل ذكي» أو «استخراج النص» أولًا)</p>'
        : d.text.split('\n').map((l) => '<p>${e(l)}</p>').join();
    final html = '<html dir="rtl"><head><meta charset="utf-8"><title>${e(d.title)}</title>'
        '<style>body{font-family:Arial;font-size:13pt;direction:rtl;text-align:right}p{margin:0 0 6pt}</style></head>'
        '<body><h1>${e(d.title)}</h1>$body</body></html>';
    final f = File(p.join((await _tmp()).path, '${safeName(d.title)}.doc'));
    await f.writeAsString(html, flush: true);
    return f;
  }

  static Future<void> sharePdf(Doc d, {bool compact = false}) async =>
      Share.shareXFiles([XFile((await pdf(d, compact: compact)).path, mimeType: 'application/pdf')], subject: d.title);

  static Future<void> shareWord(Doc d) async =>
      Share.shareXFiles([XFile((await word(d)).path, mimeType: 'application/msword')], subject: d.title);

  static Future<void> shareImages(Doc d) async =>
      Share.shareXFiles(d.paths.map((e) => XFile(e, mimeType: 'image/jpeg')).toList(), subject: d.title);

  static Future<void> shareText(Doc d) async => Share.share(d.text.isEmpty ? d.title : d.text, subject: d.title);

  static Future<void> printDoc(Doc d) async {
    final f = await pdf(d);
    await Printing.layoutPdf(onLayout: (_) => f.readAsBytes(), name: d.title);
  }
}

// ======================= الذكاء الاصطناعي =======================
class AiResult {
  final String title, cat, summary, text;
  final List<String> tags;
  AiResult(this.title, this.cat, this.summary, this.text, this.tags);
}

class AI {
  static const _url = 'https://api.anthropic.com/v1/messages';

  static Future<String> _call(List<String> imagePaths, String prompt, {int maxTokens = 4096}) async {
    final s = Store.I;
    if (!s.hasAI) throw 'أضف مفتاح Claude API من صفحة «أنا» أولًا';
    final content = <Map<String, Object>>[];
    for (final path in imagePaths.take(5)) {
      final b = await Img.shrink(path, maxSide: 1568, q: 80);
      content.add({
        'type': 'image',
        'source': {'type': 'base64', 'media_type': 'image/jpeg', 'data': base64Encode(b)},
      });
    }
    content.add({'type': 'text', 'text': prompt});
    final res = await http
        .post(Uri.parse(_url),
            headers: {
              'x-api-key': s.apiKey,
              'anthropic-version': '2023-06-01',
              'content-type': 'application/json',
            },
            body: jsonEncode({
              'model': s.model,
              'max_tokens': maxTokens,
              'messages': [
                {'role': 'user', 'content': content}
              ],
            }))
        .timeout(const Duration(seconds: 120));
    final body = jsonDecode(utf8.decode(res.bodyBytes));
    if (res.statusCode != 200) {
      final m = (body is Map && body['error'] is Map) ? body['error']['message'] : res.statusCode;
      throw 'خطأ من الخادم: $m';
    }
    return (body['content'] as List).where((c) => c['type'] == 'text').map((c) => c['text']).join('\n');
  }

  /// يقرأ المستند (العربية وغيرها)، يستخرج النص، ويقترح العنوان والتصنيف والوسوم.
  static Future<AiResult> analyze(Doc d) async {
    final keys = cats.map((c) => c.key).join(', ');
    final raw = await _call(d.paths, '''
أنت نظام أرشفة لمستندات ممسوحة ضوئيًا (${d.pages.length} صفحة، أُرسلت أول ${d.pages.length > 5 ? 5 : d.pages.length}).
أعد JSON فقط، دون أي نص قبله أو بعده، بهذه المفاتيح:
{"title":"عنوان قصير وصفي بلغة المستند، مثل: فاتورة كهرباء - نوفمبر 2026",
 "category":"واحد فقط من: $keys",
 "tags":["3 إلى 6 وسوم قصيرة: الجهة، الاسم، التاريخ، المبلغ إن وُجد"],
 "summary":"ملخص بجملة أو جملتين بالعربية",
 "text":"النص الكامل المستخرج من كل الصفحات كما هو، مع الحفاظ على ترتيب الأسطر"}''', maxTokens: 8000);
    final a = raw.indexOf('{'), b = raw.lastIndexOf('}');
    if (a < 0 || b <= a) throw 'لم أفهم رد الذكاء الاصطناعي';
    final j = jsonDecode(raw.substring(a, b + 1)) as Map;
    final cat = cats.any((c) => c.key == j['category']) ? j['category'] as String : 'other';
    return AiResult(
      '${j['title'] ?? d.title}'.trim(),
      cat,
      '${j['summary'] ?? ''}',
      '${j['text'] ?? ''}',
      (j['tags'] is List) ? (j['tags'] as List).map((e) => '$e').take(8).toList() : <String>[],
    );
  }

  static Future<void> analyzeAndSave(Doc d) async {
    final r = await analyze(d);
    d
      ..title = r.title.isEmpty ? d.title : r.title
      ..cat = r.cat
      ..summary = r.summary
      ..text = r.text
      ..tags = r.tags
      ..analyzed = true;
    await Store.I.save(d);
  }

  /// سؤال حر عن مستند أو صورة (حل مسائل، ترجمة، شرح…).
  static Future<String> ask(List<String> images, String q) =>
      _call(images, '$q\n\nأجب بالعربية بإيجاز ووضوح، واعتمد على محتوى الصور.', maxTokens: 3000);

  /// استخراج نص دون إنترنت (الحروف اللاتينية فقط: إنجليزي، فرنسي، تشيكي…).
  static Future<String> offlineOcr(List<String> paths) async {
    final r = TextRecognizer(script: TextRecognitionScript.latin);
    final buf = StringBuffer();
    try {
      for (final path in paths) {
        final t = await r.processImage(InputImage.fromFilePath(path));
        if (t.text.trim().isNotEmpty) buf.writeln(t.text.trim());
      }
    } finally {
      await r.close();
    }
    return buf.toString().trim();
  }

  /// أفضل استخراج متاح: Claude إن وُجد المفتاح، وإلا ML Kit دون إنترنت.
  static Future<String> extract(Doc d) async {
    if (Store.I.hasAI) {
      await analyzeAndSave(d);
      return d.text;
    }
    final t = await offlineOcr(d.paths);
    d.text = t;
    await Store.I.save(d);
    return t;
  }
}
