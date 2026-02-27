import 'dart:convert';
import 'package:http/http.dart' as http;
import 'package:shared_preferences/shared_preferences.dart';

class ApiService {
  // IMPORTANT: Update this with your backend URL
  // For Android Emulator: http://10.0.2.2:5000/api
  // For iOS Simulator: http://localhost:5000/api
  // For Physical Device: http://YOUR_COMPUTER_IP:5000/api
  static const String baseUrl = 'http://10.0.2.2:5000/api';

  static Future<Map<String, String>> _getHeaders() async {
    final prefs = await SharedPreferences.getInstance();
    final token = prefs.getString('token');
    
    return {
      'Content-Type': 'application/json',
      if (token != null) 'Authorization': 'Bearer $token',
    };
  }

  // Auth
  static Future<Map<String, dynamic>> login(String email, String password) async {
    final response = await http.post(
      Uri.parse('$baseUrl/auth/login'),
      headers: {'Content-Type': 'application/json'},
      body: jsonEncode({'email': email, 'password': password}),
    );
    return jsonDecode(response.body);
  }

  static Future<Map<String, dynamic>> register(Map<String, dynamic> data) async {
    final response = await http.post(
      Uri.parse('$baseUrl/auth/register'),
      headers: {'Content-Type': 'application/json'},
      body: jsonEncode(data),
    );
    return jsonDecode(response.body);
  }

  // Health Data
  static Future<Map<String, dynamic>> getTodayHealth() async {
    final response = await http.get(
      Uri.parse('$baseUrl/health/today'),
      headers: await _getHeaders(),
    );
    return jsonDecode(response.body);
  }

  static Future<Map<String, dynamic>> saveHealthData(Map<String, dynamic> data) async {
    final response = await http.post(
      Uri.parse('$baseUrl/health'),
      headers: await _getHeaders(),
      body: jsonEncode(data),
    );
    return jsonDecode(response.body);
  }

  // Goals
  static Future<List<dynamic>> getGoals() async {
    final response = await http.get(
      Uri.parse('$baseUrl/goals/progress'),
      headers: await _getHeaders(),
    );
    return jsonDecode(response.body);
  }

  static Future<Map<String, dynamic>> createGoal(Map<String, dynamic> data) async {
    final response = await http.post(
      Uri.parse('$baseUrl/goals'),
      headers: await _getHeaders(),
      body: jsonEncode(data),
    );
    return jsonDecode(response.body);
  }

  // Analytics
  static Future<Map<String, dynamic>> getAnalyticsSummary(String period) async {
    final response = await http.get(
      Uri.parse('$baseUrl/analytics/summary?period=$period'),
      headers: await _getHeaders(),
    );
    return jsonDecode(response.body);
  }

  static Future<List<dynamic>> getTrends(String metric, int days) async {
    final response = await http.get(
      Uri.parse('$baseUrl/analytics/trends?metric=$metric&days=$days'),
      headers: await _getHeaders(),
    );
    return jsonDecode(response.body);
  }

  // Alerts
  static Future<List<dynamic>> getAlerts() async {
    final response = await http.get(
      Uri.parse('$baseUrl/alerts'),
      headers: await _getHeaders(),
    );
    return jsonDecode(response.body);
  }

  // Medical
  static Future<List<dynamic>> getMedicalRecords() async {
    final response = await http.get(
      Uri.parse('$baseUrl/medical'),
      headers: await _getHeaders(),
    );
    return jsonDecode(response.body);
  }

  // Gamification
  static Future<List<dynamic>> getBadges() async {
    final response = await http.get(
      Uri.parse('$baseUrl/gamification/badges'),
      headers: await _getHeaders(),
    );
    return jsonDecode(response.body);
  }
}
