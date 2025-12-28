import 'package:flutter/material.dart';
import '../services/auth_service.dart';


class SignupScreen extends StatelessWidget {
  final name = TextEditingController();
  final email = TextEditingController();
  final password = TextEditingController();

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text("Create Account")),
      body: Padding(
        padding: EdgeInsets.all(24),
        child: Column(
          children: [
            TextField(
              controller: name,
              decoration: InputDecoration(labelText: "Full Name"),
            ),
            SizedBox(height: 16),
            TextField(
              controller: email,
              decoration: InputDecoration(labelText: "Email"),
            ),
            SizedBox(height: 16),
            TextField(
              controller: password,
              obscureText: true,
              decoration: InputDecoration(labelText: "Password"),
            ),
            SizedBox(height: 24),

            ElevatedButton(
              onPressed: () async {
                await AuthService.signup(
                  name.text,
                  email.text,
                  password.text,
                  context,
                );
              },
              child: Text("SIGN UP"),
            )
          ],
        ),
      ),
    );
  }
}
