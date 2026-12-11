import 'package:flutter/material.dart';

import '../main.dart';
import '../services.dart';
import '../store.dart';
import '../util.dart';
import 'files.dart';
import 'tools.dart';
import 'widgets.dart';

class HomeScreen extends StatelessWidget {
  const HomeScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final cs = Theme.of(context).colorScheme;
    return SafeArea(
      child: ListenableBuilder(
        listenable: Store.I,
        builder: (context, _) {
          final recent = Store.I.docs.take(15).toList();
          return CustomScrollView(slivers: [
            SliverToBoxAdapter(
              child: Padding(
                padding: const EdgeInsets.fromLTRB(16, 14, 16, 8),
                child: Row(children: [
                  Expanded(
                    child: InkWell(
                      borderRadius: BorderRadius.circular(12),
                      onTap: () => Navigator.push(context, MaterialPageRoute(builder: (_) => const SearchScreen())),
                      child: Container(
                        height: 50,
                        padding: const EdgeInsets.symmetric(horizontal: 14),
                        decoration: BoxDecoration(color: cs.surfaceContainerHighest, borderRadius: BorderRadius.circular(12)),
                        child: Row(children: [
                          Icon(Icons.search, color: cs.onSurfaceVariant),
                          const SizedBox(width: 8),
                          Text('بحث في العناوين والنصوص', style: TextStyle(color: cs.onSurfaceVariant)),
                        ]),
                      ),
                    ),
                  ),
                  const SizedBox(width: 10),
                  IconButton.filledTonal(
                    tooltip: 'الأرشيف الذكي',
                    onPressed: () => ShellState.of(context)?.go(1),
                    icon: const Icon(Icons.auto_awesome, color: kBrand),
                  ),
                ]),
              ),
            ),
            SliverPadding(
              padding: const EdgeInsets.symmetric(horizontal: 8),
              sliver: SliverGrid.count(
                crossAxisCount: 4,
                childAspectRatio: .78,
                children: [
                  ToolBtn(Icons.document_scanner_outlined, 'المسح الضوئي', kBrand, () => Flows.scan(context)),
                  ToolBtn(Icons.picture_as_pdf_outlined, 'أدوات PDF', const Color(0xFFFF5A4E), () => ShellState.of(context)?.go(2)),
                  ToolBtn(Icons.image_outlined, 'استيراد صور', const Color(0xFF3D7BF0), () => Flows.gallery(context)),
                  ToolBtn(Icons.drive_folder_upload_outlined, 'استيراد ملفات', const Color(0xFF3D7BF0), () => Flows.files(context)),
                  ToolBtn(Icons.badge_outlined, 'بطاقة ID', kBrand, () => Flows.idCard(context)),
                  ToolBtn(Icons.text_fields, 'استخراج النص', kBrand, () => Tools.extractText(context)),
                  ToolBtn(Icons.auto_awesome_outlined, 'اسأل AI', const Color(0xFF16A37F),
                      () => Navigator.push(context, MaterialPageRoute(builder: (_) => const AskScreen()))),
                  ToolBtn(Icons.apps, 'الكل', const Color(0xFF3D7BF0), () => ShellState.of(context)?.go(2)),
                ],
              ),
            ),
            SliverToBoxAdapter(
              child: Container(
                margin: const EdgeInsets.only(top: 12),
                padding: const EdgeInsets.fromLTRB(16, 18, 8, 4),
                decoration: BoxDecoration(color: cs.surface, borderRadius: const BorderRadius.vertical(top: Radius.circular(22))),
                child: Row(children: [
                  Text('الأخيرة', style: Theme.of(context).textTheme.titleLarge),
                  const Spacer(),
                  TextButton(onPressed: () => ShellState.of(context)?.go(1), child: const Text('عرض الكل ›')),
                ]),
              ),
            ),
            if (recent.isEmpty)
              SliverToBoxAdapter(
                child: Container(
                  color: cs.surface,
                  child: const Empty('لا توجد مستندات بعد', 'اضغط زر الكاميرا لمسح أول مستند، أو استورد صورًا أو ملف PDF.'),
                ),
              )
            else
              SliverList.builder(
                itemCount: recent.length,
                itemBuilder: (c, i) {
                  final d = recent[i];
                  return Container(
                    color: cs.surface,
                    child: Column(children: [
                      DocTile(d, onTap: () => Flows.openDoc(c, d)),
                      if (i == 0)
                        Padding(
                          padding: const EdgeInsets.fromLTRB(16, 0, 16, 10),
                          child: Row(children: [
                            _act(c, 'مشاركة', () => Export.sharePdf(d)),
                            const SizedBox(width: 8),
                            _act(c, 'إلى Word', () => Flows.busy(c, 'جارٍ التحويل…', () => Export.shareWord(d))),
                            const SizedBox(width: 8),
                            _act(c, 'عرض', () => Flows.openDoc(c, d)),
                          ]),
                        ),
                      Divider(height: 1, indent: 16, endIndent: 16, color: cs.outlineVariant),
                    ]),
                  );
                },
              ),
            SliverFillRemaining(hasScrollBody: false, child: Container(color: cs.surface, height: 90)),
          ]);
        },
      ),
    );
  }

  Widget _act(BuildContext c, String l, VoidCallback f) => Expanded(
        child: FilledButton.tonal(onPressed: f, style: FilledButton.styleFrom(minimumSize: const Size(0, 46)), child: Text(l)),
      );
}
