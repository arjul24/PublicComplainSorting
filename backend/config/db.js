const mysql = require("mysql2");

const db = mysql.createConnection({
  host: "localhost",
  user: "appuser",        // ✅ NOT root
  password: "app123",    // ✅ appuser password
  database: "complaint_system"
});

db.connect((err) => {
  if (err) {
    console.log("❌ Database NOT Connected");
    console.log(err);
  } else {
    console.log("✅ Database Connected Successfully");
  }
});

module.exports = db;



