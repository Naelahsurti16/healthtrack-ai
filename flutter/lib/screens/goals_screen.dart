import 'package:flutter/material.dart';
import '../services/api_service.dart';

class GoalsScreen extends StatefulWidget {
  const GoalsScreen({super.key});

  @override
  State<GoalsScreen> createState() => _GoalsScreenState();
}

class _GoalsScreenState extends State<GoalsScreen> {
  List<dynamic> _goals = [];
  bool _loading = true;

  @override
  void initState() {
    super.initState();
    _fetchGoals();
  }

  Future<void> _fetchGoals() async {
    setState(() => _loading = true);
    
    try {
      final response = await ApiService.get('/goals/progress');
      if (response['success'] == true) {
        setState(() => _goals = response['data'] ?? []);
      }
    } catch (e) {
      debugPrint('Error fetching goals: $e');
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

    final activeGoals = _goals.where((g) => g['status'] == 'active').toList();

    return Scaffold(
      appBar: AppBar(
        title: const Text('Goals'),
        backgroundColor: const Color(0xFF0EA5E9),
        foregroundColor: Colors.white,
        actions: [
          IconButton(
            icon: const Icon(Icons.add),
            onPressed: () {
              // TODO: Show add goal dialog
              ScaffoldMessenger.of(context).showSnackBar(
                const SnackBar(content: Text('Add goal feature coming soon!')),
              );
            },
          ),
        ],
      ),
      body: activeGoals.isEmpty
          ? const Center(
              child: Text('No active goals. Create one to get started!'),
            )
          : ListView.builder(
              padding: const EdgeInsets.all(16.0),
              itemCount: activeGoals.length,
              itemBuilder: (context, index) {
                final goal = activeGoals[index];
                final progress = goal['progressPercent'] ?? 0.0;
                
                return Card(
                  margin: const EdgeInsets.only(bottom: 16),
                  child: Padding(
                    padding: const EdgeInsets.all(16.0),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          goal['type']?.toString().toUpperCase() ?? '',
                          style: const TextStyle(
                            fontSize: 18,
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                        const SizedBox(height: 8),
                        Text(
                          '${goal['current']} / ${goal['target']} ${goal['unit']}',
                          style: TextStyle(
                            fontSize: 16,
                            color: Colors.grey.shade600,
                          ),
                        ),
                        const SizedBox(height: 8),
                        LinearProgressIndicator(
                          value: progress / 100,
                          backgroundColor: Colors.grey.shade300,
                          valueColor: const AlwaysStoppedAnimation<Color>(
                            Color(0xFF0EA5E9),
                          ),
                        ),
                        const SizedBox(height: 8),
                        Text(
                          '${progress.toStringAsFixed(0)}% Complete',
                          style: const TextStyle(
                            fontSize: 14,
                            fontWeight: FontWeight.w500,
                          ),
                        ),
                      ],
                    ),
                  ),
                );
              },
            ),
    );
  }
}
