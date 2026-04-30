/* =========================================================
   Wanderly · Auth (Login / Signup / Logout)
   ========================================================= */

const AUTH_KEY = 'wanderly_auth';

// ---------- Token helpers ----------
function saveAuth(data) {
  localStorage.setItem(AUTH_KEY, JSON.stringify(data));
}
function loadAuth() {
  try { return JSON.parse(localStorage.getItem(AUTH_KEY)); } catch { return null; }
}
function clearAuth() {
  localStorage.removeItem(AUTH_KEY);
}
function getToken() {
  const a = loadAuth();
  return a ? a.token : null;
}

// ---------- UI state ----------
function showApp(user) {
  document.getElementById('authGate').classList.add('hidden');
  document.getElementById('appContent').classList.remove('hidden');
  document.getElementById('authButtons').classList.add('hidden');
  document.getElementById('userPill').classList.remove('hidden');
  document.getElementById('newTripBtn').classList.remove('hidden');
  document.querySelectorAll('.nav-auth').forEach(el => el.classList.remove('hidden'));

  document.getElementById('userName').textContent = user.name.split(' ')[0];
  document.getElementById('userAvatar').textContent = user.name[0].toUpperCase();

  // Load trips
  if (typeof loadTrips === 'function') loadTrips();
}

function showAuthGate() {
  document.getElementById('authGate').classList.remove('hidden');
  document.getElementById('appContent').classList.add('hidden');
  document.getElementById('authButtons').classList.remove('hidden');
  document.getElementById('userPill').classList.add('hidden');
  document.getElementById('newTripBtn').classList.add('hidden');
  document.querySelectorAll('.nav-auth').forEach(el => el.classList.add('hidden'));
}

// ---------- Tab switch ----------
function switchTab(tab) {
  const isLogin = tab === 'login';
  document.getElementById('formLogin').classList.toggle('hidden', !isLogin);
  document.getElementById('formSignup').classList.toggle('hidden', isLogin);
  document.getElementById('tabLogin').classList.toggle('active', isLogin);
  document.getElementById('tabSignup').classList.toggle('active', !isLogin);
  document.getElementById('loginError').classList.add('hidden');
  document.getElementById('signupError').classList.add('hidden');
}

function setAuthError(id, msg) {
  const el = document.getElementById(id);
  el.textContent = msg;
  el.classList.remove('hidden');
}

function setLoading(btn, loading) {
  btn.disabled = loading;
  btn.textContent = loading ? 'Please wait…' : btn.dataset.label;
}

// ---------- Signup ----------
async function doSignup() {
  const btn = document.getElementById('signupSubmit');
  if (!btn.dataset.label) btn.dataset.label = btn.textContent;
  setLoading(btn, true);
  document.getElementById('signupError').classList.add('hidden');

  const name     = document.getElementById('signupName').value.trim();
  const email    = document.getElementById('signupEmail').value.trim();
  const password = document.getElementById('signupPassword').value;

  try {
    const res = await fetch('/api/auth/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Signup failed');
    saveAuth(data);
    showApp(data.user);
    if (typeof toast === 'function') toast(`Welcome, ${data.user.name}! 🎉`);
  } catch (e) {
    setAuthError('signupError', e.message);
  } finally {
    setLoading(btn, false);
  }
}

// ---------- Login ----------
async function doLogin() {
  const btn = document.getElementById('loginSubmit');
  if (!btn.dataset.label) btn.dataset.label = btn.textContent;
  setLoading(btn, true);
  document.getElementById('loginError').classList.add('hidden');

  const email    = document.getElementById('loginEmail').value.trim();
  const password = document.getElementById('loginPassword').value;

  try {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Login failed');
    saveAuth(data);
    showApp(data.user);
    if (typeof toast === 'function') toast(`Welcome back, ${data.user.name}! ✈️`);
  } catch (e) {
    setAuthError('loginError', e.message);
  } finally {
    setLoading(btn, false);
  }
}
// ---------- Forgot Password ----------
function openForgotModal() {
  const loginEmail = document.getElementById('loginEmail').value.trim();
  if (loginEmail) document.getElementById('forgotEmail').value = loginEmail;
  document.getElementById('forgotStep1').classList.remove('hidden');
  document.getElementById('forgotStep2').classList.add('hidden');
  document.getElementById('forgotError').classList.add('hidden');
  document.getElementById('forgotModal').classList.remove('hidden');
  document.getElementById('forgotBackdrop').classList.remove('hidden');
  setTimeout(() => document.getElementById('forgotEmail').focus(), 50);
}

