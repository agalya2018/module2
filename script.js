// ── USER STORAGE ──
const USERS_KEY = 'wanderlust_users';

function getUsers() {
  return JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
}

function saveUser(user) {
  const users = getUsers();
  users.push(user);
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function userExists(email) {
  return getUsers().some(u => u.email.toLowerCase() === email.toLowerCase());
}

function getUser(email) {
  return getUsers().find(u => u.email.toLowerCase() === email.toLowerCase());
}

// ── HELPERS ──
function setFieldState(input, errorEl, isValid, message = '') {
  input.classList.remove('valid', 'invalid');
  input.classList.add(isValid ? 'valid' : 'invalid');
  if (errorEl) {
    errorEl.textContent = message;
    errorEl.classList.toggle('show', !isValid && message !== '');
  }
  return isValid;
}

function clearField(input, errorEl) {
  input.classList.remove('valid', 'invalid');
  if (errorEl) errorEl.classList.remove('show');
}

// ── VALIDATORS ──
const validate = {
  fullName(val) {
    if (!val) return 'Full name is required.';
    if (val.trim().length < 3) return 'Name must be at least 3 characters.';
    return '';
  },
  email(val) {
    if (!val) return 'Email is required.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) return 'Enter a valid email (e.g. example@mail.com).';
    return '';
  },
  phone(val) {
    if (!val) return 'Phone number is required.';
    if (!/^\d{10}$/.test(val)) return 'Phone must be exactly 10 digits.';
    return '';
  },
  city(val) {
    if (!val) return 'City is required.';
    if (!/^[A-Za-z\s]+$/.test(val)) return 'City must contain only alphabets.';
    return '';
  },
  password(val) {
    if (!val) return 'Password is required.';
    if (val.length < 8) return 'Password must be at least 8 characters.';
    if (!/[a-zA-Z]/.test(val)) return 'Password must contain letters.';
    if (!/[0-9]/.test(val)) return 'Password must contain at least one number.';
    return '';
  },
  confirmPassword(val, pw) {
    if (!val) return 'Please confirm your password.';
    if (val !== pw) return 'Passwords do not match.';
    return '';
  }
};

// ── PASSWORD TOGGLE ──
function initPasswordToggles() {
  document.querySelectorAll('.toggle-pw').forEach(btn => {
    btn.addEventListener('click', () => {
      const targetId = btn.dataset.target;
      const input = document.getElementById(targetId);
      const isHidden = input.type === 'password';
      input.type = isHidden ? 'text' : 'password';
      btn.textContent = isHidden ? '🙈' : '👁️';
    });
  });
}

// ── SIGNUP LOGIC ──
function initSignup() {
  const form = document.getElementById('signupForm');
  if (!form) return;

  initPasswordToggles();

  const fields = {
    fullName:        { el: document.getElementById('fullName'),        err: document.getElementById('err-fullName') },
    email:           { el: document.getElementById('email'),           err: document.getElementById('err-email') },
    phone:           { el: document.getElementById('phone'),           err: document.getElementById('err-phone') },
    city:            { el: document.getElementById('city'),            err: document.getElementById('err-city') },
    password:        { el: document.getElementById('password'),        err: document.getElementById('err-password') },
    confirmPassword: { el: document.getElementById('confirmPassword'), err: document.getElementById('err-confirmPassword') },
  };

  // Live validation
  fields.fullName.el.addEventListener('input', () => {
    const msg = validate.fullName(fields.fullName.el.value.trim());
    setFieldState(fields.fullName.el, fields.fullName.err, !msg, msg);
  });
  fields.email.el.addEventListener('input', () => {
    const msg = validate.email(fields.email.el.value.trim());
    setFieldState(fields.email.el, fields.email.err, !msg, msg);
  });
  fields.phone.el.addEventListener('input', () => {
    const msg = validate.phone(fields.phone.el.value.trim());
    setFieldState(fields.phone.el, fields.phone.err, !msg, msg);
  });
  fields.city.el.addEventListener('input', () => {
    const msg = validate.city(fields.city.el.value.trim());
    setFieldState(fields.city.el, fields.city.err, !msg, msg);
  });
  fields.password.el.addEventListener('input', () => {
    const msg = validate.password(fields.password.el.value);
    setFieldState(fields.password.el, fields.password.err, !msg, msg);
    // re-check confirm
    if (fields.confirmPassword.el.value) {
      const cmsg = validate.confirmPassword(fields.confirmPassword.el.value, fields.password.el.value);
      setFieldState(fields.confirmPassword.el, fields.confirmPassword.err, !cmsg, cmsg);
    }
  });
  fields.confirmPassword.el.addEventListener('input', () => {
    const cmsg = validate.confirmPassword(fields.confirmPassword.el.value, fields.password.el.value);
    setFieldState(fields.confirmPassword.el, fields.confirmPassword.err, !cmsg, cmsg);
  });

  form.addEventListener('submit', e => {
    e.preventDefault();

    const vals = {
      fullName:        fields.fullName.el.value.trim(),
      email:           fields.email.el.value.trim(),
      phone:           fields.phone.el.value.trim(),
      city:            fields.city.el.value.trim(),
      password:        fields.password.el.value,
      confirmPassword: fields.confirmPassword.el.value,
    };

    const errors = {
      fullName:        validate.fullName(vals.fullName),
      email:           validate.email(vals.email),
      phone:           validate.phone(vals.phone),
      city:            validate.city(vals.city),
      password:        validate.password(vals.password),
      confirmPassword: validate.confirmPassword(vals.confirmPassword, vals.password),
    };

    let allValid = true;
    for (const key in errors) {
      const isValid = !errors[key];
      setFieldState(fields[key].el, fields[key].err, isValid, errors[key]);
      if (!isValid) allValid = false;
    }

    if (!allValid) return;

    if (userExists(vals.email)) {
      setFieldState(fields.email.el, fields.email.err, false, 'This email is already registered. Please sign in.');
      return;
    }

    saveUser({ fullName: vals.fullName, email: vals.email, phone: vals.phone, city: vals.city, password: vals.password });

    // Show success overlay
    const overlay = document.getElementById('successOverlay');
    if (overlay) {
      overlay.classList.add('show');
      setTimeout(() => { window.location.href = 'SignIn.html'; }, 2000);
    }
  });
}

// ── SIGNIN LOGIC ──
function initSignin() {
  const form = document.getElementById('signinForm');
  if (!form) return;

  initPasswordToggles();

  const emailEl   = document.getElementById('email');
  const passwordEl = document.getElementById('password');
  const errEmail   = document.getElementById('err-email');
  const errPassword = document.getElementById('err-password');
  const errGeneral = document.getElementById('err-general');

  emailEl.addEventListener('input', () => {
    const msg = validate.email(emailEl.value.trim());
    setFieldState(emailEl, errEmail, !msg, msg);
  });
  passwordEl.addEventListener('input', () => {
    if (!passwordEl.value) {
      setFieldState(passwordEl, errPassword, false, 'Password is required.');
    } else {
      setFieldState(passwordEl, errPassword, true, '');
    }
  });

  form.addEventListener('submit', e => {
    e.preventDefault();
    if (errGeneral) { errGeneral.classList.remove('show'); errGeneral.textContent = ''; }

    const email    = emailEl.value.trim();
    const password = passwordEl.value;

    let allValid = true;

    const emailMsg = validate.email(email);
    if (emailMsg) { setFieldState(emailEl, errEmail, false, emailMsg); allValid = false; }
    else setFieldState(emailEl, errEmail, true, '');

    if (!password) { setFieldState(passwordEl, errPassword, false, 'Password is required.'); allValid = false; }
    else setFieldState(passwordEl, errPassword, true, '');

    if (!allValid) return;

    const user = getUser(email);
    if (!user) {
      if (errGeneral) { errGeneral.textContent = 'No account found with this email. Please sign up first.'; errGeneral.classList.add('show'); }
      setFieldState(emailEl, errEmail, false, '');
      return;
    }

    if (user.password !== password) {
      setFieldState(passwordEl, errPassword, false, 'Incorrect password.');
      return;
    }

    // Authenticated → redirect to travel landing
    localStorage.setItem('logged_user', JSON.stringify(user));
    window.location.href = 'travelapp.html';
  });
}

// ── TRAVEL PAGE ──
function initTravel() {
  const logoutBtn = document.getElementById('logoutBtn');
  if (!logoutBtn) return;

  const user = JSON.parse(localStorage.getItem('logged_user') || 'null');
  const greet = document.getElementById('greetUser');
  if (user && greet) greet.textContent = `Welcome, ${user.fullName.split(' ')[0]}! ✈️`;

  logoutBtn.addEventListener('click', () => {
    localStorage.removeItem('logged_user');
    window.location.href = 'SignIn.html';
  });
}

// ── INIT ──
document.addEventListener('DOMContentLoaded', () => {
  initSignup();
  initSignin();
  initTravel();
});