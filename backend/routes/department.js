// =====================================
// IMPORT REQUIRED MODULES
// =====================================
const express = require("express");
const router = express.Router();
const db = require("../config/db");

// =====================================
// TEST ROUTE
// Used to check if department routes
// are properly connected
// URL: GET http://localhost:3000/department/test
// =====================================
router.get("/test", (req, res) => {
  res.send("✅ Department route working");
});

// =====================================
// DEPARTMENT LOGIN
// URL  : POST http://localhost:3000/department/login
// BODY : { department, email, password }
// =====================================
// router.post("/login", (req, res) => {

//   // Read values from request body
//   const { department, email, password } = req.body;

//   // Basic validation
//   if (!department || !email || !password) {
//     return res.json({
//       success: false,
//       message: "All fields are required"
//     });
//   }

//   // SQL query to check department credentials
//   const sql = `
//     SELECT dept_user_id, name, email, warning_count
//     FROM department_users
//     WHERE name = ?
//       AND email = ?
//       AND password = ?
//       AND status = 'ACTIVE'
//   `;

//   // Execute SQL query
//   db.query(sql, [department, email, password], (err, result) => {

//     // Database error
//     if (err) {
//       console.error("Department login error:", err);
//       return res.status(500).json({
//         success: false,
//         message: "Server error"
//       });
//     }

//     // Invalid login
//     if (result.length === 0) {
//       return res.json({
//         success: false,
//         message: "Invalid department, email, or password"
//       });
//     }

//     // Login success
//     res.json({
//       success: true,
//       department: {
//         id: result[0].dept_user_id,
//         name: result[0].name,
//         email: result[0].email,
//         warning_count: result[0].warning_count
//       }
//     });
//   });
// });
// backend/routes/department.js





// router.post("/login", (req, res) => {
//   const { department, email, password } = req.body;

//   const sql = `
//     SELECT * FROM department_users
//     WHERE name = ?
//       AND email = ?
//       AND password = ?
//       AND status = 'ACTIVE'
//   `;

//   db.query(sql, [department, email, password], (err, result) => {
//     if (err) {
//       return res.json({ success: false, message: "Database error" });
//     }

//     if (result.length === 0) {
//       return res.json({
//         success: false,
//         message: "Invalid credentials or department"
//       });
//     }

//     res.json({ success: true });
//   });
// });

// =====================================
// EXPORT ROUTER
// =====================================

/* ============================
   CHANGE PASSWORD
============================ */


/* ================= LOGIN ================= */
router.post("/login", (req, res) => {
  const { department, email, password } = req.body;

  const sql = `
    SELECT * FROM department_users
    WHERE name=? AND email=? AND password=? AND status='ACTIVE'
  `;

  db.query(sql, [department, email, password], (err, result) => {
    if (err) {
      console.error(err);
      return res.json({ success: false, message: "Server error" });
    }

    if (result.length === 0) {
      return res.json({ success: false, message: "Invalid credentials" });
    }

    res.json({ success: true });
  });
});

/* ============== CHANGE PASSWORD ============== */
router.post("/change-password", (req, res) => {
  const { email, oldPassword, newPassword } = req.body;

  console.log("EMAIL:", email);

  if (!email) {
    return res.json({
      success: false,
      message: "Session expired. Login again."
    });
  }

  const checkSql =
    "SELECT * FROM department_users WHERE email=? AND password=?";

  db.query(checkSql, [email, oldPassword], (err, result) => {
    if (err) {
      console.error("CHECK ERROR:", err);
      return res.json({ success: false, message: "Server error" });
    }

    if (result.length === 0) {
      return res.json({
        success: false,
        message: "Old password incorrect"
      });
    }

    const updateSql =
      "UPDATE department_users SET password=? WHERE email=?";

    db.query(updateSql, [newPassword, email], (err) => {
      if (err) {
        console.error("UPDATE ERROR:", err);
        return res.json({ success: false, message: "Server error" });
      }

      res.json({
        success: true,
        message: "Password updated successfully"
      });
    });
  });
});

module.exports = router;




module.exports = router;

