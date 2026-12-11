import 'dart:io';

import 'package:flutter/material.dart';

import '../store.dart';
import '../util.dart';

class Thumb extends StatelessWidget {
  final Doc d;
  final double w, h;
  const Thumb(this.d, {super.key, this.w = 64, this.h = 84});

  @override
  Widget build(BuildContext context) {
    final cs = Theme.of(context).colorScheme;
    return Container(
      width: w,
      height: h,
      decoration: BoxDecoration(
        color: cs.surfaceContainerHighest,
        borderRadius: BorderRadius.circular(6),
        border: Border.all(color: cs.outlineVariant),
      ),
      clipBehavior: Clip.antiAlias,
      child: d.pages.isEmpty
          ? const Icon(Icons.description_outlined)
          : Image.file(File(d.pagePath(0)), fit: BoxFit.cover, cacheWidth: (w * 3).round(),
              errorBuilder: (_, __, ___) => const Icon(Icons.broken_image_outlined)),
    );
  }
}

class DocTile extends StatelessWidget {
  final Doc d;
  final VoidCallback onTap;
  final VoidCallback? onLong;
  final bool? selected; // null = ليس في وضع التحديد
  const DocTile(this.d, {super.key, required this.onTap, this.onLong, this.selected});

  @override
  Widget build(BuildContext context) {
    final t = Theme.of(context).textTheme;
    final c = catOf(d.cat);
    return InkWell(
      onTap: onTap,
      onLongPress: onLong,
      child: Padding(
        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 10),
        child: Row(children: [
          Thumb(d),
          const SizedBox(width: 14),
          Expanded(
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Text(d.title, maxLines: 1, overflow: TextOverflow.ellipsis, style: t.titleMedium),
              const SizedBox(height: 4),
              Row(children: [
                Icon(c.icon, size: 15, color: c.color),
                const SizedBox(width: 4),
                Flexible(child: Text(c.name, style: t.bodySmall, overflow: TextOverflow.ellipsis)),
                Text('  |  ${fmtDate(d.updated)}  |  ', style: t.bodySmall),
                const Icon(Icons.copy_outlined, size: 14),
                Text(' ${d.pages.length}', style: t.bodySmall),
              ]),
              if (d.tags.isNotEmpty)
                Padding(
                  padding: const EdgeInsets.only(top: 4),
                  child: Text(d.tags.take(4).map((e) => '#$e').join('  '),
                      maxLines: 1, overflow: TextOverflow.ellipsis, style: t.bodySmall?.copyWith(color: kBrand)),
                ),
            ]),
          ),
          if (selected != null) Checkbox(value: selected, onChanged: (_) => onTap()),
          if (selected == null && d.analyzed) const Icon(Icons.auto_awesome, size: 18, color: kBrand),
        ]),
      ),
    );
  }
}

class ToolBtn extends StatelessWidget {
  final IconData icon;
  final String label;
  final Color color;
  final VoidCallback onTap;
  const ToolBtn(this.icon, this.label, this.color, this.onTap, {super.key});

  @override
  Widget build(BuildContext context) {
    final cs = Theme.of(context).colorScheme;
    return InkWell(
      borderRadius: BorderRadius.circular(16),
      onTap: onTap,
      child: Padding(
        padding: const EdgeInsets.symmetric(vertical: 6),
        child: Column(mainAxisSize: MainAxisSize.min, children: [
          Container(
            width: 62,
            height: 62,
            decoration: BoxDecoration(color: cs.surface, shape: BoxShape.circle, border: Border.all(color: cs.outlineVariant)),
            child: Icon(icon, color: color, size: 30),
          ),
          const SizedBox(height: 8),
          Text(label, textAlign: TextAlign.center, maxLines: 2, style: Theme.of(context).textTheme.bodyMedium),
        ]),
      ),
    );
  }
}

class Empty extends StatelessWidget {
  final String title, sub;
  const Empty(this.title, this.sub, {super.key});
  @override
  Widget build(BuildContext context) => Padding(
        padding: const EdgeInsets.all(40),
        child: Column(mainAxisSize: MainAxisSize.min, children: [
          Icon(Icons.document_scanner_outlined, size: 72, color: kBrand.withValues(alpha: .6)),
          const SizedBox(height: 14),
          Text(title, style: Theme.of(context).textTheme.titleLarge),
          const SizedBox(height: 6),
          Text(sub, textAlign: TextAlign.center),
        ]),
      );
}
