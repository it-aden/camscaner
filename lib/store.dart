import 'dart:io';
import 'dart:typed_data';

import 'package:flutter/foundation.dart';
import 'package:path/path.dart' as p;
import 'package:path_provider/path_provider.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:sqflite/sqflite.dart';

import 'util.dart';

class Doc {
  int id;
  String title, cat, summary, text;
  List<String> tags, pages; // pages: أسماء ملفات نسبية داخل مجلد المستند
  int created, updated;
  bool analyzed;

  Doc({
    required this.id,
    required this.title,
    this.cat = 'other',
    this.summary = '',
    this.text = '',
    List<String>? tags,
    List<String>? pages,
    required this.created,
    required this.updated,
    this.analyzed = false,
  })  : tags = tags ?? [],
        pages = pages ?? [];

  factory Doc.fromRow(Map<String, Object?> r) => Doc(
        id: r['id'] as int,
        title: r['title'] as String,
        cat: r['cat'] as String,
        summary: r['summary'] as String? ?? '',
        text: r['text'] as String? ?? '',
        tags: (r['tags'] as String? ?? '').split('\n').where((e) => e.isNotEmpty).toList(),
        pages: (r['pages'] as String? ?? '').split('\n').where((e) => e.isNotEmpty).toList(),
        created: r['created'] as int,
        updated: r['updated'] as int,
        analyzed: (r['analyzed'] as int? ?? 0) == 1,
      );

  Map<String, Object?> toRow() => {
        'title': title,
        'cat': cat,
        'summary': summary,
        'text': text,
        'tags': tags.join('\n'),
        'pages': pages.join('\n'),
        'created': created,
        'updated': updated,
        'analyzed': analyzed ? 1 : 0,
        'norm': norm([title, summary, text, tags.join(' '), catOf(cat).name].join(' ')),
      };

  String pagePath(int i) => p.join(Store.I.root, 'docs', '$id', pages[i]);
  List<String> get paths => [for (var i = 0; i < pages.length; i++) pagePath(i)];
}

class Store extends ChangeNotifier {
  static final Store I = Store._();
  Store._();

  late Database _db;
  late String root;
  late SharedPreferences prefs;
  List<Doc> docs = [];

  Future<void> init() async {
    root = (await getApplicationDocumentsDirectory()).path;
    prefs = await SharedPreferences.getInstance();
    _db = await openDatabase(p.join(root, 'archive.db'), version: 1, onCreate: (db, v) async {
      await db.execute('''CREATE TABLE docs(
        id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT, cat TEXT, summary TEXT, text TEXT,
        tags TEXT, pages TEXT, created INTEGER, updated INTEGER, analyzed INTEGER, norm TEXT)''');
    });
    await reload();
  }

  Future<void> reload() async {
    final rows = await _db.query('docs', orderBy: 'updated DESC');
    docs = rows.map(Doc.fromRow).toList();
    notifyListeners();
  }

  Doc? byId(int id) {
    for (final d in docs) {
      if (d.id == id) return d;
    }
    return null;
  }

  // ---------- الإعدادات ----------
  String get apiKey => prefs.getString('apiKey') ?? '';
  set apiKey(String v) => prefs.setString('apiKey', v.trim());
  String get model => prefs.getString('model') ?? 'claude-sonnet-5-5';
  set model(String v) => prefs.setString('model', v.trim());
  bool get autoAnalyze => prefs.getBool('auto') ?? true;
  set autoAnalyze(bool v) => prefs.setBool('auto', v);
  bool get hasAI => apiKey.isNotEmpty;

  // ---------- المستندات ----------
  Directory _dir(int id) => Directory(p.join(root, 'docs', '$id'));

  /// ينشئ مستندًا جديدًا من ملفات صور أو بايتات صور.
  Future<Doc> create({List<String> files = const [], List<Uint8List> bytes = const [], String? title}) async {
    final now = DateTime.now().millisecondsSinceEpoch;
    final d = Doc(id: 0, title: title ?? 'مستند ${fmtDate(now)}', created: now, updated: now);
    d.id = await _db.insert('docs', d.toRow());
    await _addPages(d, files, bytes);
    await save(d);
    return d;
  }

  Future<void> addPages(Doc d, {List<String> files = const [], List<Uint8List> bytes = const []}) async {
    await _addPages(d, files, bytes);
    await save(d);
  }

  Future<void> _addPages(Doc d, List<String> files, List<Uint8List> bytes) async {
    final dir = _dir(d.id);
    await dir.create(recursive: true);
    var n = DateTime.now().microsecondsSinceEpoch;
    for (final f in files) {
      final ext = p.extension(f).toLowerCase();
      final name = '${n++}${ext.isEmpty ? '.jpg' : ext}';
      await File(f).copy(p.join(dir.path, name));
      d.pages.add(name);
    }
    for (final b in bytes) {
      final name = '${n++}.jpg';
      await File(p.join(dir.path, name)).writeAsBytes(b, flush: true);
      d.pages.add(name);
    }
  }

  Future<void> save(Doc d) async {
    d.updated = DateTime.now().millisecondsSinceEpoch;
    await _db.update('docs', d.toRow(), where: 'id=?', whereArgs: [d.id]);
    await reload();
  }

  Future<void> removePage(Doc d, int i) async {
    final f = File(d.pagePath(i));
    d.pages.removeAt(i);
    if (await f.exists()) await f.delete();
    await save(d);
  }

  Future<void> delete(Doc d) async {
    await _db.delete('docs', where: 'id=?', whereArgs: [d.id]);
    final dir = _dir(d.id);
    if (await dir.exists()) await dir.delete(recursive: true);
    await reload();
  }

  /// يدمج عدة مستندات في مستند جديد.
  Future<Doc> merge(List<Doc> list) async {
    final files = [for (final d in list) ...d.paths];
    final m = await create(files: files, title: 'مدمج: ${list.map((e) => e.title).join(' + ')}');
    m.text = list.map((e) => e.text).where((t) => t.isNotEmpty).join('\n\n');
    m.tags = {for (final d in list) ...d.tags}.toList();
    m.cat = list.first.cat;
    await save(m);
    return m;
  }

  List<Doc> search(String q, {String? cat}) {
    final words = norm(q.trim()).split(RegExp(r'\s+')).where((w) => w.isNotEmpty).toList();
    return docs.where((d) {
      if (cat != null && d.cat != cat) return false;
      if (words.isEmpty) return true;
      final hay = norm([d.title, d.summary, d.text, d.tags.join(' '), catOf(d.cat).name].join(' '));
      return words.every(hay.contains);
    }).toList();
  }

  Future<int> storageBytes() async {
    final dir = Directory(p.join(root, 'docs'));
    if (!await dir.exists()) return 0;
    var t = 0;
    await for (final e in dir.list(recursive: true)) {
      if (e is File) t += await e.length();
    }
    return t;
  }
}
