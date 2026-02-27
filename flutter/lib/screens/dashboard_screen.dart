import 'package:flutter/material.dart';
import '../services/api_service.dart';

class DashboardScreen extends StatefulWidget {
  const DashboardScreen({super.key});

  @override
  State<DashboardScreen> createState() => _DashboardScreenState();
}

class _DashboardScreenState extends State<DashboardScreen> {
  Map<String, dynamic>? _todayData;
  List<dynamic> _alerts = [];
  bool _loading = true;

  @override
  void initState() {
    super.initState();
    _fetchDashboardData();
  }

  Future<void> _fetchDashboardData() async {
    setState(() => _loading = true);
    
    try {
      final [todayRes, alertsRes] = await Future.wait([
        ApiService.get('/health/today'),
        ApiService.get('/alerts'),
      ]);

      if (todayRes['success'] == true) {
        setState(() => _todayData = todayRes['data']);
      }
      
      if (alertsRes['success'] == true) {
        setState(() => _alerts = alertsRes['data'] ?? []);
      }
    } catch (e) {
      debugPrint('Error fetching dashboard: $e');
    } finally {
      setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    if (_loading) {
      return const Scaffold(
        body: Center(child: CircularProgressIndicator()),
      );
    }

    final stats = [
      {
        'label': 'Steps',
        'value': _todayData?['steps']?.toString() ?? '0',
        'icon': Icons.directions_walk,
        'color': Colors.blue,
      },
      {
        'label': 'Distance',
        'value': '${(_todayData?['distance'] ?? 0).toStringAsFixed(1)} km',
        'icon': Icons.straighten,
        'color': Colors.green,
      },
      {
        'label': 'Calories',
        'value': _todayData?['caloriesBurned']?.toString() ?? '0',
        'icon': Icons.local_fire_department,
        'color': Colors.orange,
      },
      {
        'label': 'Water',
        'value': '${((_todayData?['waterIntake'] ?? 0) / 1000).toStringAsFixed(1)}L',
        'icon': Icons.water_drop,
        'color': Colors.cyan,
      },
      {
        'label': 'Sleep',
        'value': '${(_todayData?['sleep']?['duration'] ?? 0).toStringAsFixed(1)}h',
        'icon': Icons.bedtime,
        'color': Colors.purple,
      },
      {
        'label': 'Heart Rate',
        'value': '${_todayData?['heartRate']?['average'] ?? 0} bpm',
        'icon': Icons.favorite,
        'color': Colors.red,
      },
    ];

    return Scaffold(
      appBar: AppBar(
        title: const Text('Dashboard'),
        backgroundColor: const Color(0xFF0EA5E9),
        foregroundColor: Colors.white,
      ),
      body: RefreshIndicator(
        onRefresh: _fetchDashboardData,
        child: SingleChildScrollView(
          physics: const AlwaysScrollableScrollPhysics(),
          padding: const EdgeInsets.all(16.0),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              if (_alerts.isNotEmpty) ...[
                ..._alerts.take(3).map((alert) => Card(
                  color: alert['type'] == 'warning'
                      ? Colors.yellow.shade50
                      : Colors.blue.shade50,
                  child: ListTile(
                    leading: Icon(
                      alert['type'] == 'warning'
                          ? Icons.warning
                          : Icons.info,
                      color: alert['type'] == 'warning'
                          ? Colors.orange
                          : Colors.blue,
                    ),
                    title: Text(alert['message'] ?? ''),
                    subtitle: Text(alert['description'] ?? ''),
                  ),
                )),
                const SizedBox(height: 16),
              ],
              const Text(
                'Today\'s Stats',
                style: TextStyle(
                  fontSize: 20,
                  fontWeight: FontWeight.bold,
                ),
              ),
              const SizedBox(height: 16),
              GridView.builder(
                shrinkWrap: true,
                physics: const NeverScrollableScrollPhysics(),
                gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                  crossAxisCount: 2,
                  crossAxisSpacing: 16,
                  mainAxisSpacing: 16,
                  childAspectRatio: 1.2,
                ),
                itemCount: stats.length,
                itemBuilder: (context, index) {
                  final stat = stats[index];
                  return Card(
                    elevation: 2,
                    child: Padding(
                      padding: const EdgeInsets.all(16.0),
                      child: Column(
                        mainAxisAlignment: MainAxisAlignment.center,
                        children: [
                          Icon(
                            stat['icon'] as IconData,
                            size: 32,
                            color: stat['color'] as Color,
                          ),
                          const SizedBox(height: 8),
                          Text(
                            stat['value'] as String,
                            style: const TextStyle(
                              fontSize: 20,
                              fontWeight: FontWeight.bold,
                            ),
                          ),
                          const SizedBox(height: 4),
                          Text(
                            stat['label'] as String,
                            style: TextStyle(
                              fontSize: 12,
                              color: Colors.grey.shade600,
                            ),
                          ),
                        ],
                      ),
                    ),
                  );
                },
              ),
            ],
          ),
        ),
      ),
    );
  }
}
