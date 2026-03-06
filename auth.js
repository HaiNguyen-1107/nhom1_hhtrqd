/* ============================================================
   AUTH.JS - Login & Register (kết nối API thật)
   ============================================================ */

// ---- Particle Background ----
(function createParticles() {
    const container = document.getElementById('particles');
    if (!container) return;

    for (let i = 0; i < 50; i++) {
        const dot = document.createElement('div');
        const size = Math.random() * 2.5 + 0.8;
        const x = Math.random() * 100;
        const y = Math.random() * 100;
        const delay = Math.random() * 10;
        const dur = Math.random() * 8 + 6;
        const opacity = Math.random() * 0.35 + 0.05;
        const color = Math.random() > 0.5 ? '#06b6d4' : '#8b5cf6';

        Object.assign(dot.style, {
            position: 'absolute',
            left: x + '%',
            top: y + '%',
            width: size + 'px',
            height: size + 'px',
            background: color,
            borderRadius: '50%',
            opacity: opacity,
            animation: `pFloat ${dur}s ${delay}s ease-in-out infinite`,
            pointerEvents: 'none'
        });
        container.appendChild(dot);
    }

    for (let i = 0; i < 12; i++) {
        const cross = document.createElement('div');
        Object.assign(cross.style, {
            position: 'absolute',
            left: Math.random() * 100 + '%',
            top: Math.random() * 100 + '%',
            color: Math.random() > 0.5 ? 'rgba(6,182,212,0.3)' : 'rgba(139,92,246,0.3)',
            fontSize: Math.random() * 10 + 6 + 'px',
            animation: `pFloat ${Math.random() * 10 + 8}s ${Math.random() * 6}s ease-in-out infinite`,
            pointerEvents: 'none',
            userSelect: 'none',
        });
        cross.textContent = '+';
        container.appendChild(cross);
    }

    const style = document.createElement('style');
    style.textContent = `
    @keyframes pFloat {
      0%, 100% { transform: translateY(0px) translateX(0px); }
      25%  { transform: translateY(-15px) translateX(8px); }
      50%  { transform: translateY(-8px) translateX(-6px); }
      75%  { transform: translateY(-20px) translateX(4px); }
    }
  `;
    document.head.appendChild(style);
})();

// ---- Toggle Password ----
function togglePassword(inputId, btn) {
    const input = document.getElementById(inputId);
    if (!input) return;
    const isHidden = input.type === 'password';
    input.type = isHidden ? 'text' : 'password';
    btn.innerHTML = isHidden
        ? `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/>
        <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/>
        <line x1="1" y1="1" x2="23" y2="23"/>
      </svg>`
        : `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
        <circle cx="12" cy="12" r="3"/>
      </svg>`;
}

// ---- Helper: show error ----
function showError(inputId, message) {
    const input = document.getElementById(inputId);
    if (!input) return;

    // Remove old error
    const oldErr = input.parentElement.parentElement.querySelector('.field-error');
    if (oldErr) oldErr.remove();

    input.style.borderColor = '#ef4444';

    const err = document.createElement('span');
    err.className = 'field-error';
    err.textContent = message;
    err.style.cssText = 'font-size:12px;color:#ef4444;margin-top:4px;display:block;';
    input.parentElement.parentElement.appendChild(err);

    setTimeout(() => {
        input.style.borderColor = '';
        err.remove();
    }, 3000);
}

// ---- Helper: show toast ----
function showToast(message, type = 'error') {
    const old = document.getElementById('authToast');
    if (old) old.remove();

    const toast = document.createElement('div');
    toast.id = 'authToast';
    const bg = type === 'success' ? 'linear-gradient(135deg,#10b981,#059669)' : 'linear-gradient(135deg,#ef4444,#dc2626)';
    toast.style.cssText = `
    position: fixed; top: 20px; right: 20px; z-index: 9999;
    background: ${bg};
    color: #fff; padding: 13px 20px; border-radius: 12px;
    font-size: 14px; font-weight: 600; font-family: Inter, sans-serif;
    box-shadow: 0 8px 32px rgba(0,0,0,0.4);
    animation: slideIn 0.3s ease;
    max-width: 320px; line-height: 1.4;
  `;
    toast.textContent = message;

    const style = document.createElement('style');
    style.textContent = `@keyframes slideIn{from{transform:translateX(110%);opacity:0}to{transform:translateX(0);opacity:1}}`;
    document.head.appendChild(style);
    document.body.appendChild(toast);

    setTimeout(() => toast.remove(), 4000);
}

