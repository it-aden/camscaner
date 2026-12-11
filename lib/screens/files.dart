import 'package:flutter/material.dart';

import '../main.dart';
import '../services.dart';
import '../store.dart';
import '../util.dart';
import 'widgets.dart';

enum SortBy { updated, created, title }

class FilesScreen extends StatefulWidget {
  /// pickMode: لاختيار مستندات للدمج من شاشة الأدوات.
  final bool pickMode;
  const FilesScreen({super.key, this.pickMode = false});
  @override
  State<FilesScreen> createState() => _FilesState();
}

class _FilesState extends State<FilesScreen> {
  String? cat;
  String q = '';
  SortBy sort = SortBy.updated;
  final sel = <int>{};
  bool get selecting => widget.pickMode || sel.isNotEmpty;

  List<Doc> _list() {
    final l = Store.I.search(q, cat: cat);
    switch (sort) {
      case SortBy.created:
        l.sort((a, b) => b.created.compareTo(a.created));
      case SortBy.title:
        l.sort((a, b) => a.title.compareTo(b.title));
      case SortBy.updated:
        break;
    }
    return l;
  }

  Future<void> _merge() async {
    final docs = Store.I.docs.where((d) => sel.contains(d.id)).toList();
    if (docs.length < 2) return snack(context, 'اختر مستندين أو أكثر للدمج');
    final m = await Flows.busy(context, 'جارٍ الدمج…', () => Store.I.merge(docs));
    if (!mounted || m == null) return;
    setState(sel.clear);
    if (widget.pickMode) Navigator.pop(context);
    Flows.openDoc(context, m);
  }

  Future<void> _delete() async {
    if (!await confirm(context, 'حذف ${sel.length} مستند نهائيًا؟', ok: 'حذف')) return;
    for (final d in Store.I.docs.where((d) => sel.contains(d.id)).toList()) {
      await Store.I.delete(d);
    }
    if (mounted) setState(sel.clear);
  }

  Future<void> _share() async {
    final docs = Store.I.docs.where((d) => sel.contains(d.id)).toList();
    for (final d in docs) {
      await Export.sharePdf(d);
    }
  }

  Future<void> _analyzeAll() async {
    if (!Store.I.hasAI) return snack(context, 'أضف مفتاح Claude API من صفحة «أنا» أولًا');
    final todo = Store.I.docs.where((d) => !d.analyzed).toList();
    if (todo.isEmpty) return snack(context, 'كل المستندات مؤرشفة');
    var done = 0;
    await Flows.busy(context, 'أرشفة ${todo.length} مستند…', () async {
      for (final d in todo) {
        try {
          await AI.analyzeAndSave(d);
          done++;
        } catch (_) {}
      }
    });
    if (mounted) snack(context, 'تمت أرشفة $done من ${todo.length}');
  }

