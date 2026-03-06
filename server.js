const express = require('express');
const path = require('path');
const sql = require('mssql');
const bcrypt = require('bcryptjs');

const app = express();
const PORT = 3000;

// ---- Middleware ----
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname)));

// ---- Database Config ----
const dbConfig = {
  user: "sa",
  password: "1107",
  server: "127.0.0.1",
  port: 60858,
  database: "HHTRQD",
  options: {
    encrypt: false,
    trustServerCertificate: true
  }
};

// ---- DB Connection Pool ----
let pool;
async function connectDB() {
  try {
    pool = await sql.connect(dbConfig);
    console.log('✅ Kết nối SQL Server thành công!');
  } catch (err) {
    console.error('❌ Lỗi kết nối DB:', err.message);
  }
}
connectDB();

// ============================================================
// API: ĐĂNG NHẬP
// POST /api/login
// Body: { email, password }
// ============================================================
app.post('/api/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Vui lòng nhập đầy đủ thông tin.' });
  }

  try {
    // Tìm user theo Email hoặc Username
    const result = await pool.request()
      .input('email', sql.NVarChar, email)
      .query(`
        SELECT UserID, Username, Password, FullName, Email, RoleID, IsActive
        FROM [dbo].[Users]
        WHERE (Email = @email OR Username = @email) AND IsActive = 1
      `);

    if (result.recordset.length === 0) {
      return res.status(401).json({ success: false, message: 'Email hoặc mật khẩu không đúng.' });
    }

    const user = result.recordset[0];

    // So sánh mật khẩu (hỗ trợ cả plain text lẫn bcrypt hash)
    let passwordMatch = false;
    if (user.Password.startsWith('$2')) {
      // bcrypt hash
      passwordMatch = await bcrypt.compare(password, user.Password);
    } else {
      // plain text (dữ liệu cũ như hashed_password_123)
      passwordMatch = (password === user.Password);
    }

    if (!passwordMatch) {
      return res.status(401).json({ success: false, message: 'Email hoặc mật khẩu không đúng.' });
    }

    // Trả về thông tin user (không trả password)
    return res.json({
      success: true,
      message: 'Đăng nhập thành công!',
      user: {
        userID: user.UserID,
        username: user.Username,
        fullName: user.FullName,
        email: user.Email,
        roleID: user.RoleID
      }
    });

  } catch (err) {
    console.error('Lỗi login:', err);
    return res.status(500).json({ success: false, message: 'Lỗi server. Vui lòng thử lại.' });
  }
});

// ============================================================
// API: ĐĂNG KÝ
// POST /api/register
// Body: { fullName, email, phone, username, password, schoolName, schoolType }
// ============================================================
app.post('/api/register', async (req, res) => {
  const { fullName, email, phone, password, schoolName, schoolType } = req.body;

  if (!fullName || !email || !password) {
    return res.status(400).json({ success: false, message: 'Vui lòng nhập đầy đủ thông tin bắt buộc.' });
  }

  // Validate email
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ success: false, message: 'Email không hợp lệ.' });
  }

  // Validate password
  if (password.length < 6) {
    return res.status(400).json({ success: false, message: 'Mật khẩu phải có ít nhất 6 ký tự.' });
  }

  try {
    // Kiểm tra email đã tồn tại chưa
    const checkEmail = await pool.request()
      .input('email', sql.NVarChar, email)
      .query(`SELECT UserID FROM [dbo].[Users] WHERE Email = @email`);

    if (checkEmail.recordset.length > 0) {
      return res.status(409).json({ success: false, message: 'Email này đã được sử dụng.' });
    }

    // Tạo username từ email (phần trước @)
    const username = email.split('@')[0];

    // Kiểm tra username đã tồn tại chưa
    const checkUsername = await pool.request()
      .input('username', sql.NVarChar, username)
      .query(`SELECT UserID FROM [dbo].[Users] WHERE Username = @username`);

    const finalUsername = checkUsername.recordset.length > 0
      ? username + Math.floor(Math.random() * 1000)
      : username;

    // Hash mật khẩu
    const hashedPassword = await bcrypt.hash(password, 10);

    // Thêm user mới vào DB (RoleID = 2: trường học)
    const insertResult = await pool.request()
      .input('username', sql.NVarChar, finalUsername)
      .input('password', sql.NVarChar, hashedPassword)
      .input('fullName', sql.NVarChar, fullName)
      .input('email', sql.NVarChar, email)
      .input('phone', sql.NVarChar, phone || null)
      .input('roleID', sql.Int, 2)
      .input('isActive', sql.Bit, 1)
      .query(`
        INSERT INTO [dbo].[Users] (Username, Password, FullName, Email, Phone, RoleID, CreatedAt, IsActive)
        OUTPUT INSERTED.UserID
        VALUES (@username, @password, @fullName, @email, @phone, @roleID, GETDATE(), @isActive)
      `);

    const newUserID = insertResult.recordset[0].UserID;

    return res.status(201).json({
      success: true,
      message: 'Tạo tài khoản thành công!',
      userID: newUserID,
      username: finalUsername
    });

  } catch (err) {
    console.error('Lỗi register:', err);
    return res.status(500).json({ success: false, message: 'Lỗi server. Vui lòng thử lại.' });
  }
});

// ============================================================
// API: KIỂM TRA EMAIL TỒN TẠI
// GET /api/check-email?email=xxx
// ============================================================
app.get('/api/check-email', async (req, res) => {
  const { email } = req.query;
  if (!email) return res.json({ exists: false });

  try {
    const result = await pool.request()
      .input('email', sql.NVarChar, email)
      .query(`SELECT UserID FROM [dbo].[Users] WHERE Email = @email`);

    return res.json({ exists: result.recordset.length > 0 });
  } catch (err) {
    return res.json({ exists: false });
  }
});

// ---- Fallback: serve index.html ----
app.use((req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// ---- Start Server ----
app.listen(PORT, () => {
  console.log(`🚀 EduNet server chạy tại: http://localhost:${PORT}`);
  console.log(`📋 API Login:    POST http://localhost:${PORT}/api/login`);
  console.log(`📋 API Register: POST http://localhost:${PORT}/api/register`);
});
