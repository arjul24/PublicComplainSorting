import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:http/http.dart' as http;

class AuthService {
  // Android emulator → 10.0.2.2
  static const String baseUrl = "http://192.168.1.2:3000/api";

  // ===========================
  // LOGIN
  // ===========================
  static Future<void> login(
      String email, String password, BuildContext context) async {
    final response = await http.post(
      Uri.parse("$baseUrl/login"),
      headers: {"Content-Type": "application/json"},
      body: jsonEncode({
        "email": email,
        "password": password,
      }),
    );

    final data = jsonDecode(response.body);

    if (data["success"] == true) {
      Navigator.pushReplacementNamed(context, '/home');
    } else {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text(data["message"] ?? "Login failed")),
      );
    }
  }

  // ===========================
  // SIGNUP
  // ===========================
  static Future<void> signup(
      String name, String email, String password, BuildContext context) async {
    final response = await http.post(
      Uri.parse("$baseUrl/signup"),
      headers: {"Content-Type": "application/json"},
      body: jsonEncode({
        "name": name,
        "email": email,
        "password": password,
      }),
    );

    final data = jsonDecode(response.body);

    if (data["success"] == true) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text("Signup successful. Please login.")),
      );
      Navigator.pop(context); // back to login
    } else {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text(data["message"] ?? "Signup failed")),
      );
    }
  }

  // ===========================
  // FORGOT PASSWORD
  // ===========================

  static Future<void> forgotPassword(String email, BuildContext context) async {
    final response = await http.post(
      Uri.parse("$baseUrl/forgot-password"),
      headers: {"Content-Type": "application/json"},
      body: jsonEncode({"email": email}),
    );

    final data = jsonDecode(response.body);

    if (data["success"] == true) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text("Reset token generated. Check backend console."),
        ),
      );
    } else {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text(data["message"] ?? "Request failed")),
      );
    }
  }
  // ...existing code...

  // ===========================
  // SEND RESET TOKEN
  // ===========================
  static Future<void> sendResetToken(String email, BuildContext context) async {
    final res = await http.post(
      Uri.parse("$baseUrl/send-reset-token"),
      headers: {"Content-Type": "application/json"},
      body: jsonEncode({"email": email}),
    );

    final data = jsonDecode(res.body);
    if (data["success"] == true) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text("Reset token sent to your email.")),
      );
    } else {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text(data["message"] ?? "Failed to send token")),
      );
    }
  }

  // ===========================
  // VERIFY TOKEN
  // ===========================
  static Future<bool> verifyToken(String token, BuildContext context) async {
    final res = await http.post(
      Uri.parse("$baseUrl/verify-token"),
      headers: {"Content-Type": "application/json"},
      body: jsonEncode({"token": token}),
    );

    final data = jsonDecode(res.body);
    if (data["success"] == true) return true;

    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(content: Text(data["message"] ?? "Invalid token")),
    );
    return false;
  }

  // ===========================
  // RESET PASSWORD
  // ===========================
  // static Future<void> resetPassword(
  //   String token,
  //   String newPassword,
  //   BuildContext context,
  // ) async {
  //   final res = await http.post(
  //     Uri.parse("$baseUrl/reset-password"),
  //     headers: {"Content-Type": "application/json"},
  //     body: jsonEncode({"token": token, "newPassword": newPassword}),
  //   );

  //   final data = jsonDecode(res.body);
  //   if (data["success"] == true) {
  //     ScaffoldMessenger.of(context).showSnackBar(
  //       const SnackBar(content: Text("Password reset successful.")),
  //     );
  //     Navigator.pop(context); // or navigate to login
  //   } else {
  //     ScaffoldMessenger.of(context).showSnackBar(
  //       SnackBar(content: Text(data["message"] ?? "Password reset failed")),
  //     );
  //   }
  // }

// =========================
// SEND 2FA TOKEN
// =========================
  static Future<bool> sendTwoFactorToken(
      String email, BuildContext context) async {
    final res = await http.post(
      Uri.parse("$baseUrl/send-2fa"),
      headers: {"Content-Type": "application/json"},
      body: jsonEncode({"email": email}),
    );

    final data = jsonDecode(res.body);
    if (data["success"] == true) {
      ScaffoldMessenger.of(context)
          .showSnackBar(const SnackBar(content: Text("Token sent")));
      return true;
    }

    ScaffoldMessenger.of(context)
        .showSnackBar(SnackBar(content: Text(data["message"] ?? "Error")));
    return false;
  }

// =========================
// VERIFY 2FA TOKEN
// =========================
  static Future<bool> verifyTwoFactorToken(
      String email, String token, BuildContext context) async {
    final res = await http.post(
      Uri.parse("$baseUrl/verify-2fa"),
      headers: {"Content-Type": "application/json"},
      body: jsonEncode({"email": email, "token": token}),
    );

    final data = jsonDecode(res.body);
    if (data["success"] == true) {
      ScaffoldMessenger.of(context)
          .showSnackBar(const SnackBar(content: Text("Token verified")));
      return true;
    }

    ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text(data["message"] ?? "Invalid token")));
    return false;
  }

// =========================
// RESET PASSWORD
// =========================
  static Future<void> resetPassword(
      String email, String newPassword, BuildContext context) async {
    final res = await http.post(
      Uri.parse("$baseUrl/reset-password"),
      headers: {"Content-Type": "application/json"},
      body: jsonEncode({
        "email": email,
        "newPassword": newPassword,
      }),
    );

    final data = jsonDecode(res.body);

    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(content: Text(data["message"] ?? "Password updated")),
    );
  }
}
