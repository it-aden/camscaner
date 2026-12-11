import 'dart:io';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../main.dart';
import '../services.dart';
import '../store.dart';
import '../util.dart';
import 'tools.dart';

class DocView extends StatefulWidget {
  final int docId;
  const DocView({super.key, required this.docId});
  @override
  State<DocView> createState() => _DocViewState();
}

class _DocViewState extends State<DocView> {
  final pc = PageController();
  int page = 0, ver = 0;
  bool analyzing = false;

  Doc? get d => Store.I.byId(widget.docId);

  void _clearImages() {
    PaintingBinding.instance.imageCache
      ..clear()
      ..clearLiveImages();
    ver++;
  }

  Future<void> _analyze(Doc d) async {
    if (!Store.I.hasAI) {
      final t = await Flows.busy(context, 'استخراج النص دون إنترنت…', () => AI.extract(d));
      if (mounted && t != null) snack(context, t.isEmpty ? 'لم يُعثر على نص لاتيني. للعربية أضف مفتاح Claude من «أنا».' : 'تم استخراج النص');
      return;
    }
    setState(() => analyzing = true);
    try {
      await AI.analyzeAndSave(d);
      if (mounted) snack(context, 'تمت الأرشفة الذكية');
    } catch (e) {
      if (mounted) snack(context, '$e');
    } finally {
      if (mounted) setState(() => analyzing = false);
    }
  }

  Future<void> _addPages(Doc d) async {
    final how = await showModalBottomSheet<int>(
      context: context,
      showDragHandle: true,
      builder: (c) => SafeArea(
        child: Column(mainAxisSize: MainAxisSize.min, children: [
          ListTile(leading: const Icon(Icons.document_scanner_outlined), title: const Text('مسح بالكاميرا'), onTap: () => Navigator.pop(c, 0)),
          ListTile(leading: const Icon(Icons.image_outlined), title: const Text('من المعرض'), onTap: () => Navigator.pop(c, 1)),
        ]),
      ),
    );
    if (how == null) return;
    final files = how == 0 ? await Scan.document() : await Scan.gallery();
    if (files.isEmpty) return;
    await Store.I.addPages(d, files: files);
    d.analyzed = false;
    await Store.I.save(d);
  }

  Future<void> _rotate(Doc d) async {
    if (d.pages.isEmpty) return;
    await Img.rotate(d.pagePath(page), 90);
    setState(_clearImages);
  }

  void _managePages(Doc d) => showModalBottomSheet(
        context: context,
        isScrollControlled: true,
        showDragHandle: true,
        builder: (c) => StatefulBuilder(
          builder: (c, set) => SizedBox(
            height: MediaQuery.of(c).size.height * .7,
            child: Column(children: [
              const Text('اسحب لإعادة الترتيب'),
              Expanded(
                child: ReorderableListView(
                  onReorder: (a, b) async {
                    if (b > a) b--;
                    final x = d.pages.removeAt(a);
                    d.pages.insert(b, x);
                    set(() {});
                    await Store.I.save(d);
                  },
                  children: [
                    for (var i = 0; i < d.pages.length; i++)
                      ListTile(
                        key: ValueKey(d.pages[i]),
                        leading: Image.file(File(d.pagePath(i)), width: 44, height: 58, fit: BoxFit.cover, cacheWidth: 120),
                        title: Text('صفحة ${i + 1}'),
                        trailing: IconButton(
                          icon: const Icon(Icons.delete_outline),
                          onPressed: () async {
                            if (d.pages.length == 1) {
                              snack(c, 'لا يمكن حذف الصفحة الوحيدة؛ احذف المستند بدلًا منها');
                              return;
                            }
                            await Store.I.removePage(d, i);
                            set(() {});
                            if (page >= d.pages.length) page = d.pages.length - 1;
                          },
                        ),
                      ),
                  ],
                ),
              ),
            ]),
          ),
        ),
      );

