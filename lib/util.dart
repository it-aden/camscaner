import 'dart:io';
import 'dart:isolate';
import 'dart:typed_data';

import 'package:flutter/material.dart';
import 'package:image/image.dart' as img;

const kBrand = Color(0xFF19BC9C);

class Cat {
  final String key, name;
  final IconData icon;
  final Color color;
  const Cat(this.key, this.name, this.icon, this.color);
}

const cats = <Cat>[
  Cat('invoice', 'فواتير', Icons.receipt_long, Color(0xFFFF6B4A)),
  Cat('receipt', 'إيصالات', Icons.payments_outlined, Color(0xFFF5B83D)),
  Cat('id', 'هويات وجوازات', Icons.badge_outlined, Color(0xFF5B8DEF)),
  Cat('contract', 'عقود ووثائق رسمية', Icons.gavel, Color(0xFF9B6BD6)),
  Cat('medical', 'طبية', Icons.medical_services_outlined, Color(0xFFE0557A)),
  Cat('study', 'دراسة وشهادات', Icons.school_outlined, Color(0xFF2BB5A0)),
  Cat('letter', 'رسائل ومراسلات', Icons.mail_outline, Color(0xFF60A5C8)),
  Cat('other', 'أخرى', Icons.folder_outlined, Color(0xFF8A9B99)),
];

Cat catOf(String k) => cats.firstWhere((c) => c.key == k, orElse: () => cats.last);

/// توحيد النص العربي للبحث: إزالة التشكيل وتوحيد الهمزات والتاء المربوطة والياء.
String norm(String s) => s
    .toLowerCase()
    .replaceAll(RegExp('[ً-ْـ]'), '')
    .replaceAll(RegExp('[أإآ]'), 'ا')
    .replaceAll('ى', 'ي')
    .replaceAll('ة', 'ه');

String two(int n) => n.toString().padLeft(2, '0');
String fmtDate(int ms) {
  final d = DateTime.fromMillisecondsSinceEpoch(ms);
  return '${d.year}/${two(d.month)}/${two(d.day)} ${two(d.hour)}:${two(d.minute)}';
}

String fmtSize(int b) {
  if (b < 1024) return '$b B';
  if (b < 1024 * 1024) return '${(b / 1024).toStringAsFixed(0)} KB';
  return '${(b / 1024 / 1024).toStringAsFixed(1)} MB';
}

String safeName(String s) {
  final t = s.replaceAll(RegExp(r'[\\/:*?"<>|#&]'), '').trim();
  return t.isEmpty ? 'document' : t;
}

void snack(BuildContext c, String m) =>
    ScaffoldMessenger.of(c).showSnackBar(SnackBar(content: Text(m)));

Future<bool> confirm(BuildContext c, String m, {String ok = 'نعم'}) async =>
    await showDialog<bool>(
      context: c,
      builder: (c) => AlertDialog(
        content: Text(m),
        actions: [
          TextButton(onPressed: () => Navigator.pop(c, false), child: const Text('إلغاء')),
          FilledButton(onPressed: () => Navigator.pop(c, true), child: Text(ok)),
        ],
      ),
    ) ??
    false;

Future<String?> promptText(BuildContext c, String title, {String initial = '', int lines = 1}) {
  final ctl = TextEditingController(text: initial);
  return showDialog<String>(
    context: c,
    builder: (c) => AlertDialog(
      title: Text(title),
      content: TextField(controller: ctl, autofocus: true, maxLines: lines, minLines: 1),
      actions: [
        TextButton(onPressed: () => Navigator.pop(c), child: const Text('إلغاء')),
        FilledButton(onPressed: () => Navigator.pop(c, ctl.text), child: const Text('حفظ')),
      ],
    ),
  );
}

/// أدوات الصور تعمل في Isolate منفصل حتى لا تتجمد الواجهة.
class Img {
  /// تصغير صورة وإعادتها JPEG.
  static Future<Uint8List> shrink(String path, {int maxSide = 1600, int q = 82}) async {
    final bytes = await File(path).readAsBytes();
    return Isolate.run(() {
      final im = img.decodeImage(bytes);
      if (im == null) return bytes;
      final big = im.width > im.height ? im.width : im.height;
      final out = big > maxSide
          ? (im.width >= im.height ? img.copyResize(im, width: maxSide) : img.copyResize(im, height: maxSide))
          : im;
      return img.encodeJpg(out, quality: q);
    });
  }

  /// تدوير ملف صورة 90 درجة مع الحفظ في المكان نفسه.
  static Future<void> rotate(String path, int angle) async {
    final bytes = await File(path).readAsBytes();
    final out = await Isolate.run(() {
      final im = img.decodeImage(bytes);
      if (im == null) return null;
      return img.encodeJpg(img.copyRotate(im, angle: angle), quality: 90);
    });
    if (out != null) await File(path).writeAsBytes(out, flush: true);
  }

  /// يجمع وجهي البطاقة في صفحة A4 واحدة.
  static Future<Uint8List> idCard(String front, String? back) async {
    final f = await File(front).readAsBytes();
    final b = back == null ? null : await File(back).readAsBytes();
    return Isolate.run(() {
      const w = 1654, h = 2339; // A4 @200dpi
      final page = img.Image(width: w, height: h);
      img.fill(page, color: img.ColorRgb8(255, 255, 255));
      final list = [f, if (b != null) b];
      for (var i = 0; i < list.length; i++) {
        final im = img.decodeImage(list[i]);
        if (im == null) continue;
        var s = img.copyResize(im, width: 1100);
        if (s.height > 900) s = img.copyResize(im, height: 900);
        final x = (w - s.width) ~/ 2, y = 220 + i * 1050;
        img.compositeImage(page, s, dstX: x, dstY: y);
      }
      return img.encodeJpg(page, quality: 88);
    });
  }
}
