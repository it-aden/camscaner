import 'package:flutter/material.dart';

import '../store.dart';
import '../util.dart';

class MeScreen extends StatefulWidget {
  const MeScreen({super.key});
  @override
  State<MeScreen> createState() => _MeState();
}

class _MeState extends State<MeScreen> {
  int bytes = 0;
  bool showKey = false;
  late final keyCtl = TextEditingController(text: Store.I.apiKey);
  late final modelCtl = TextEditingController(text: Store.I.model);

  @override
  void initState() {
    super.initState();
    Store.I.addListener(_refresh);
    _refresh();
  }

  void _refresh() {
    Store.I.storageBytes().then((b) {
      if (mounted) setState(() => bytes = b);
    });
  }

  @override
  void dispose() {
    Store.I.removeListener(_refresh);
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final s = Store.I;
    final t = Theme.of(context).textTheme;
    final pages = s.docs.fold<int>(0, (a, d) => a + d.pages.length);
    final smart = s.docs.where((d) => d.analyzed).length;
    Widget stat(String v, String l) => Expanded(
          child: Column(children: [Text(v, style: t.headlineSmall?.copyWith(color: kBrand, fontWeight: FontWeight.w700)), Text(l, style: t.bodySmall)]),
        );
    return Scaffold(
      appBar: AppBar(title: const Text('أنا')),
      body: ListView(padding: const EdgeInsets.all(16), children: [
        Card(
          child: Padding(
            padding: const EdgeInsets.symmetric(vertical: 18),
            child: Row(children: [
              stat('${s.docs.length}', 'مستند'),
              stat('$pages', 'صفحة'),
              stat('$smart', 'مؤرشف ذكيًا'),
              stat(fmtSize(bytes), 'المساحة'),
            ]),
          ),
        ),
        const SizedBox(height: 22),
        Text('الأرشيف الذكي (Claude)', style: t.titleMedium),
        const SizedBox(height: 6),
        const Text('يقرأ Claude صور المستند بالعربية وغيرها، فيستخرج النص ويقترح العنوان والتصنيف والوسوم والملخص. '
            'يحتاج مفتاح API من console.anthropic.com، والاستخدام يُحاسب على حسابك هناك. تُرسل صور المستند إلى Anthropic عند التحليل فقط.'),
        const SizedBox(height: 12),
        TextField(
          controller: keyCtl,
          obscureText: !showKey,
          decoration: InputDecoration(
            labelText: 'مفتاح Claude API',
            hintText: 'sk-ant-…',
            border: const OutlineInputBorder(),
            suffixIcon: IconButton(icon: Icon(showKey ? Icons.visibility_off : Icons.visibility), onPressed: () => setState(() => showKey = !showKey)),
          ),
        ),
        const SizedBox(height: 12),
        TextField(controller: modelCtl, decoration: const InputDecoration(labelText: 'النموذج', border: OutlineInputBorder())),
        const SizedBox(height: 12),
        FilledButton(
          style: FilledButton.styleFrom(minimumSize: const Size.fromHeight(50), backgroundColor: kBrand),
          onPressed: () {
            s.apiKey = keyCtl.text;
            s.model = modelCtl.text.isEmpty ? 'claude-sonnet-5-5' : modelCtl.text;
            FocusScope.of(context).unfocus();
            snack(context, 'تم الحفظ');
            setState(() {});
          },
          child: const Text('حفظ الإعدادات'),
        ),
        SwitchListTile(
          contentPadding: EdgeInsets.zero,
          title: const Text('أرشفة تلقائية بعد كل مسح'),
          value: s.autoAnalyze,
          onChanged: (v) => setState(() => s.autoAnalyze = v),
        ),
        const Divider(height: 32),
        Text('عن التطبيق', style: t.titleMedium),
        const SizedBox(height: 6),
        const Text('الماسح الذكي 1.0\n'
            '• المسح بماسح Google ML Kit: كشف الحواف وتصحيح المنظور والفلاتر.\n'
            '• كل المستندات محفوظة على هاتفك فقط.\n'
            '• استخراج النص دون إنترنت يدعم الحروف اللاتينية؛ العربية عبر Claude.'),
      ]),
    );
  }
}
