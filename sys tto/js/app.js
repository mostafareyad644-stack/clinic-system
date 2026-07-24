let currentPage = '';
let currentSection = 'overview';
let pageSize = 6;
let currentPageIndex = 1;

function showToast(message, type = 'success') {
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<strong>${message}</strong>`;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 2500);
}

function getCurrency(value) {
  const settings = getClinicData().settings;
  return `${Number(value || 0).toLocaleString()} ${settings.currency}`;
}

function toggleDarkMode() {
  document.body.classList.toggle('dark');
  const data = getClinicData();
  const enabled = document.body.classList.contains('dark');
  data.settings.darkMode = enabled;
  saveClinicData(data);
  document.querySelectorAll('[data-role="theme-toggle"]').forEach(btn => {
    btn.innerHTML = enabled ? '<i class="fa-solid fa-moon"></i>' : '<i class="fa-solid fa-sun"></i>';
  });
}

function initShared() {
  const data = initializeClinicData();
  if (data.settings.darkMode) document.body.classList.add('dark');
  document.querySelectorAll('[data-role="theme-toggle"]').forEach(btn => {
    btn.onclick = toggleDarkMode;
    btn.innerHTML = data.settings.darkMode ? '<i class="fa-solid fa-moon"></i>' : '<i class="fa-solid fa-sun"></i>';
  });
  // mobile nav toggle
  const mobileBtn = document.querySelector('[data-role="mobile-toggle"]');
  const nav = document.querySelector('.nav-links');
  if (mobileBtn && nav) {
    mobileBtn.onclick = (e) => {
      e.stopPropagation();
      nav.classList.toggle('open');
    };
    nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => nav.classList.remove('open')));
    window.addEventListener('resize', () => { if (window.innerWidth > 700) nav.classList.remove('open'); });
    document.addEventListener('click', (ev) => { if (!nav.contains(ev.target) && !mobileBtn.contains(ev.target)) nav.classList.remove('open'); });
  }

  const sidebarToggle = document.querySelector('[data-role="sidebar-toggle"]');
  const sidebar = document.querySelector('.sidebar');
  if (sidebarToggle && sidebar) {
    sidebarToggle.onclick = (e) => {
      e.stopPropagation();
      sidebar.classList.toggle('open');
    };
    window.addEventListener('resize', () => { if (window.innerWidth > 980) sidebar.classList.remove('open'); });
    document.addEventListener('click', (ev) => { if (!sidebar.contains(ev.target) && !sidebarToggle.contains(ev.target)) sidebar.classList.remove('open'); });
  }
  document.querySelectorAll('.nav-links a').forEach(link => {
    if (link.getAttribute('href') === location.pathname.split('/').pop()) link.classList.add('active');
  });
}

function renderPublicSite() {
  const data = getClinicData();
  const services = data.services;
  const servicesGrid = document.getElementById('servicesGrid');
  if (servicesGrid) {
    servicesGrid.innerHTML = services.map(service => `
      <div class="card service-card">
        <div class="icon-box"><i class="fa-solid fa-stethoscope"></i></div>
        <h3>${service.name}</h3>
        <p class="muted">${service.description}</p>
        <div class="price">${getCurrency(service.price)}</div>
        <div class="list-inline" style="margin-top:.8rem">
          <span>${service.duration}</span>
        </div>
      </div>
    `).join('');
  }

  const pricingGrid = document.getElementById('pricingGrid');
  if (pricingGrid) {
    pricingGrid.innerHTML = services.map((service, index) => `
      <div class="card pricing-card ${index === 1 ? 'featured' : ''}">
        <h3>${service.name}</h3>
        <p class="muted">${service.description}</p>
        <div class="value" style="font-size:2rem;font-weight:800;color:var(--primary)">${getCurrency(service.price)}</div>
        <div class="small muted">المدة: ${service.duration}</div>
      </div>
    `).join('');
  }

  const doctorInfo = document.getElementById('doctorInfo');
  if (doctorInfo) {
    const doctor = data.doctors[0];
    doctorInfo.innerHTML = `
      <div class="card">
        <h3>${doctor.name}</h3>
        <p class="muted">${doctor.specialty}</p>
        <p><strong>الهاتف:</strong> ${doctor.phone}</p>
        <p><strong>البريد:</strong> ${doctor.email}</p>
      </div>
    `;
  }

  const appointmentForm = document.getElementById('appointmentForm');
  if (appointmentForm) {
    const serviceSelect = document.getElementById('serviceSelect');
    const doctorSelect = document.getElementById('doctorSelect');
    if (serviceSelect) serviceSelect.innerHTML = data.services.map(s => `<option value="${s.id}">${s.name} — ${getCurrency(s.price)}</option>`).join('');
    if (doctorSelect) doctorSelect.innerHTML = data.doctors.map(d => `<option value="${d.id}">${d.name}</option>`).join('');

    appointmentForm.onsubmit = (e) => {
      e.preventDefault();
      const appointment = {
        id: `a${Date.now()}`,
        patientName: appointmentForm.patientName.value.trim(),
        phone: appointmentForm.phone.value.trim(),
        email: '',
        serviceId: serviceSelect.value,
        serviceName: data.services.find(s => s.id === serviceSelect.value)?.name || '',
        doctorId: doctorSelect.value,
        doctorName: data.doctors.find(d => d.id === doctorSelect.value)?.name || '',
        date: appointmentForm.date.value,
        time: appointmentForm.time.value,
        notes: appointmentForm.notes.value.trim(),
        status: 'pending',
        paymentStatus: 'unpaid',
        paymentMethod: 'Cash',
        paidAmount: 0,
        totalAmount: data.services.find(s => s.id === serviceSelect.value)?.price || 0,
        createdAt: new Date().toISOString()
      };

      const exists = data.appointments.some(a => a.doctorId === appointment.doctorId && a.date === appointment.date && a.time === appointment.time);
      if (exists) {
        showToast('هذا الموعد غير متاح حاليًا، يرجى اختيار وقت آخر', 'error');
        return;
      }

      data.appointments.unshift(appointment);
      data.patients.push({ id: `p${Date.now()}`, name: appointment.patientName, phone: appointment.phone, email: appointment.email, gender: 'غير محدد', dob: '', address: '', notes: appointment.notes, createdAt: new Date().toISOString() });
      saveClinicData(data);
      appointmentForm.reset();
      showToast('تم تسجيل الحجز بنجاح وسنراجع الطلب قريبًا', 'success');
    };
  }
}

function validateLogin(username, password) {
  const data = getClinicData();
  const normalizedUsername = username.trim().toLowerCase() === 'receptionist' ? 'reception' : username.trim().toLowerCase();
  return data.users.find(u => u.username.toLowerCase() === normalizedUsername && u.password === password) || null;
}

function renderLoginPage() {
  const loginForm = document.getElementById('loginForm');
  if (!loginForm) return;
  const roleCards = document.querySelectorAll('.role-card');
  let selectedRole = 'admin';
  roleCards.forEach(card => {
    card.onclick = () => {
      roleCards.forEach(c => c.classList.remove('active'));
      card.classList.add('active');
      selectedRole = card.dataset.role;
    };
  });

  loginForm.onsubmit = (e) => {
    e.preventDefault();
    const user = validateLogin(loginForm.username.value.trim(), loginForm.password.value);
    if (!user) {
      showToast('بيانات الدخول غير صحيحة', 'error');
      return;
    }
    if (user.role !== selectedRole) {
      selectedRole = user.role;
      roleCards.forEach(c => c.classList.toggle('active', c.dataset.role === user.role));
    }
    setCurrentUser(user);
    showToast('تم تسجيل الدخول بنجاح', 'success');
    setTimeout(() => location.href = `${user.role}.html`, 800);
  };
}

function getRoleTitle(role) {
  const titles = { admin: 'لوحة الإدارة', receptionist: 'لوحة الاستقبال', doctor: 'لوحة الطبيب' };
  return titles[role] || 'لوحة المستخدم';
}

function renderDashboardHeader(role) {
  const user = getCurrentUser();
  const welcome = document.getElementById('welcomeUser');
  const roleBadge = document.getElementById('roleBadge');
  if (welcome) welcome.textContent = `مرحبًا ${user?.name || 'المستخدم'}`;
  if (roleBadge) roleBadge.textContent = getRoleTitle(role);
}

function logout() {
  clearCurrentUser();
  location.href = 'login.html';
}

function renderAdminDashboard() {
  const data = getClinicData();
  renderDashboardHeader('admin');
  const current = document.getElementById('dashboardContent');
  if (!current) return;
  const navButtons = document.querySelectorAll('.sidebar-nav button');
  navButtons.forEach(btn => btn.onclick = () => {
    navButtons.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentSection = btn.dataset.section;
    renderAdminDashboard();
  });

  const stats = [
    ['إجمالي المرضى', data.patients.length],
    ['الحجوزات اليوم', data.appointments.filter(a => a.date === new Date().toISOString().slice(0,10)).length],
    ['القادمة', data.appointments.filter(a => a.status !== 'cancelled' && a.status !== 'completed').length],
    ['الدخل اليوم', getCurrency(data.appointments.filter(a => a.date === new Date().toISOString().slice(0,10)).reduce((sum, a) => sum + (a.paymentStatus === 'paid' ? a.paidAmount : 0), 0))]
  ];
  document.getElementById('statsGrid').innerHTML = stats.map(([label, value]) => `
    <div class="stat-card">
      <div class="label">${label}</div>
      <div class="value">${value}</div>
    </div>
  `).join('');

  if (currentSection === 'overview') {
    current.innerHTML = `
      <div class="content-grid">
        <div class="table-card">
          <h3>أحدث الحجوزات</h3>
          <table>
            <thead><tr><th>المريض</th><th>الخدمة</th><th>التاريخ</th><th>الحالة</th></tr></thead>
            <tbody>${data.appointments.slice(0, 5).map(a => `<tr><td>${a.patientName}</td><td>${a.serviceName}</td><td>${a.date}</td><td><span class="badge-status badge-${a.status}">${a.status}</span></td></tr>`).join('')}</tbody>
          </table>
        </div>
        <div class="panel-card" style="padding:1rem">
          <h3>التقارير السريعة</h3>
          <div class="chart-box"><canvas id="adminChart"></canvas></div>
        </div>
      </div>
    `;
    setTimeout(() => renderChart('adminChart', data), 50);
    return;
  }

  if (currentSection === 'doctors') {
    current.innerHTML = `
      <div class="table-card">
        <h3>الأطباء</h3>
        <table><thead><tr><th>الاسم</th><th>التخصص</th><th>الهاتف</th><th>البريد</th></tr></thead><tbody>${data.doctors.map(d => `<tr><td>${d.name}</td><td>${d.specialty}</td><td>${d.phone}</td><td>${d.email}</td></tr>`).join('')}</tbody></table>
      </div>`;
    return;
  }

  if (currentSection === 'receptionists') {
    current.innerHTML = `
      <div class="table-card">
        <h3>المستقبلات</h3>
        <table><thead><tr><th>الاسم</th><th>الهاتف</th><th>البريد</th></tr></thead><tbody>${data.receptionists.map(r => `<tr><td>${r.name}</td><td>${r.phone}</td><td>${r.email}</td></tr>`).join('')}</tbody></table>
      </div>`;
    return;
  }

  if (currentSection === 'patients') {
    current.innerHTML = `
      <div class="table-card">
        <h3>المرضى</h3>
        <table><thead><tr><th>الاسم</th><th>الهاتف</th><th>المبلغ المدفوع</th><th>العنوان</th></tr></thead><tbody>${data.patients.map(p => `<tr><td>${p.name}</td><td>${p.phone}</td><td>${getCurrency(p.paidAmount || 0)}</td><td>${p.address}</td></tr>`).join('')}</tbody></table>
      </div>`;
    return;
  }

  if (currentSection === 'appointments') {
    current.innerHTML = `
      <div class="table-card">
        <h3>إدارة الحجوزات</h3>
        <table><thead><tr><th>المريض</th><th>الخدمة</th><th>الطبيب</th><th>التاريخ</th><th>الحالة</th><th>الدفع</th></tr></thead><tbody>${data.appointments.map(a => `<tr><td>${a.patientName}</td><td>${a.serviceName}</td><td>${a.doctorName}</td><td>${a.date} ${a.time}</td><td><span class="badge-status badge-${a.status}">${a.status}</span></td><td><span class="badge-status badge-${a.paymentStatus}">${a.paymentStatus}</span></td></tr>`).join('')}</tbody></table>
      </div>`;
    return;
  }

  if (currentSection === 'services') {
    current.innerHTML = `
      <div class="table-card">
        <h3>الخدمات</h3>
        <table><thead><tr><th>الخدمة</th><th>السعر</th><th>المدة</th><th>الوصف</th></tr></thead><tbody>${data.services.map(s => `<tr><td>${s.name}</td><td>${getCurrency(s.price)}</td><td>${s.duration}</td><td>${s.description}</td></tr>`).join('')}</tbody></table>
      </div>`;
    return;
  }

  if (currentSection === 'reports') {
    current.innerHTML = `
      <div class="content-grid">
        <div class="card"><h3>إيرادات الشهر</h3><div class="chart-box"><canvas id="revenueChart"></canvas></div></div>
        <div class="card"><h3>خدمات مكررة</h3><div class="chart-box"><canvas id="serviceChart"></canvas></div></div>
      </div>`;
    setTimeout(() => {
      renderChart('revenueChart', data, 'revenue');
      renderChart('serviceChart', data, 'services');
    }, 50);
    return;
  }

  current.innerHTML = '<div class="card"><h3>الإعدادات</h3><p class="muted">يمكنك توسيع هذه المنطقة لاحقًا لإدارة الإعدادات المتقدمة.</p></div>';
}

function renderReceptionistDashboard() {
  const data = getClinicData();
  renderDashboardHeader('receptionist');
  const current = document.getElementById('dashboardContent');
  if (!current) return;
  const navButtons = document.querySelectorAll('.sidebar-nav button');
  navButtons.forEach(btn => btn.onclick = () => {
    navButtons.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentSection = btn.dataset.section;
    renderReceptionistDashboard();
  });

  const stats = [
    ['الموعد اليوم', data.appointments.filter(a => a.date === new Date().toISOString().slice(0,10)).length],
    ['المرضى', data.patients.length],
    ['الإيراد اليوم', getCurrency(data.appointments.filter(a => a.date === new Date().toISOString().slice(0,10)).reduce((sum, a) => sum + (a.paymentStatus === 'paid' ? a.paidAmount : 0), 0))],
    ['المعلقة', data.appointments.filter(a => a.paymentStatus === 'unpaid').length]
  ];
  document.getElementById('statsGrid').innerHTML = stats.map(([label, value]) => `
    <div class="stat-card"><div class="label">${label}</div><div class="value">${value}</div></div>
  `).join('');

  if (currentSection === 'overview') {
    current.innerHTML = `
      <div class="content-grid">
        <div class="table-card"><h3>جدول اليوم</h3><table><thead><tr><th>المريض</th><th>الوقت</th><th>الخدمة</th><th>الحالة</th></tr></thead><tbody>${data.appointments.filter(a => a.date === new Date().toISOString().slice(0,10)).map(a => `<tr><td>${a.patientName}</td><td>${a.time}</td><td>${a.serviceName}</td><td><span class="badge-status badge-${a.status}">${a.status}</span></td></tr>`).join('')}</tbody></table></div>
        <div class="panel-card" style="padding:1rem"><h3>إضافة مريض</h3><form id="patientForm" class="form-grid"><input name="name" placeholder="اسم المريض" required><input name="phone" placeholder="الهاتف" required><input name="paidAmount" type="number" min="0" step="0.01" placeholder="المبلغ المدفوع" required><button class="btn btn-primary" type="submit">حفظ</button></form></div>
      </div>`;
    document.getElementById('patientForm').onsubmit = (e) => {
      e.preventDefault();
      const form = e.target;
      const paidAmount = Number(form.paidAmount.value) || 0;
      data.patients.push({ id: `p${Date.now()}`, name: form.name.value.trim(), phone: form.phone.value.trim(), email: '', gender: 'غير محدد', dob: '', address: '', notes: '', paidAmount, createdAt: new Date().toISOString() });
      saveClinicData(data);
      form.reset();
      showToast('تمت إضافة المريض بنجاح', 'success');
      renderReceptionistDashboard();
    };
    return;
  }

  if (currentSection === 'appointments') {
    current.innerHTML = `
      <div class="table-card">
        <h3>إدارة الحجوزات</h3>
        <table><thead><tr><th>المريض</th><th>الخدمة</th><th>الطبيب</th><th>التاريخ</th><th>الوقت</th><th>الدفع</th></tr></thead><tbody>${data.appointments.map(a => `<tr><td>${a.patientName}</td><td>${a.serviceName}</td><td>${a.doctorName}</td><td>${a.date}</td><td>${a.time}</td><td><span class="badge-status badge-${a.paymentStatus}">${a.paymentStatus}</span></td></tr>`).join('')}</tbody></table>
      </div>`;
    return;
  }

  current.innerHTML = '<div class="card"><h3>المدفوعات</h3><p class="muted">يمكنك إضافة سجل الدفع والرخصة للمرضى هنا.</p></div>';
}

function renderDoctorDashboard() {
  const data = getClinicData();
  renderDashboardHeader('doctor');
  const current = document.getElementById('dashboardContent');
  if (!current) return;
  const navButtons = document.querySelectorAll('.sidebar-nav button');
  navButtons.forEach(btn => btn.onclick = () => {
    navButtons.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentSection = btn.dataset.section;
    renderDoctorDashboard();
  });

  const today = new Date().toISOString().slice(0,10);
  const stats = [
    ['اليوم', data.appointments.filter(a => a.date === today).length],
    ['القادمة', data.appointments.filter(a => a.status !== 'cancelled' && a.status !== 'completed').length],
    ['المكتملة', data.appointments.filter(a => a.status === 'completed').length],
    ['المؤجلة', data.appointments.filter(a => a.status === 'cancelled').length]
  ];
  document.getElementById('statsGrid').innerHTML = stats.map(([label, value]) => `
    <div class="stat-card"><div class="label">${label}</div><div class="value">${value}</div></div>
  `).join('');

  if (currentSection === 'overview') {
    current.innerHTML = `
      <div class="table-card">
        <h3>حجوزات اليوم</h3>
        <table><thead><tr><th>المريض</th><th>الوقت</th><th>الخدمة</th><th>الملاحظات</th><th>الإجراء</th></tr></thead><tbody>${data.appointments.filter(a => a.date === today).map(a => `<tr><td>${a.patientName}</td><td>${a.time}</td><td>${a.serviceName}</td><td>${a.notes}</td><td><button class="btn btn-sm btn-outline" data-action="complete" data-id="${a.id}">إكمال</button></td></tr>`).join('')}</tbody></table>
      </div>`;
    current.querySelectorAll('[data-action="complete"]').forEach(btn => btn.onclick = () => {
      const id = btn.dataset.id;
      data.appointments = data.appointments.map(a => a.id === id ? { ...a, status: 'completed' } : a);
      saveClinicData(data);
      showToast('تم إكمال الموعد', 'success');
      renderDoctorDashboard();
    });
    return;
  }

  if (currentSection === 'patients') {
    current.innerHTML = `
      <div class="table-card">
        <h3>ملفات المرضى</h3>
        <table><thead><tr><th>الاسم</th><th>الهاتف</th><th>البريد</th><th>ملاحظات</th></tr></thead><tbody>${data.patients.map(p => `<tr><td>${p.name}</td><td>${p.phone}</td><td>${p.email}</td><td>${p.notes}</td></tr>`).join('')}</tbody></table>
      </div>`;
    return;
  }

  current.innerHTML = '<div class="card"><h3>الملاحظات والتشخيص</h3><p class="muted">يمكنك إضافة تشخيصات ووصفات هنا لاحقًا.</p></div>';
}

function renderChart(canvasId, data, type = 'revenue') {
  const canvas = document.getElementById(canvasId);
  if (!canvas || typeof Chart === 'undefined') return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
  const values = [3500, 4200, 4100, 5600, 5200, 6100];
  const serviceNames = data.services.map(s => s.name);
  const serviceValues = data.services.map(s => s.price);

  const chartConfig = type === 'services' ? {
    type: 'doughnut',
    data: { labels: serviceNames, datasets: [{ data: serviceValues, backgroundColor: ['#0f4c81', '#61b0f2', '#2ecb7f', '#ffb946', '#ff5f6d'] }] },
    options: { responsive:true, maintainAspectRatio:false }
  } : {
    type: 'bar',
    data: { labels: months, datasets: [{ label: 'Revenue', data: values, backgroundColor: ['#0f4c81', '#1d73c6', '#61b0f2', '#2ecb7f', '#ffb946', '#ff5f6d'] }] },
    options: { responsive:true, maintainAspectRatio:false }
  };

  new Chart(ctx, chartConfig);
}

function renderPage() {
  const path = window.location.pathname.split('/').pop() || 'index.html';
  currentPage = path;
  initShared();

  if (path === 'index.html' || path === '' || path === 'about.html' || path === 'services.html' || path === 'contact.html' || path === 'appointment.html') {
    renderPublicSite();
    return;
  }

  const currentUser = getCurrentUser();
  if (path === 'login.html') {
    renderLoginPage();
    return;
  }

  if (!currentUser) {
    location.href = 'login.html';
    return;
  }

  if (path === 'admin.html') {
    renderAdminDashboard();
    return;
  }
  if (path === 'receptionist.html') {
    renderReceptionistDashboard();
    return;
  }
  if (path === 'doctor.html') {
    renderDoctorDashboard();
    return;
  }
}

function initPage() {
  initializeClinicData();
  renderPage();
  document.getElementById('logoutBtn')?.addEventListener('click', logout);
}

document.addEventListener('DOMContentLoaded', initPage);