function closeForgotModal() {
  document.getElementById('forgotModal').classList.add('hidden');
  document.getElementById('forgotBackdrop').classList.add('hidden');
  document.getElementById('forgotEmail').value = '';
  document.getElementById('forgotError').classList.add('hidden');
}

async function doForgotPassword() {
  const btn   = document.getElementById('forgotSubmitBtn');
  const email = document.getElementById('forgotEmail').value.trim();
  const errEl = document.getElementById('forgotError');
  errEl.classList.add('hidden');

  if (!email || !/\S+@\S+\.\S+/.test(email)) {
    errEl.textContent = 'Please enter a valid email address.';
    errEl.classList.remove('hidden');
    return;
  }

  btn.disabled    = true;
  btn.textContent = 'Sending…';

  try {
    await fetch('/api/auth/forgot-password', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ email }),
    }).catch(() => {});
    document.getElementById('forgotEmailSent').textContent = email;
    document.getElementById('forgotStep1').classList.add('hidden');
    document.getElementById('forgotStep2').classList.remove('hidden');
  } finally {
    btn.disabled    = false;
    btn.textContent = 'Send Reset Link';
  }
}
// ---------- Logout ----------
function doLogout() {
  clearAuth();
  showAuthGate();
  if (typeof toast === 'function') toast('Signed out. See you soon! 👋');
}

// ---------- Boot ----------
document.addEventListener('DOMContentLoaded', () => {
  // Wire buttons
  document.getElementById('loginSubmit').addEventListener('click', doLogin);
  document.getElementById('signupSubmit').addEventListener('click', doSignup);
  document.getElementById('logoutBtn').addEventListener('click', doLogout);
  document.getElementById('openLoginBtn').addEventListener('click', () => switchTab('login'));
  document.getElementById('openSignupBtn').addEventListener('click', () => switchTab('signup'));
  document.getElementById('toSignup').addEventListener('click', (e) => { e.preventDefault(); switchTab('signup'); });
   document.getElementById('toLogin').addEventListener('click', (e) => { e.preventDefault(); switchTab('login'); });

// Forgot password
document.getElementById('forgotPasswordLink').addEventListener('click', (e) => { e.preventDefault(); openForgotModal(); });
document.getElementById('forgotPasswordLinkSignup').addEventListener('click', (e) => { e.preventDefault(); openForgotModal(); });
document.getElementById('forgotClose').addEventListener('click', closeForgotModal);
document.getElementById('forgotCancelBtn').addEventListener('click', closeForgotModal);
document.getElementById('forgotBackdrop').addEventListener('click', closeForgotModal);
document.getElementById('forgotSubmitBtn').addEventListener('click', doForgotPassword);
document.getElementById('forgotDoneBtn').addEventListener('click', () => { closeForgotModal(); switchTab('login'); });
document.getElementById('forgotResendLink').addEventListener('click', (e) => { e.preventDefault(); document.getElementById('forgotStep2').classList.add('hidden'); document.getElementById('forgotStep1').classList.remove('hidden'); });
document.getElementById('forgotEmail').addEventListener('keydown', (e) => { if (e.key === 'Enter') doForgotPassword(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeForgotModal(); });

  // Enter key support
  document.getElementById('loginPassword').addEventListener('keydown', (e) => { if (e.key === 'Enter') doLogin(); });
  document.getElementById('signupPassword').addEventListener('keydown', (e) => { if (e.key === 'Enter') doSignup(); });

  // Restore session
  const saved = loadAuth();
  if (saved && saved.token && saved.user) {
    // Verify token is still valid
    fetch('/api/auth/me', { headers: { Authorization: `Bearer ${saved.token}` } })
      .then(r => r.json())
      .then(d => {
        if (d.user) showApp(d.user);
        else { clearAuth(); showAuthGate(); }
      })
      .catch(() => showAuthGate());
  } else {
    showAuthGate();
  }
});