  void _shareMenu(Doc d) => showModalBottomSheet(
        context: context,
        showDragHandle: true,
        builder: (c) {
          void run(String l, Future<void> Function() f) {
            Navigator.pop(c);
            Flows.busy(context, l, f);
          }

          return SafeArea(
            child: Column(mainAxisSize: MainAxisSize.min, children: [
              ListTile(leading: const Icon(Icons.picture_as_pdf, color: Color(0xFFFF5A4E)), title: const Text('PDF'), onTap: () => run('تجهيز PDF…', () => Export.sharePdf(d))),
              ListTile(leading: const Icon(Icons.compress), title: const Text('PDF مضغوط (حجم أصغر)'), onTap: () => run('جارٍ الضغط…', () => Export.sharePdf(d, compact: true))),
              ListTile(leading: const Icon(Icons.description, color: Color(0xFF3D7BF0)), title: const Text('Word'), onTap: () => run('جارٍ التحويل…', () => Export.shareWord(d))),
              ListTile(leading: const Icon(Icons.collections_outlined), title: const Text('صور JPG'), onTap: () => run('تجهيز الصور…', () => Export.shareImages(d))),
              ListTile(leading: const Icon(Icons.notes), title: const Text('النص فقط'), onTap: () => run('…', () => Export.shareText(d))),
              ListTile(leading: const Icon(Icons.print_outlined), title: const Text('طباعة'), onTap: () => run('تجهيز الطباعة…', () => Export.printDoc(d))),
            ]),
          );
        },
      );

  Future<void> _editText(Doc d) async {
    final t = await promptText(context, 'تعديل النص', initial: d.text, lines: 12);
    if (t == null) return;
    d.text = t;
    await Store.I.save(d);
  }

