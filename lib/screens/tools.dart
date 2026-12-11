import 'dart:io';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../main.dart';
import '../services.dart';
import '../store.dart';
import '../util.dart';
import 'files.dart';
import 'widgets.dart';

class Tools {
  static Future<void> extractText(BuildContext c) async {
    final files = await Scan.document();
    if (files.isEmpty || !c.mounted) return;
    final d = await Store.I.create(files: files, title: 'نص مستخرج ${fmtDate(DateTime.now().millisecondsSinceEpoch)}');
    if (!c.mounted) return;
    await Flows.busy(c, Store.I.hasAI ? 'يقرأ الذكاء الاصطناعي المستند…' : 'استخراج النص (لاتيني، دون إنترنت)…', () => AI.extract(d));
    if (c.mounted) Flows.openDoc(c, d);
  }

  static Future<Doc?> pickDoc(BuildContext c, String title) {
    final docs = Store.I.docs;
    if (docs.isEmpty) {
      snack(c, 'لا توجد مستندات بعد');
      return Future.value(null);
    }
    return showModalBottomSheet<Doc>(
      context: c,
      isScrollControlled: true,
      showDragHandle: true,
      builder: (c) => SizedBox(
        height: MediaQuery.of(c).size.height * .7,
        child: Column(children: [
          Text(title, style: Theme.of(c).textTheme.titleMedium),
          Expanded(child: ListView(children: [for (final d in docs) DocTile(d, onTap: () => Navigator.pop(c, d))])),
        ]),
      ),
    );
  }
}

class ToolsScreen extends StatelessWidget {
  const ToolsScreen({super.key});

  @override
  Widget build(BuildContext context) {
    Widget section(String t, List<Widget> items) => Padding(
          padding: const EdgeInsets.fromLTRB(12, 18, 12, 0),
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Padding(padding: const EdgeInsets.only(right: 6, bottom: 6), child: Text(t, style: Theme.of(context).textTheme.titleMedium)),
            GridView.count(
              crossAxisCount: 4,
              childAspectRatio: .78,
              shrinkWrap: true,
              physics: const NeverScrollableScrollPhysics(),
              children: items,
            ),
          ]),
        );
    const red = Color(0xFFFF5A4E), blue = Color(0xFF3D7BF0), green = Color(0xFF16A37F);
    return Scaffold(
      appBar: AppBar(title: const Text('أدوات')),
      body: ListView(padding: const EdgeInsets.only(bottom: 40), children: [
        section('المسح', [
          ToolBtn(Icons.document_scanner_outlined, 'مسح مستند', kBrand, () => Flows.scan(context)),
          ToolBtn(Icons.badge_outlined, 'بطاقة هوية', kBrand, () => Flows.idCard(context)),
          ToolBtn(Icons.image_outlined, 'استيراد صور', blue, () => Flows.gallery(context)),
          ToolBtn(Icons.drive_folder_upload_outlined, 'استيراد PDF', blue, () => Flows.files(context)),
        ]),
        section('أدوات PDF', [
          ToolBtn(Icons.merge_type, 'دمج PDF', red,
              () => Navigator.push(context, MaterialPageRoute(builder: (_) => const FilesScreen(pickMode: true)))),
          ToolBtn(Icons.compress, 'ضغط PDF', red, () async {
            final d = await Tools.pickDoc(context, 'اختر مستندًا لضغطه');
            if (d != null && context.mounted) await Flows.busy(context, 'جارٍ الضغط…', () => Export.sharePdf(d, compact: true));
          }),
          ToolBtn(Icons.collections_outlined, 'PDF إلى صور', red, () async {
            final d = await Tools.pickDoc(context, 'اختر مستندًا');
            if (d != null) await Export.shareImages(d);
          }),
          ToolBtn(Icons.print_outlined, 'طباعة', red, () async {
            final d = await Tools.pickDoc(context, 'اختر مستندًا للطباعة');
            if (d != null && context.mounted) await Flows.busy(context, 'تجهيز الطباعة…', () => Export.printDoc(d));
          }),
          ToolBtn(Icons.description_outlined, 'إلى Word', blue, () async {
            final d = await Tools.pickDoc(context, 'اختر مستندًا');
            if (d != null && context.mounted) await Flows.busy(context, 'جارٍ التحويل…', () => Export.shareWord(d));
          }),
          ToolBtn(Icons.photo_library_outlined, 'صور إلى PDF', blue, () => Flows.gallery(context)),
        ]),
        section('الذكاء الاصطناعي', [
          ToolBtn(Icons.text_fields, 'استخراج النص', green, () => Tools.extractText(context)),
          ToolBtn(Icons.auto_awesome_outlined, 'اسأل AI', green,
              () => Navigator.push(context, MaterialPageRoute(builder: (_) => const AskScreen()))),
          ToolBtn(Icons.calculate_outlined, 'حل المسائل', green,
              () => Navigator.push(context, MaterialPageRoute(builder: (_) => const AskScreen(preset: 'حل المسألة خطوة بخطوة')))),
          ToolBtn(Icons.translate, 'ترجمة', green,
              () => Navigator.push(context, MaterialPageRoute(builder: (_) => const AskScreen(preset: 'ترجم النص إلى العربية')))),
        ]),
      ]),
    );
  }
}

