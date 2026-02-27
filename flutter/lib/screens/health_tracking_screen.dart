import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import '../services/api_service.dart';

class HealthTrackingScreen extends StatefulWidget {
  const HealthTrackingScreen({super.key});

  @override
  State<HealthTrackingScreen> createState() => _HealthTrackingScreenState();
}

class _HealthTrackingScreenState extends State<HealthTrackingScreen> {
  final _formKey = GlobalKey<FormState>();
  final _stepsController = TextEditingController();
  final _distanceController = TextEditingController();
  final _waterController = TextEditingController();
  final _caloriesController = TextEditingController();
  final _stressController = TextEditingController(text: '5');
  String _selectedMood = 'neutral';
  bool _saving = false;

  @override
  void initState() {
    super.initState();
    _loadTodayData();
  }

  Future<void> _loadTodayData() async {
    final response = await ApiService.get('/health/today');
    if (response['success'] == true && response['data'] != null) {
      final data = response['data'];
      setState(() {
        _stepsController.text = (data['steps'] ?? 0).toString();
        _distanceController.text = (data['distance'] ?? 0).toString();
        _waterController.text = (data['waterIntake'] ?? 0).toString();
        _caloriesController.text = (data['caloriesBurned'] ?? 0).toString();
        _stressController.text = (data['stressLevel'] ?? 5).toString();
        _selectedMood = data['mood'] ?? 'neutral';
      });
    }
  }

  Future<void> _saveData() async {
    if (!_formKey.currentState!.validate()) return;

    setState(() => _saving = true);

    try {
      final data = {
        'steps': int.tryParse(_stepsController.text) ?? 0,
        'distance': double.tryParse(_distanceController.text) ?? 0,
        'waterIntake': int.tryParse(_waterController.text) ?? 0,
        'caloriesBurned': int.tryParse(_caloriesController.text) ?? 0,
        'stressLevel': int.tryParse(_stressController.text) ?? 5,
        'mood': _selectedMood,
      };

      final response = await ApiService.post('/health', data);

      if (mounted) {
        if (response['success'] == true) {
          ScaffoldMessenger.of(context).showSnackBar(
            const SnackBar(content: Text('Data saved successfully!')),
          );
        } else {
          ScaffoldMessenger.of(context).showSnackBar(
            const SnackBar(content: Text('Failed to save data')),
          );
        }
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Error: $e')),
        );
      }
    } finally {
      setState(() => _saving = false);
    }
  }

  @override
  void dispose() {
    _stepsController.dispose();
    _distanceController.dispose();
    _waterController.dispose();
    _caloriesController.dispose();
    _stressController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Health Tracking'),
        backgroundColor: const Color(0xFF0EA5E9),
        foregroundColor: Colors.white,
        actions: [
          IconButton(
            icon: const Icon(Icons.save),
            onPressed: _saving ? null : _saveData,
          ),
        ],
      ),
      body: Form(
        key: _formKey,
        child: ListView(
          padding: const EdgeInsets.all(16.0),
          children: [
            Card(
              child: Padding(
                padding: const EdgeInsets.all(16.0),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    const Text(
                      'Physical Activity',
                      style: TextStyle(
                        fontSize: 18,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                    const SizedBox(height: 16),
                    TextFormField(
                      controller: _stepsController,
                      keyboardType: TextInputType.number,
                      inputFormatters: [FilteringTextInputFormatter.digitsOnly],
                      decoration: const InputDecoration(
                        labelText: 'Steps',
                        prefixIcon: Icon(Icons.directions_walk),
                        border: OutlineInputBorder(),
                      ),
                    ),
                    const SizedBox(height: 16),
                    TextFormField(
                      controller: _distanceController,
                      keyboardType: const TextInputType.numberWithOptions(decimal: true),
                      decoration: const InputDecoration(
                        labelText: 'Distance (km)',
                        prefixIcon: Icon(Icons.straighten),
                        border: OutlineInputBorder(),
                      ),
                    ),
                    const SizedBox(height: 16),
                    TextFormField(
                      controller: _caloriesController,
                      keyboardType: TextInputType.number,
                      inputFormatters: [FilteringTextInputFormatter.digitsOnly],
                      decoration: const InputDecoration(
                        labelText: 'Calories Burned',
                        prefixIcon: Icon(Icons.local_fire_department),
                        border: OutlineInputBorder(),
                      ),
                    ),
                  ],
                ),
              ),
            ),
            const SizedBox(height: 16),
            Card(
              child: Padding(
                padding: const EdgeInsets.all(16.0),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    const Text(
                      'Hydration',
                      style: TextStyle(
                        fontSize: 18,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                    const SizedBox(height: 16),
                    TextFormField(
                      controller: _waterController,
                      keyboardType: TextInputType.number,
                      inputFormatters: [FilteringTextInputFormatter.digitsOnly],
                      decoration: const InputDecoration(
                        labelText: 'Water Intake (ml)',
                        prefixIcon: Icon(Icons.water_drop),
                        border: OutlineInputBorder(),
                      ),
                    ),
                  ],
                ),
              ),
            ),
            const SizedBox(height: 16),
            Card(
              child: Padding(
                padding: const EdgeInsets.all(16.0),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    const Text(
                      'Mental Health',
                      style: TextStyle(
                        fontSize: 18,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                    const SizedBox(height: 16),
                    const Text('Mood'),
                    const SizedBox(height: 8),
                    Wrap(
                      spacing: 8,
                      children: [
                        'very-happy',
                        'happy',
                        'neutral',
                        'sad',
                        'very-sad',
                        'anxious',
                        'stressed',
                      ].map((mood) {
                        final emoji = {
                          'very-happy': '😄',
                          'happy': '😊',
                          'neutral': '😐',
                          'sad': '😢',
                          'very-sad': '😭',
                          'anxious': '😰',
                          'stressed': '😓',
                        }[mood]!;
                        
                        return ChoiceChip(
                          label: Text(emoji),
                          selected: _selectedMood == mood,
                          onSelected: (selected) {
                            if (selected) {
                              setState(() => _selectedMood = mood);
                            }
                          },
                        );
                      }).toList(),
                    ),
                    const SizedBox(height: 16),
                    Text('Stress Level: ${_stressController.text}/10'),
                    Slider(
                      value: double.tryParse(_stressController.text) ?? 5,
                      min: 0,
                      max: 10,
                      divisions: 10,
                      label: _stressController.text,
                      onChanged: (value) {
                        setState(() {
                          _stressController.text = value.round().toString();
                        });
                      },
                    ),
                  ],
                ),
              ),
            ),
            const SizedBox(height: 24),
            SizedBox(
              width: double.infinity,
              child: ElevatedButton(
                onPressed: _saving ? null : _saveData,
                style: ElevatedButton.styleFrom(
                  backgroundColor: const Color(0xFF0EA5E9),
                  padding: const EdgeInsets.symmetric(vertical: 16),
                ),
                child: _saving
                    ? const CircularProgressIndicator(color: Colors.white)
                    : const Text(
                        'Save Data',
                        style: TextStyle(
                          fontSize: 16,
                          fontWeight: FontWeight.bold,
                        ),
                      ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