  Future<void> _editTags(Doc d) async {
    final t = await promptText(context, 'الوسوم (افصل بفاصلة)', initial: d.tags.join('، '));
    if (t == null) return;
    d.tags = t.split(RegExp('[,،]')).map((e) => e.trim()).where((e) => e.isNotEmpty).toList();
    await Store.I.save(d);
  }

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: Store.I,
      builder: (context, _) {
        final d = this.d;
        if (d == null) return const Scaffold(body: Center(child: Text('حُذف المستند')));
        final t = Theme.of(context).textTheme;
        final cs = Theme.of(context).colorScheme;
        final h = MediaQuery.of(context).size.height;
        return Scaffold(
          appBar: AppBar(
            title: GestureDetector(
              onTap: () async {
                final n = await promptText(context, 'إعادة التسمية', initial: d.title);
                if (n != null && n.trim().isNotEmpty) {
                  d.title = n.trim();
                  await Store.I.save(d);
                }
              },
              child: Text(d.title, overflow: TextOverflow.ellipsis),
            ),
            actions: [
              IconButton(tooltip: 'مشاركة', icon: const Icon(Icons.ios_share), onPressed: () => _shareMenu(d)),
              PopupMenuButton<int>(
                onSelected: (v) async {
                  if (v == 0) {
                    if (await confirm(context, 'حذف «${d.title}» نهائيًا؟', ok: 'حذف')) {
                      await Store.I.delete(d);
                      if (context.mounted) Navigator.pop(context);
                    }
                  } else if (v == 1) {
                    Navigator.push(context, MaterialPageRoute(builder: (_) => AskScreen(images: d.paths)));
                  }
                },
                itemBuilder: (_) => const [
                  PopupMenuItem(value: 1, child: Text('اسأل عن هذا المستند')),
                  PopupMenuItem(value: 0, child: Text('حذف المستند')),
                ],
              ),
            ],
          ),
          body: ListView(padding: const EdgeInsets.only(bottom: 24), children: [
            Container(
              height: h * .52,
              color: cs.surfaceContainerHighest,
              child: Stack(children: [
                PageView.builder(
                  key: ValueKey(ver),
                  controller: pc,
                  itemCount: d.pages.length,
                  onPageChanged: (i) => setState(() => page = i),
                  itemBuilder: (_, i) => InteractiveViewer(
                    maxScale: 5,
                    child: Padding(
                      padding: const EdgeInsets.all(12),
                      child: Image.file(File(d.pagePath(i)), fit: BoxFit.contain),
                    ),
                  ),
                ),
                Positioned(
                  bottom: 10,
                  left: 0,
                  right: 0,
                  child: Center(
                    child: Container(
                      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 3),
                      decoration: BoxDecoration(color: Colors.black54, borderRadius: BorderRadius.circular(20)),
                      child: Text('${page + 1} / ${d.pages.length}', style: const TextStyle(color: Colors.white)),
                    ),
                  ),
                ),
              ]),
            ),
            Material(
              color: cs.surface,
              child: Row(mainAxisAlignment: MainAxisAlignment.spaceAround, children: [
                _tool(Icons.add_photo_alternate_outlined, 'إضافة', () => _addPages(d)),
                _tool(Icons.rotate_right, 'تدوير', () => _rotate(d)),
                _tool(Icons.reorder, 'الصفحات', () => _managePages(d)),
                _tool(Icons.auto_awesome, analyzing ? 'جارٍ…' : 'تحليل ذكي', analyzing ? null : () => _analyze(d), color: kBrand),
                _tool(Icons.picture_as_pdf_outlined, 'PDF', () => Flows.busy(context, 'تجهيز PDF…', () => Export.sharePdf(d))),
              ]),
            ),
            if (analyzing) const LinearProgressIndicator(color: kBrand),
            Padding(
              padding: const EdgeInsets.fromLTRB(16, 16, 16, 0),
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Row(children: [
                  Text('التصنيف', style: t.titleSmall),
                  const SizedBox(width: 12),
                  Expanded(
                    child: DropdownButton<String>(
                      isExpanded: true,
                      value: d.cat,
                      items: [
                        for (final c in cats)
                          DropdownMenuItem(value: c.key, child: Row(children: [Icon(c.icon, color: c.color, size: 20), const SizedBox(width: 8), Text(c.name)])),
                      ],
                      onChanged: (v) async {
                        d.cat = v ?? d.cat;
                        await Store.I.save(d);
                      },
                    ),
                  ),
                ]),
                const SizedBox(height: 6),
                Wrap(spacing: 6, runSpacing: 4, crossAxisAlignment: WrapCrossAlignment.center, children: [
                  for (final g in d.tags) Chip(label: Text(g), visualDensity: VisualDensity.compact),
                  ActionChip(avatar: const Icon(Icons.edit, size: 16), label: Text(d.tags.isEmpty ? 'أضف وسومًا' : 'تعديل'), onPressed: () => _editTags(d)),
                ]),
                if (d.summary.isNotEmpty) ...[
                  const SizedBox(height: 14),
                  Container(
                    width: double.infinity,
                    padding: const EdgeInsets.all(12),
                    decoration: BoxDecoration(color: kBrand.withValues(alpha: .08), borderRadius: BorderRadius.circular(12)),
                    child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
                      const Icon(Icons.auto_awesome, color: kBrand, size: 18),
                      const SizedBox(width: 8),
                      Expanded(child: Text(d.summary)),
                    ]),
                  ),
                ],
                const SizedBox(height: 16),
                Row(children: [
                  Text('النص المستخرج', style: t.titleMedium),
                  const Spacer(),
                  if (d.text.isNotEmpty)
                    IconButton(
                      tooltip: 'نسخ',
                      icon: const Icon(Icons.copy),
                      onPressed: () {
                        Clipboard.setData(ClipboardData(text: d.text));
                        snack(context, 'نُسخ النص');
                      },
                    ),
                  IconButton(tooltip: 'تعديل', icon: const Icon(Icons.edit_outlined), onPressed: () => _editText(d)),
                ]),
                d.text.isEmpty
                    ? Text('لا يوجد نص بعد. اضغط «تحليل ذكي» لاستخراجه وتصنيف المستند.', style: TextStyle(color: cs.onSurfaceVariant))
                    : SelectableText(d.text, style: const TextStyle(fontSize: 15, height: 1.7)),
                const SizedBox(height: 14),
                Text('أُنشئ ${fmtDate(d.created)} · عُدّل ${fmtDate(d.updated)}', style: t.bodySmall),
              ]),
            ),
          ]),
        );
      },
    );
  }

  Widget _tool(IconData i, String l, VoidCallback? f, {Color? color}) => InkWell(
        onTap: f,
        child: Padding(
          padding: const EdgeInsets.symmetric(vertical: 10, horizontal: 6),
          child: Column(mainAxisSize: MainAxisSize.min, children: [Icon(i, color: color), const SizedBox(height: 2), Text(l, style: const TextStyle(fontSize: 12))]),
        ),
      );
}
