class ReservationItem {
  final String? id;
  final String guest;
  final String dateTime;
  final String timeOnly;
  final int guestCount;
  final String tableCode;
  final String status;

  const ReservationItem({
    this.id,
    required this.guest,
    required this.dateTime,
    required this.timeOnly,
    required this.guestCount,
    required this.tableCode,
    required this.status,
  });

  factory ReservationItem.fromJson(Map<String, dynamic> json) {
    return ReservationItem(
      id: json['id'] as String?,
      guest: json['guest'] as String,
      dateTime: json['dateTime'] as String,
      timeOnly: json['timeOnly'] as String,
      guestCount: json['guestCount'] as int,
      tableCode: json['tableCode'] as String,
      status: json['status'] as String,
    );
  }

  Map<String, dynamic> toJson() => {
        'id': id,
        'guest': guest,
        'dateTime': dateTime,
        'timeOnly': timeOnly,
        'guestCount': guestCount,
        'tableCode': tableCode,
        'status': status,
      };
}