// ---- Set button loading state ----
function setBtnLoading(btn, loading, text = '') {
    if (loading) {
        btn._originalHTML = btn.innerHTML;
        btn.innerHTML = `<span style="display:inline-flex;align-items:center;gap:8px">
      <span style="width:16px;height:16px;border:2px solid rgba(255,255,255,0.4);border-top-color:#fff;border-radius:50%;animation:spin 0.7s linear infinite;display:inline-block"></span>
      ${text}
    </span>`;
        const s = document.createElement('style');
        s.textContent = `@keyframes spin{to{transform:rotate(360deg)}}`;
        document.head.appendChild(s);
        btn.disabled = true;
        btn.style.opacity = '0.85';
    } else {
        btn.innerHTML = btn._originalHTML || text;
        btn.disabled = false;
        btn.style.opacity = '';
    }
}

// ============================================================
// ĐĂNG NHẬP
// ============================================================
const loginForm = document.getElementById('loginForm');
if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const btn = document.getElementById('loginBtn');
        const email = document.getElementById('loginEmail').value.trim();
        const password = document.getElementById('loginPassword').value;

        if (!email) return showError('loginEmail', 'Vui lòng nhập email');
        if (!password) return showError('loginPassword', 'Vui lòng nhập mật khẩu');

        setBtnLoading(btn, true, 'Đang đăng nhập...');

        try {
            const res = await fetch('/api/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });

            const data = await res.json();

            if (data.success) {
                // Lưu thông tin user vào sessionStorage
                sessionStorage.setItem('currentUser', JSON.stringify(data.user));

                btn.innerHTML = '✅ Đăng nhập thành công!';
                btn.style.background = 'linear-gradient(135deg,#10b981,#059669)';
                showToast('Chào mừng ' + data.user.fullName + '!', 'success');

                setTimeout(() => {
                    window.location.href = 'index.html';
                }, 1200);
            } else {
                setBtnLoading(btn, false);
                showToast(data.message || 'Đăng nhập thất bại', 'error');
                // Highlight lỗi
                document.getElementById('loginEmail').style.borderColor = '#ef4444';
                document.getElementById('loginPassword').style.borderColor = '#ef4444';
                setTimeout(() => {
                    document.getElementById('loginEmail').style.borderColor = '';
                    document.getElementById('loginPassword').style.borderColor = '';
                }, 2000);
            }
        } catch (err) {
            setBtnLoading(btn, false);
            showToast('Không kết nối được server. Vui lòng thử lại.', 'error');
        }
    });
}

// ============================================================
// ĐĂNG KÝ - Bước 1 → Bước 2
// ============================================================
let regData = {};  // Lưu dữ liệu bước 1

function goStep2() {
    const fullName = document.getElementById('fullName')?.value.trim();
    const email = document.getElementById('regEmail')?.value.trim();
    const phone = document.getElementById('phone')?.value.trim();

    if (!fullName) return showError('fullName', 'Vui lòng nhập họ và tên');
    if (!email) return showError('regEmail', 'Vui lòng nhập email');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return showError('regEmail', 'Email không hợp lệ');

    // Check email tồn tại realtime
    fetch(`/api/check-email?email=${encodeURIComponent(email)}`)
        .then(r => r.json())
        .then(data => {
            if (data.exists) {
                showError('regEmail', 'Email này đã được đăng ký');
                return;
            }
            // Lưu dữ liệu bước 1
            regData = { fullName, email, phone };

            // Chuyển sang bước 2
            document.getElementById('regStep1Form').style.display = 'none';
            document.getElementById('regStep2Form').style.display = 'flex';
            document.getElementById('regStep2Ind').classList.add('active');

            // Password strength listener
            const pwInput = document.getElementById('regPassword');
            if (pwInput) pwInput.addEventListener('input', updatePasswordStrength);
        })
        .catch(() => {
            // Nếu không check được thì vẫn cho đi tiếp
            regData = { fullName, email, phone };
            document.getElementById('regStep1Form').style.display = 'none';
            document.getElementById('regStep2Form').style.display = 'flex';
            document.getElementById('regStep2Ind').classList.add('active');
        });
}