  @override
  Widget build(BuildContext context) {
    final cs = Theme.of(context).colorScheme;
    return ListenableBuilder(
      listenable: Store.I,
      builder: (context, _) {
        final all = Store.I.docs;
        final list = _list();
        return Scaffold(
          appBar: AppBar(
            title: Text(selecting ? 'محدد: ${sel.length}' : 'الملفات'),
            leading: selecting && !widget.pickMode ? IconButton(icon: const Icon(Icons.close), onPressed: () => setState(sel.clear)) : null,
            actions: selecting
                ? [
                    IconButton(tooltip: 'دمج', icon: const Icon(Icons.merge_type), onPressed: _merge),
                    if (!widget.pickMode) ...[
                      IconButton(tooltip: 'مشاركة', icon: const Icon(Icons.share_outlined), onPressed: _share),
                      IconButton(tooltip: 'حذف', icon: const Icon(Icons.delete_outline), onPressed: _delete),
                    ],
                  ]
                : [
                    IconButton(tooltip: 'أرشفة الكل بالذكاء', icon: const Icon(Icons.auto_awesome, color: kBrand), onPressed: _analyzeAll),
                    PopupMenuButton<SortBy>(
                      icon: const Icon(Icons.sort),
                      onSelected: (s) => setState(() => sort = s),
                      itemBuilder: (_) => const [
                        PopupMenuItem(value: SortBy.updated, child: Text('آخر تعديل')),
                        PopupMenuItem(value: SortBy.created, child: Text('تاريخ الإنشاء')),
                        PopupMenuItem(value: SortBy.title, child: Text('الاسم')),
                      ],
                    ),
                  ],
          ),
          body: Column(children: [
            Padding(
              padding: const EdgeInsets.fromLTRB(16, 4, 16, 6),
              child: TextField(
                onChanged: (v) => setState(() => q = v),
                decoration: InputDecoration(
                  hintText: 'ابحث في النص والوسوم…',
                  prefixIcon: const Icon(Icons.search),
                  filled: true,
                  border: OutlineInputBorder(borderRadius: BorderRadius.circular(12), borderSide: BorderSide.none),
                  contentPadding: EdgeInsets.zero,
                ),
              ),
            ),
            SizedBox(
              height: 48,
              child: ListView(scrollDirection: Axis.horizontal, padding: const EdgeInsets.symmetric(horizontal: 12), children: [
                _chip('الكل', all.length, null, null),
                for (final c in cats)
                  if (all.any((d) => d.cat == c.key)) _chip(c.name, all.where((d) => d.cat == c.key).length, c.key, c.icon),
              ]),
            ),
            Expanded(
              child: list.isEmpty
                  ? Center(child: Empty(all.isEmpty ? 'الأرشيف فارغ' : 'لا نتائج', all.isEmpty ? 'ابدأ بمسح مستند.' : 'جرّب كلمة أو تصنيفًا آخر.'))
                  : ListView.separated(
                      padding: const EdgeInsets.only(bottom: 120),
                      itemCount: list.length,
                      separatorBuilder: (_, __) => Divider(height: 1, indent: 16, endIndent: 16, color: cs.outlineVariant),
                      itemBuilder: (c, i) {
                        final d = list[i];
                        void toggle() => setState(() => sel.contains(d.id) ? sel.remove(d.id) : sel.add(d.id));
                        return DocTile(d,
                            selected: selecting ? sel.contains(d.id) : null,
                            onTap: selecting ? toggle : () => Flows.openDoc(c, d),
                            onLong: toggle);
                      },
                    ),
            ),
          ]),
        );
      },
    );
  }

  Widget _chip(String label, int n, String? key, IconData? icon) => Padding(
        padding: const EdgeInsets.symmetric(horizontal: 4),
        child: ChoiceChip(
          avatar: icon == null ? null : Icon(icon, size: 18),
          label: Text('$label  $n'),
          selected: cat == key,
          onSelected: (_) => setState(() => cat = key),
        ),
      );
}

class SearchScreen extends StatefulWidget {
  const SearchScreen({super.key});
  @override
  State<SearchScreen> createState() => _SearchState();
}

class _SearchState extends State<SearchScreen> {
  String q = '';
  @override
  Widget build(BuildContext context) {
    final res = q.trim().isEmpty ? <Doc>[] : Store.I.search(q);
    return Scaffold(
      appBar: AppBar(
        title: TextField(
          autofocus: true,
          onChanged: (v) => setState(() => q = v),
          decoration: const InputDecoration(hintText: 'ابحث: اسم، جهة، مبلغ، كلمة من النص…', border: InputBorder.none),
        ),
      ),
      body: q.trim().isEmpty
          ? const Center(child: Text('البحث يشمل النص المستخرج من داخل المستندات'))
          : res.isEmpty
              ? const Center(child: Empty('لا نتائج', 'جرّب كلمة أخرى.'))
              : ListView(children: [for (final d in res) DocTile(d, onTap: () => Flows.openDoc(context, d))]),
    );
  }
}
