class TableItem {
  final String code;
  final String area;
  final int capacity;
  final String status;

  const TableItem({
    required this.code,
    required this.area,
    required this.capacity,
    required this.status,
  });

  factory TableItem.fromJson(Map<String, dynamic> json) {
    return TableItem(
      code: json['code'] as String,
      area: json['area'] as String,
      capacity: json['capacity'] as int,
      status: json['status'] as String,
    );
  }

  Map<String, dynamic> toJson() => {
        'code': code,
        'area': area,
        'capacity': capacity,
        'status': status,
      };
}
