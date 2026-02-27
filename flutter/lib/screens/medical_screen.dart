import 'package:flutter/material.dart';
import '../services/api_service.dart';

class MedicalScreen extends StatefulWidget {
  const MedicalScreen({super.key});

  @override
  State<MedicalScreen> createState() => _MedicalScreenState();
}

class _MedicalScreenState extends State<MedicalScreen> {
  List<dynamic> _records = [];
  bool _loading = true;

  @override
  void initState() {
    super.initState();
    _fetchRecords();
  }

  Future<void> _fetchRecords() async {
    setState(() => _loading = true);
    
    try {
      final response = await ApiService.get('/medical');
      if (response['success'] == true) {
        setState(() => _records = response['data'] ?? []);
      }
    } catch (e) {
      debugPrint('Error fetching records: $e');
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

    return Scaffold(
      appBar: AppBar(
        title: const Text('Medical Records'),
        backgroundColor: const Color(0xFF0EA5E9),
        foregroundColor: Colors.white,
        actions: [
          IconButton(
            icon: const Icon(Icons.add),
            onPressed: () {
              ScaffoldMessenger.of(context).showSnackBar(
                const SnackBar(content: Text('Add medical record feature coming soon!')),
              );
            },
          ),
        ],
      ),
      body: _records.isEmpty
          ? const Center(
              child: Text('No medical records yet.'),
            )
          : ListView.builder(
              padding: const EdgeInsets.all(16.0),
              itemCount: _records.length,
              itemBuilder: (context, index) {
                final record = _records[index];
                return Card(
                  margin: const EdgeInsets.only(bottom: 16),
                  child: ListTile(
                    title: Text(record['title'] ?? ''),
                    subtitle: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(record['type']?.toString().toUpperCase() ?? ''),
                        Text(
                          'Date: ${record['date'] != null ? DateTime.parse(record['date']).toString().split(' ')[0] : 'N/A'}',
                        ),
                      ],
                    ),
                    leading: const Icon(Icons.medical_services),
                  ),
                );
              },
            ),
    );
  }
}