class AskScreen extends StatefulWidget {
  final String preset;
  final List<String> images;
  const AskScreen({super.key, this.preset = '', this.images = const []});
  @override
  State<AskScreen> createState() => _AskState();
}

class _AskState extends State<AskScreen> {
  late final imgs = [...widget.images];
  late final ctl = TextEditingController(text: widget.preset);
  String answer = '';
  bool busy = false;

  Future<void> _run() async {
    if (imgs.isEmpty) return snack(context, 'أضف صورة أولًا');
    if (ctl.text.trim().isEmpty) return snack(context, 'اكتب سؤالك');
    setState(() => busy = true);
    try {
      final a = await AI.ask(imgs, ctl.text.trim());
      setState(() => answer = a);
    } catch (e) {
      if (mounted) snack(context, '$e');
    } finally {
      if (mounted) setState(() => busy = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    const presets = ['حل المسألة خطوة بخطوة', 'ترجم النص إلى العربية', 'لخّص المستند', 'ما المبلغ والتاريخ؟', 'اشرح لي هذا'];
    return Scaffold(
      appBar: AppBar(title: const Text('اسأل الذكاء الاصطناعي')),
      body: ListView(padding: const EdgeInsets.all(16), children: [
        if (!Store.I.hasAI)
          const Card(child: Padding(padding: EdgeInsets.all(12), child: Text('هذه الميزة تحتاج مفتاح Claude API. أضفه من صفحة «أنا».'))),
        SizedBox(
          height: 110,
          child: ListView(scrollDirection: Axis.horizontal, children: [
            for (final (i, p) in imgs.indexed)
              Padding(
                padding: const EdgeInsets.only(left: 8),
                child: Stack(children: [
                  ClipRRect(borderRadius: BorderRadius.circular(8), child: Image.file(File(p), width: 82, height: 110, fit: BoxFit.cover, cacheWidth: 240)),
                  Positioned(
                    top: 0,
                    left: 0,
                    child: IconButton.filled(iconSize: 16, onPressed: () => setState(() => imgs.removeAt(i)), icon: const Icon(Icons.close)),
                  ),
                ]),
              ),
            _add(Icons.photo_camera_outlined, 'كاميرا', () async => imgs.addAll(await Scan.document(pages: 5))),
            _add(Icons.image_outlined, 'المعرض', () async => imgs.addAll(await Scan.gallery())),
          ]),
        ),
        const SizedBox(height: 14),
        Wrap(spacing: 8, runSpacing: 4, children: [
          for (final p in presets) ActionChip(label: Text(p), onPressed: () => setState(() => ctl.text = p)),
        ]),
        const SizedBox(height: 10),
        TextField(controller: ctl, minLines: 2, maxLines: 5, decoration: const InputDecoration(labelText: 'سؤالك', border: OutlineInputBorder())),
        const SizedBox(height: 12),
        FilledButton.icon(
          onPressed: busy ? null : _run,
          style: FilledButton.styleFrom(minimumSize: const Size.fromHeight(52), backgroundColor: kBrand),
          icon: busy ? const SizedBox(width: 18, height: 18, child: CircularProgressIndicator(strokeWidth: 2)) : const Icon(Icons.auto_awesome),
          label: Text(busy ? 'جارٍ التفكير…' : 'اسأل'),
        ),
        if (answer.isNotEmpty) ...[
          const SizedBox(height: 18),
          Row(children: [
            Text('الإجابة', style: Theme.of(context).textTheme.titleMedium),
            const Spacer(),
            IconButton(
              icon: const Icon(Icons.copy),
              onPressed: () {
                Clipboard.setData(ClipboardData(text: answer));
                snack(context, 'نُسخت الإجابة');
              },
            ),
          ]),
          SelectableText(answer, style: const TextStyle(fontSize: 16, height: 1.6)),
        ],
      ]),
    );
  }

  Widget _add(IconData i, String l, Future<void> Function() f) => Padding(
        padding: const EdgeInsets.only(left: 8),
        child: InkWell(
          onTap: () async {
            await f();
            if (mounted) setState(() {});
          },
          child: Container(
            width: 82,
            decoration: BoxDecoration(border: Border.all(color: Theme.of(context).colorScheme.outlineVariant), borderRadius: BorderRadius.circular(8)),
            child: Column(mainAxisAlignment: MainAxisAlignment.center, children: [Icon(i, color: kBrand), Text(l)]),
          ),
        ),
      );
}