function goStep1() {
    document.getElementById('regStep1Form').style.display = 'flex';
    document.getElementById('regStep2Form').style.display = 'none';
    document.getElementById('regStep2Ind').classList.remove('active');
}

// ============================================================
// ĐĂNG KÝ - Submit
// ============================================================
const regStep2Form = document.getElementById('regStep2Form');
if (regStep2Form) {
    regStep2Form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const btn = document.getElementById('registerBtn');
        const schoolName = document.getElementById('schoolName')?.value.trim();
        const schoolType = document.getElementById('schoolType')?.value;
        const password = document.getElementById('regPassword')?.value;

        if (!schoolName) return showError('schoolName', 'Vui lòng nhập tên trường');
        if (!schoolType) return showError('schoolType', 'Vui lòng chọn loại trường');
        if (!password) return showError('regPassword', 'Vui lòng nhập mật khẩu');
        if (password.length < 6) return showError('regPassword', 'Mật khẩu phải ít nhất 6 ký tự');

        setBtnLoading(btn, true, 'Đang tạo tài khoản...');

        const payload = {
            fullName: regData.fullName,
            email: regData.email,
            phone: regData.phone,
            password,
            schoolName,
            schoolType
        };

        try {
            const res = await fetch('/api/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            const data = await res.json();

            if (data.success) {
                btn.innerHTML = '✅ Tài khoản đã được tạo!';
                btn.style.background = 'linear-gradient(135deg,#10b981,#059669)';
                showToast('Đăng ký thành công! Đang chuyển sang trang đăng nhập...', 'success');

                setTimeout(() => {
                    window.location.href = 'login.html';
                }, 1800);
            } else {
                setBtnLoading(btn, false);
                showToast(data.message || 'Đăng ký thất bại', 'error');
            }
        } catch (err) {
            setBtnLoading(btn, false);
            showToast('Không kết nối được server. Vui lòng thử lại.', 'error');
        }
    });
}

// ---- Password Strength ----
function updatePasswordStrength() {
    const pw = document.getElementById('regPassword')?.value || '';
    const bar = document.getElementById('pwBar');
    const label = document.getElementById('pwLabel');
    if (!bar || !label) return;

    let score = 0;
    if (pw.length >= 6) score++;
    if (pw.length >= 10) score++;
    if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
    if (/[0-9]/.test(pw)) score++;
    if (/[^A-Za-z0-9]/.test(pw)) score++;

    const levels = [
        { w: '0%', color: 'transparent', text: '' },
        { w: '25%', color: '#ef4444', text: '😟 Quá yếu' },
        { w: '50%', color: '#f59e0b', text: '😐 Trung bình' },
        { w: '75%', color: '#06b6d4', text: '😊 Mạnh' },
        { w: '90%', color: '#10b981', text: '💪 Rất mạnh' },
        { w: '100%', color: '#10b981', text: '🔥 Xuất sắc' },
    ];

    const lvl = levels[Math.min(score, 5)];
    bar.style.width = lvl.w;
    bar.style.background = lvl.color;
    label.textContent = lvl.text;
    label.style.color = lvl.color;
}

// ---- Social Buttons (Google, Microsoft) ----
const googleBtn = document.getElementById('googleBtn');
const msBtn = document.getElementById('msBtn');

if (googleBtn) {
    googleBtn.addEventListener('click', () => {
        showToast('Tính năng đăng nhập Google đang được phát triển.', 'error');
    });
}

if (msBtn) {
    msBtn.addEventListener('click', () => {
        showToast('Tính năng đăng nhập Microsoft đang được phát triển.', 'error');
    });
}
