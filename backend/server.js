// // // 1. Import required packages
// // const express = require("express");
// // const cors = require("cors");
// // const db = require("./config/db");

// // // 2. Create express app
// // const app = express();

// // // 3. Middlewares
// // app.use(cors());
// // app.use(express.json());

// // // 4. Test route (IMPORTANT)
// // app.get("/", (req, res) => {
// //   res.send("Backend is running");
// // });

// // /* ================= ADMIN LOGIN ================= */
// // app.post("/admin/login", (req, res) => {
// //   const { email, password } = req.body;

// //   db.query(
// //     "SELECT * FROM admin WHERE username=? AND password=?",
// //     [email, password],
// //     (err, result) => {
// //       if (err) {
// //         res.status(500).json({ success: false });
// //       } else if (result.length > 0) {
// //         res.json({ success: true });
// //       } else {
// //         res.json({ success: false });
// //       }
// //     }
// //   );
// // });

// /* ================= START SERVER ================= */
// const PORT = 3000;
// app.listen(PORT, () => {
//   console.log(`✅ Server running at http://localhost:${PORT}`);
// });


// const adminRoutes = require("./routes/admin");
// app.use("/admin", adminRoutes);


// //login
// const express = require("express");
// const cors = require("cors");

// const app = express();
// app.use(cors());
// app.use(express.json());

// app.use("/", require("./routes/adminAuth"));

// app.listen(3000, () => {
//   console.log("✅ Server running at http://localhost:3000");
// });

// const departmentRoutes = require("./routes/department");

// app.use("/admin", departmentRoutes);

// const express = require("express");
// const cors = require("cors");

// const app = express();

// app.use(cors());
// app.use(express.json());

// // Routes
// const adminRoutes = require("./routes/admin");
// app.use("/admin", adminRoutes);

// // Root test
// app.get("/", (req, res) => {
//   res.send("Backend running");
// });

// // department login
// const departmentRoutes = require("./routes/department");
// app.use("/department", departmentRoutes);

// // Start server
// app.listen(3000, () => {
//   console.log("✅ Server running at http://localhost:3000");
// });


// Import required packages
const express = require("express");
const cors = require("cors");

// Create express app
const app = express();

// Enable CORS (allow frontend to connect)
app.use(cors());

// Allow JSON body parsing
app.use(express.json());

// Request logging middleware
const requestLogger = require("./middleware/requestLogger");
app.use(requestLogger);

// ================================
// ROUTES
// ================================

// Department routes
const departmentRoutes = require("./routes/department");
app.use("/department", departmentRoutes);



const adminRoutes = require("./routes/admin");
app.use("/admin", adminRoutes);


// Root route (test)
app.get("/", (req, res) => {
  res.send("Backend running");
});


app.use("/api", require("./routes/auth"));
// ================================
// START SERVER
// ================================
app.listen(3000, () => {
  console.log("✅ Server running at http://localhost:3000");
});

// app.use("/department", require("./routes/department"));









