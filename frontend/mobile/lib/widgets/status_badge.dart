import 'package:flutter/material.dart';

import '../core/app_colors.dart';

class StatusBadge extends StatelessWidget {
  final String label;
  const StatusBadge({super.key, required this.label});

  @override
  Widget build(BuildContext context) {
    Color bg;
    Color fg;
    switch (label) {
      case 'Sudah Check-In':
        bg = AppColors.blueBg;
        fg = AppColors.blueFg;
        break;
      case 'Menunggu':
      case 'Dipesan':
        bg = AppColors.amberBg;
        fg = AppColors.amberFg;
        break;
      case 'Tersedia':
      case 'Dikonfirmasi':
        bg = AppColors.greenBg;
        fg = AppColors.greenFg;
        break;
      case 'Terisi':
      case 'Dibatalkan':
      case 'Ditolak':
        bg = AppColors.redBg;
        fg = AppColors.redFg;
        break;
      default:
        bg = AppColors.greyBg;
        fg = AppColors.greyFg;
    }

    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
      decoration: BoxDecoration(
        color: bg,
        borderRadius: BorderRadius.circular(999),
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          Container(
            width: 6,
            height: 6,
            decoration: BoxDecoration(color: fg, shape: BoxShape.circle),
          ),
          const SizedBox(width: 6),
          Text(
            label,
            style: TextStyle(
              fontSize: 11,
              fontWeight: FontWeight.w600,
              color: fg,
            ),
          ),
        ],
      ),
    );
  }
}
