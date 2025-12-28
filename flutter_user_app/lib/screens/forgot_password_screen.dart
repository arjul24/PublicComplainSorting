import 'package:flutter/material.dart';
import '../services/auth_service.dart';

class ForgotPasswordScreen extends StatefulWidget {
  const ForgotPasswordScreen({super.key});

  @override
  State<ForgotPasswordScreen> createState() => _ForgotPasswordScreenState();
}

class _ForgotPasswordScreenState extends State<ForgotPasswordScreen> {
  final emailController = TextEditingController();
  final tokenController = TextEditingController();
  final passwordController = TextEditingController();

  bool tokenSent = false;
  bool tokenVerified = false;
  bool loading = false;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text("Reset Password")),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(24),
        child: Card(
          elevation: 6,
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(20),
          ),
          child: Padding(
            padding: const EdgeInsets.all(24),
            child: Column(
              children: [
                const Icon(Icons.lock_reset,
                    size: 60, color: Colors.deepPurple),
                const SizedBox(height: 16),

                Text(
                  "Forgot Password",
                  style: Theme.of(context).textTheme.headlineSmall,
                ),
                const SizedBox(height: 24),

                // ======================
                // STEP 1: SEND TOKEN
                // ======================
                if (!tokenSent) ...[
                  TextField(
                    controller: emailController,
                    decoration: const InputDecoration(
                      labelText: "Registered Email",
                      prefixIcon: Icon(Icons.email),
                    ),
                  ),
                  const SizedBox(height: 20),
                  ElevatedButton(
                    onPressed: loading
                        ? null
                        : () async {
                            setState(() => loading = true);
                            bool ok =
                                await AuthService.sendTwoFactorToken(
                              emailController.text,
                              context,
                            );
                            if (ok) {
                              setState(() => tokenSent = true);
                            }
                            setState(() => loading = false);
                          },
                    child: const Text("SEND TOKEN"),
                  ),
                ],

                // ======================
                // STEP 2: VERIFY TOKEN
                // ======================
                if (tokenSent && !tokenVerified) ...[
                  TextField(
                    controller: tokenController,
                    decoration: const InputDecoration(
                      labelText: "Enter Token",
                      prefixIcon: Icon(Icons.vpn_key),
                    ),
                  ),
                  const SizedBox(height: 20),
                  ElevatedButton(
                    onPressed: loading
                        ? null
                        : () async {
                            setState(() => loading = true);
                            bool ok =
                                await AuthService.verifyTwoFactorToken(
                              emailController.text,
                              tokenController.text,
                              context,
                            );
                            if (ok) {
                              setState(() => tokenVerified = true);
                            }
                            setState(() => loading = false);
                          },
                    child: const Text("VERIFY TOKEN"),
                  ),
                ],

                // ======================
                // STEP 3: RESET PASSWORD
                // ======================
                if (tokenVerified) ...[
                  TextField(
                    controller: passwordController,
                    obscureText: true,
                    decoration: const InputDecoration(
                      labelText: "New Password",
                      prefixIcon: Icon(Icons.lock),
                    ),
                  ),
                  const SizedBox(height: 20),
                  ElevatedButton(
                    onPressed: loading
                        ? null
                        : () async {
                            setState(() => loading = true);
                            await AuthService.resetPassword(
                              emailController.text,
                              passwordController.text,
                              context,
                            );
                            setState(() => loading = false);
                            Navigator.pop(context);
                          },
                    child: const Text("UPDATE PASSWORD"),
                  ),
                ],
              ],
            ),
          ),
        ),
      ),
    );
  }
}
