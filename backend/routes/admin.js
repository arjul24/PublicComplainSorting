// =====================================
// IMPORT REQUIRED MODULES
// =====================================
const express = require("express");
const router = express.Router();
const db = require("../config/db");

// =====================================
// TEST ROUTE
// Check if admin routes are connected
// URL: GET http://localhost:3000/admin/test
// =====================================
router.get("/test", (req, res) => {
  res.send("Admin route working ✅");
});

// =====================================
// ADMIN LOGIN
// URL  : POST http://localhost:3000/admin/login
// BODY : { email, password }
// =====================================
// router.post("/login", (req, res) => {

//   // Read email & password from request body
//   const { email, password } = req.body;

//   // Basic validation
//   if (!email || !password) {
//     return res.json({
//       success: false,
//       message: "Email and password are required"
//     });
//   }

//   // SQL query to verify admin credentials
//   const sql = `
//     SELECT id, email
//     FROM admin
//     WHERE email = ? AND password = ?
//   `;

//   // Execute SQL query
//   db.query(sql, [email, password], (err, result) => {

//     // Database error
//     if (err) {
//       console.error("Admin login error:", err);
//       return res.status(500).json({
//         success: false,
//         message: "Server error"
//       });
//     }

//     // Invalid credentials
//     if (result.length === 0) {
//       return res.json({
//         success: false,
//         message: "Invalid email or password"
//       });
//     }

//     // Login success
//     res.json({
//       success: true,
//       admin: {
//         id: result[0].id,
//         email: result[0].email
//       }
//     });
//   });
// });

router.post("/login", (req, res) => {
  const { email, password } = req.body;

  const sql = `
    SELECT admin_id AS id, username AS email
    FROM admin
    WHERE username = ? AND password = ?
  `;

  db.query(sql, [email, password], (err, result) => {
    if (err) {
      console.error("Admin login error:", err);
      return res.status(500).json({
        success: false,
        message: "Server error"
      });
    }

    if (result.length === 0) {
      return res.json({
        success: false,
        message: "Invalid email or password"
      });
    }

    res.json({
      success: true,
      admin: {
        id: result[0].id,
        email: result[0].email
      }
    });
  });
});


// =====================================
// GET ALL DEPARTMENTS
// URL: GET /admin/departments
// =====================================
router.get("/departments", (req, res) => {
  db.query("SELECT * FROM department_users", (err, result) => {

    if (err) {
      console.error("Get departments error:", err);
      return res.status(500).json({ success: false });
    }

    res.json(result);
  });
});

// =====================================
// ADD DEPARTMENT
// URL  : POST /admin/add-department
// BODY : { name, email, password }
// =====================================
router.post("/add-department", (req, res) => {

  const { name, email, password } = req.body;

  // Validation
  if (!name || !email || !password) {
    return res.json({
      success: false,
      message: "All fields are required"
    });
  }

  const sql = `
    INSERT INTO department_users
    (name, email, password, warning_count, status)
    VALUES (?, ?, ?, 0, 'ACTIVE')
  `;

  db.query(sql, [name, email, password], (err) => {

    if (err) {
      console.error("Add department error:", err);

      // Handle duplicate email
      if (err.code === "ER_DUP_ENTRY") {
        return res.json({
          success: false,
          message: "Department email already exists"
        });
      }

      return res.status(500).json({
        success: false,
        message: "Server error"
      });
    }

    res.json({
      success: true,
      message: "Department added successfully"
    });
  });
});

// =====================================
// DELETE DEPARTMENT
// URL: DELETE /admin/delete-department/:id
// =====================================
router.delete("/delete-department/:id", (req, res) => {

  const id = req.params.id;

  db.query(
    "DELETE FROM department_users WHERE dept_user_id = ?",
    [id],
    (err) => {

      if (err) {
        console.error("Delete department error:", err);
        return res.status(500).json({
          success: false,
          message: "Server error"
        });
      }

      res.json({
        success: true,
        message: "Department deleted successfully"
      });
    }
  );
});

// =====================================
// DEPARTMENT COUNT
// URL: GET /admin/department-count
// =====================================
router.get("/department-count", (req, res) => {

  db.query(
    "SELECT COUNT(*) AS total FROM department_users",
    (err, result) => {

      if (err) {
        console.error("Department count error:", err);
        return res.status(500).json({
          success: false
        });
      }

      res.json({
        success: true,
        count: result[0].total
      });
    }
  );
});

// =====================================
// EXPORT ROUTER
// =====================================
module.exports = router;
