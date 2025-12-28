const db = require("../config/db");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");

// POST /api/signup
async function signup(req, res) {
    const { name, email, password } = req.body || {};
    if (!name || !email || !password) return res.status(400).json({ success: false, message: 'name, email and password required' });

    try {
        // check existing
        db.query("SELECT * FROM users WHERE email = ?", [email], async (err, results) => {
            if (err) return res.status(500).json({ success: false, message: 'db error' });
            if (results.length > 0) return res.status(409).json({ success: false, message: 'email already registered' });

            const hash = await bcrypt.hash(password, 10);
            const status = 1;
            db.query("INSERT INTO users (name, email, password, status) VALUES (?, ?, ?, ?)", [name, email, hash, status], (err2, result2) => {
                if (err2) return res.status(500).json({ success: false, message: 'db insert error' });
                return res.json({ success: true, user_id: result2.insertId });
            });
        });
    } catch (e) {
        return res.status(500).json({ success: false, message: 'server error' });
    }
}

// POST /api/login
function login(req, res) {
  const { email, password } = req.body || {};
  if (!email || !password) return res.status(400).json({ success: false, message: 'email and password required' });

  db.query(
    "SELECT user_id, name, email, password, status FROM users WHERE email = ?",
    [email],
    async (err, results) => {
      if (err) {
        console.error('DB error (login):', err);
        return res.status(500).json({ success: false, message: 'db error' });
      }
      if (results.length === 0) return res.status(401).json({ success: false, message: 'invalid credentials' });

      const user = results[0];
      // DEBUG: show DB row (remove these logs after debugging)
      console.log('DB user row (debug):', { user_id: user.user_id, email: user.email, status: user.status, password_preview: String(user.password).slice(0,10) });

      const match = await bcrypt.compare(password, String(user.password));
      console.log('bcrypt.compare result (debug):', match); // remove after debugging
      if (!match) return res.status(401).json({ success: false, message: 'invalid credentials' });
      if (!user.status) return res.status(403).json({ success: false, message: 'account inactive' });

      delete user.password;
      return res.json({ success: true, user });
    }
  );
}

// POST /api/forgot-password
function forgotPassword(req, res) {
    const { email } = req.body || {};
    if (!email) return res.status(400).json({ success: false, message: 'email required' });

    db.query("SELECT user_id, name, email, status FROM users WHERE email = ?", [email], (err, results) => {
        if (err) return res.status(500).json({ success: false, message: 'db error' });
        if (results.length === 0) return res.status(404).json({ success: false, message: 'email not found' });
        const user = results[0];
        if (!user.status) return res.status(403).json({ success: false, message: 'account inactive' });

        // Generate a temporary token (in production, persist token + expiry and email it)
        const token = crypto.randomBytes(20).toString('hex');
        console.log(`Password reset token for ${email}: ${token}`);

        // NOTE: we return the token here for testing/demo. In real apps DO NOT return the token in the response.
        return res.json({ success: true, message: 'reset token generated', token });
    });
}

function forgotPassword(req, res) {
  const { email } = req.body;

  if (!email)
    return res.status(400).json({ success: false, message: "Email required" });

  db.query(
    "SELECT user_id, status FROM users WHERE email = ?",
    [email],
    (err, result) => {
      if (err) return res.status(500).json({ success: false });
      if (result.length === 0)
        return res.status(404).json({ success: false, message: "Email not found" });

      if (!result[0].status)
        return res.status(403).json({ success: false, message: "Account inactive" });

      const token = crypto.randomBytes(20).toString("hex");
      const expiry = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes

      db.query(
        "UPDATE users SET reset_token=?, reset_token_expiry=? WHERE email=?",
        [token, expiry, email]
      );

      // TODO: send token via email (nodemailer)
      console.log("RESET TOKEN (EMAIL):", token);

      res.json({ success: true, message: "Reset token sent to email" });
    }
  );
}

function verifyResetToken(req, res) {
  const { token } = req.body;

  db.query(
    "SELECT user_id FROM users WHERE reset_token=? AND reset_token_expiry > NOW()",
    [token],
    (err, result) => {
      if (err) return res.status(500).json({ success: false });
      if (result.length === 0)
        return res.json({ success: false, message: "Invalid or expired token" });

      res.json({ success: true });
    }
  );
}

function sendTwoFactorToken(req, res) {
  const { email } = req.body || {};
  if (!email) return res.status(400).json({ success: false, message: 'email required' });

  db.query("SELECT user_id, status FROM users WHERE email=?", [email], (err, rows) => {
    if (err) { console.error('DB error (send2fa):', err); return res.status(500).json({ success:false }); }
    if (rows.length === 0) return res.status(404).json({ success:false, message:'email not found' });
    if (!rows[0].status) return res.status(403).json({ success:false, message:'account inactive' });

    const token = crypto.randomBytes(3).toString('hex'); // short token (6 hex chars)
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
    const expiry = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes

    db.query(
      "UPDATE users SET twofa_token_hash=?, twofa_token_expiry=? WHERE email=?",
      [tokenHash, expiry, email],
      (uErr) => {
        if (uErr) { console.error('DB error (store2fa):', uErr); return res.status(500).json({ success:false }); }

        // Delivery: in prod send via SMS/email. For dev we log it.
        console.log(`2FA token for ${email}: ${token}`);
        return res.json({ success:true, message:'2FA token generated' });
      }
    );
  });
}

// POST /api/verify-2fa  { email, token }
function verifyTwoFactorToken(req, res) {
  const { email, token } = req.body || {};
  if (!email || !token) return res.status(400).json({ success:false, message:'email and token required' });

  const tokenHash = crypto.createHash('sha256').update(token).digest('hex');

  db.query(
    "SELECT user_id FROM users WHERE email=? AND twofa_token_hash=? AND twofa_token_expiry > NOW()",
    [email, tokenHash],
    (err, rows) => {
      if (err) { console.error('DB error (verify2fa):', err); return res.status(500).json({ success:false }); }
      if (rows.length === 0) return res.status(400).json({ success:false, message:'invalid or expired token' });

      // clear token so it's single-use
      db.query("UPDATE users SET twofa_token_hash=NULL, twofa_token_expiry=NULL WHERE email=?", [email], (uErr) => {
        if (uErr) console.error('DB error (clear2fa):', uErr);
        return res.json({ success:true, message:'2FA verified' });
      });
    }
  );
}



async function resetPassword(req, res) {
  const {  newPassword } = req.body || {};
  if (!newPassword) return res.status(400).json({ success:false, message:'token and newPassword required' });

//   const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
  const newPassHash = await bcrypt.hash(newPassword, 10);

  db.query(
    `UPDATE users
     SET password = ?, twofa_token_hash = NULL, twofa_token_expiry = NULL`,
    [newPassHash, ],
    (err, result) => {
      if (err) { console.error('DB error (resetPassword):', err); return res.status(500).json({ success:false }); }
      if (result.affectedRows === 0) return res.status(400).json({ success:false, message:'invalid or expired token' });
      return res.json({ success:true, message:'Password updated successfully' });
    }
  );
}


module.exports = { signup, login, forgotPassword , verifyResetToken , resetPassword , sendTwoFactorToken, verifyTwoFactorToken };
