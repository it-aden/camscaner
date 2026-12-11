import 'dart:typed_data';

import 'package:flutter/material.dart';
import 'package:flutter_localizations/flutter_localizations.dart';

import 'screens/doc_view.dart';
import 'screens/files.dart';
import 'screens/home.dart';
import 'screens/me.dart';
import 'screens/tools.dart';
import 'services.dart';
import 'store.dart';
import 'util.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await Store.I.init();
  runApp(const App());
}

final navKey = GlobalKey<NavigatorState>();

class App extends StatelessWidget {
  const App({super.key});

  @override
  Widget build(BuildContext context) {
    ThemeData theme(Brightness b) => ThemeData(
          useMaterial3: true,
          brightness: b,
          colorSchemeSeed: kBrand,
          scaffoldBackgroundColor: b == Brightness.light ? const Color(0xFFF6F7F9) : null,
        );
    return MaterialApp(
      navigatorKey: navKey,
      title: 'الماسح الذكي',
      debugShowCheckedModeBanner: false,
      locale: const Locale('ar'),
      supportedLocales: const [Locale('ar'), Locale('en')],
      localizationsDelegates: const [
        GlobalMaterialLocalizations.delegate,
        GlobalWidgetsLocalizations.delegate,
        GlobalCupertinoLocalizations.delegate,
      ],
      theme: theme(Brightness.light),
      darkTheme: theme(Brightness.dark),
      home: const Shell(),
    );
  }
}

class Shell extends StatefulWidget {
  const Shell({super.key});
  @override
  State<Shell> createState() => ShellState();
}

class ShellState extends State<Shell> {
  int tab = 0;
  static ShellState? of(BuildContext c) => c.findAncestorStateOfType<ShellState>();
  void go(int i) => setState(() => tab = i);

  @override
  Widget build(BuildContext context) {
    final pages = const [HomeScreen(), FilesScreen(), ToolsScreen(), MeScreen()];
    return Scaffold(
      body: IndexedStack(index: tab, children: pages),
      floatingActionButton: tab < 2
          ? FloatingActionButton.large(
              backgroundColor: kBrand,
              foregroundColor: Colors.white,
              shape: const CircleBorder(),
              onPressed: () => Flows.scan(context),
              tooltip: 'مسح جديد',
              child: const Icon(Icons.photo_camera_outlined, size: 36),
            )
          : null,
      floatingActionButtonLocation: FloatingActionButtonLocation.endFloat,
      bottomNavigationBar: NavigationBar(
        selectedIndex: tab,
        onDestinationSelected: go,
        destinations: const [
          NavigationDestination(icon: Icon(Icons.home_outlined), selectedIcon: Icon(Icons.home), label: 'الرئيسية'),
          NavigationDestination(icon: Icon(Icons.folder_outlined), selectedIcon: Icon(Icons.folder), label: 'الملفات'),
          NavigationDestination(icon: Icon(Icons.grid_view_outlined), selectedIcon: Icon(Icons.grid_view_rounded), label: 'أدوات'),
          NavigationDestination(icon: Icon(Icons.person_outline), selectedIcon: Icon(Icons.person), label: 'أنا'),
        ],
      ),
    );
  }
}

/// مسارات العمل المشتركة: مسح، استيراد، هوية، ثم فتح المستند وتحليله.
class Flows {
  static Future<void> _finish(BuildContext c, {List<String> files = const [], List<Uint8List> bytes = const [], String? title}) async {
    if (files.isEmpty && bytes.isEmpty) return;
    final d = await Store.I.create(files: files, bytes: bytes, title: title);
    if (!c.mounted) return;
    openDoc(c, d);
    if (Store.I.hasAI && Store.I.autoAnalyze) {
      AI.analyzeAndSave(d).then((_) => _msg('تمت الأرشفة الذكية: ${d.title}')).catchError((e) => _msg('$e'));
    }
  }

  static void _msg(String m) {
    final c = navKey.currentContext;
    if (c != null) snack(c, m);
  }

  static Future<T?> busy<T>(BuildContext c, String label, Future<T> Function() job) async {
    showDialog(
      context: c,
      barrierDismissible: false,
      builder: (_) => PopScope(
        canPop: false,
        child: AlertDialog(content: Row(children: [const CircularProgressIndicator(), const SizedBox(width: 20), Expanded(child: Text(label))])),
      ),
    );
    try {
      return await job();
    } catch (e) {
      if (c.mounted) snack(c, '$e');
      return null;
    } finally {
      if (c.mounted) Navigator.of(c, rootNavigator: true).pop();
    }
  }

  static Future<void> scan(BuildContext c) async => _finish(c, files: await Scan.document());
  static Future<void> gallery(BuildContext c) async => _finish(c, files: await Scan.gallery());
  static Future<void> files(BuildContext c) async {
    final b = await busy(c, 'جارٍ استيراد الملفات…', Scan.files);
    if (c.mounted && b != null) await _finish(c, bytes: b, title: 'مستند مستورد');
  }

  static Future<void> idCard(BuildContext c) async {
    snack(c, 'صوّر وجه البطاقة ثم ظهرها');
    final b = await Scan.idCard();
    if (b != null && c.mounted) await _finish(c, bytes: [b], title: 'بطاقة هوية');
  }

  static void openDoc(BuildContext c, Doc d) =>
      Navigator.of(c).push(MaterialPageRoute(builder: (_) => DocView(docId: d.id)));
}
