const express = require("express");
const router = express.Router();
const db = require("../config/db");

router.post("/admin/login", (req, res) => {
  const { email, password } = req.body;

  console.log("ADMIN LOGIN TRY:", email, password);

  if (!email || !password) {
    return res.json({ success:false, message:"All fields required" });
  }

  db.query(
    "SELECT * FROM admin WHERE email=? AND password=?",
    [email, password],
    (err, result) => {
      if (err) {
        console.log("DB ERROR:", err);
        return res.json({ success:false, message:"Database error" });
      }

      if (result.length > 0) {
        console.log("ADMIN LOGIN SUCCESS");
        return res.json({ success:true });
      } else {
        console.log("ADMIN LOGIN FAILED");
        return res.json({ success:false, message:"Invalid admin credentials" });
      }
    }
  );
});

module.exports = router;
