const STORAGE_KEY = 'clinicAppointments';
const CONTACT_KEY = 'clinicContactMessages';
const AUTH_KEY = 'clinicAdminAuth';
const ADMIN_USERNAME = 'doctor';
const ADMIN_PASSWORD = 'Dr@2026Clinic';
const ADMIN_PASSWORD_HASH = '8f7d5f0de7fe3e0b6db3d8e9f6f7b4b4c8f7a0d8f4f2b4f6d85e165835c69a5';

function showToast(message, type = 'success') {
    const container = document.getElementById('toastContainer');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast align-items-center text-bg-${type === 'error' ? 'danger' : 'success'} border-0 show`;
    toast.setAttribute('role', 'alert');
    toast.innerHTML = `
        <div class="d-flex">
            <div class="toast-body">${message}</div>
            <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
        </div>
    `;

    container.appendChild(toast);
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    }, 2600);
}

function validateEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function escapeHtml(value) {
    return String(value ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function getAppointments() {
    if (!localStorage.getItem(STORAGE_KEY)) {
        const seedAppointments = [
            {
                id: 'seed-1',
                patientName: 'سارة علي',
                phone: '01012345678',
                email: 'sara@example.com',
                service: 'الحمل والتوليد',
                date: getTodayKey(),
                time: '10:00',
                notes: 'متابعة أولية',
                status: 'approved',
                createdAt: new Date().toISOString()
            },
            {
                id: 'seed-2',
                patientName: 'مريم حسن',
                phone: '01123456789',
                email: 'mariam@example.com',
                service: 'الفحوصات التشخيصية',
                date: getTodayKey(new Date(Date.now() + 86400000)),
                time: '14:30',
                notes: 'موجات صوتية',
                status: 'pending',
                createdAt: new Date().toISOString()
            },
            {
                id: 'seed-3',
                patientName: 'نورا أحمد',
                phone: '01234567890',
                email: 'nora@example.com',
                service: 'أمراض النساء',
                date: getTodayKey(new Date(Date.now() - 86400000)),
                time: '16:00',
                notes: 'متابعة بعد العلاج',
                status: 'completed',
                createdAt: new Date().toISOString()
            }
        ];
        localStorage.setItem(STORAGE_KEY, JSON.stringify(seedAppointments));
    }

    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
}

function saveAppointments(appointments) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(appointments));
}

function setActiveLink() {
    const path = window.location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.nav-link').forEach(link => {
        const href = link.getAttribute('href');
        if (href && path.includes(href)) {
            link.classList.add('active');
        }
    });
}

function setupContactForm() {
    const form = document.getElementById('contactForm');
    if (!form) return;

    form.addEventListener('submit', (event) => {
        event.preventDefault();
        const data = new FormData(form);
        const name = data.get('name')?.toString().trim() || '';
        const email = data.get('email')?.toString().trim() || '';
        const message = data.get('message')?.toString().trim() || '';

        if (!name || !validateEmail(email) || message.length < 8) {
            showToast('يرجى إدخال بيانات صحيحة قبل الإرسال', 'error');
            return;
        }

        const contacts = JSON.parse(localStorage.getItem(CONTACT_KEY) || '[]');
        contacts.push({ name, email, message, createdAt: new Date().toISOString() });
        localStorage.setItem(CONTACT_KEY, JSON.stringify(contacts));
        form.reset();
        showToast('تم استلام رسالتك بنجاح وسيتم التواصل معك قريبًا.');
    });
}

function setupAppointmentForm() {
    const form = document.getElementById('appointmentForm');
    if (!form) return;

    form.addEventListener('submit', (event) => {
        event.preventDefault();
        const data = new FormData(form);
        const appointment = {
            id: crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`,
            patientName: data.get('patientName')?.toString().trim() || '',
            phone: data.get('phone')?.toString().trim() || '',
            email: data.get('email')?.toString().trim() || '',
            service: data.get('service')?.toString().trim() || '',
            date: data.get('date')?.toString() || '',
            time: data.get('time')?.toString() || '',
            notes: data.get('notes')?.toString().trim() || '',
            status: 'pending',
            createdAt: new Date().toISOString()
        };

        if (!appointment.patientName || appointment.phone.length < 10 || !validateEmail(appointment.email) || !appointment.service || !appointment.date || !appointment.time) {
            showToast('يرجى إدخال جميع البيانات المطلوبة بشكل صحيح', 'error');
            return;
        }

        const appointments = getAppointments();
        appointments.push(appointment);
        saveAppointments(appointments);
        form.reset();
        showToast('تم تسجيل الحجز بنجاح وسيتم تأكيده من قبل الفريق الطبي.');
    });
}

function getTodayKey(date = new Date()) {
    const d = new Date(date);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function formatDate(value) {
    if (!value) return '—';
    return new Date(value).toLocaleDateString('ar-EG', { year: 'numeric', month: 'short', day: 'numeric' });
}

function statusLabel(status) {
    const map = {
        pending: 'قيد الانتظار',
        approved: 'موافق عليه',
        rejected: 'مرفوض',
        completed: 'مكتمل'
    };
    return map[status] || 'قيد الانتظار';
}

async function hashText(value) {
    const encoder = new TextEncoder();
    const data = encoder.encode(value);
    const digest = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(digest)).map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

async function verifyAdminCredentials(username, password) {
    if (username !== ADMIN_USERNAME) return false;
    const hashedPassword = await hashText(password);
    return hashedPassword === ADMIN_PASSWORD_HASH;
}

function renderDashboard() {
    const appointments = getAppointments();
    const searchInput = document.getElementById('searchInput');
    const statusFilter = document.getElementById('statusFilter');
    const searchTerm = (searchInput?.value || '').trim().toLowerCase();
    const selectedStatus = statusFilter?.value || 'all';
    const filtered = appointments.filter((appointment) => {
        const haystack = `${appointment.patientName} ${appointment.phone} ${appointment.service} ${appointment.notes}`.toLowerCase();
        const matchesSearch = haystack.includes(searchTerm);
        const matchesStatus = selectedStatus === 'all' || appointment.status === selectedStatus;
        return matchesSearch && matchesStatus;
    });

    const todayKey = getTodayKey();
    document.getElementById('totalCount').textContent = appointments.length;
    document.getElementById('todayCount').textContent = appointments.filter((item) => item.date === todayKey).length;
    document.getElementById('upcomingCount').textContent = appointments.filter((item) => item.status !== 'completed' && item.date >= todayKey).length;
    document.getElementById('completedCount').textContent = appointments.filter((item) => item.status === 'completed').length;

    const tbody = document.getElementById('appointmentsTableBody');
    if (!tbody) return;

    if (!filtered.length) {
        tbody.innerHTML = '<tr><td colspan="8" class="text-center py-4 text-muted">لا توجد حجوزات تطابق البحث.</td></tr>';
        return;
    }

    tbody.innerHTML = filtered.map((appointment) => `
        <tr>
            <td>${escapeHtml(appointment.patientName)}</td>
            <td>${escapeHtml(appointment.phone)}</td>
            <td>${escapeHtml(formatDate(appointment.date))}</td>
            <td>${escapeHtml(appointment.time)}</td>
            <td>${escapeHtml(appointment.service)}</td>
            <td>${escapeHtml(appointment.notes || '—')}</td>
            <td><span class="status-badge status-${appointment.status}">${escapeHtml(statusLabel(appointment.status))}</span></td>
            <td>
                <div class="btn-group btn-group-sm" role="group">
                    <button class="btn btn-outline-success btn-sm" data-action="approve" data-id="${appointment.id}">موافق</button>
                    <button class="btn btn-outline-warning btn-sm" data-action="reject" data-id="${appointment.id}">رفض</button>
                    <button class="btn btn-outline-primary btn-sm" data-action="complete" data-id="${appointment.id}">تم</button>
                    <button class="btn btn-outline-secondary btn-sm" data-action="edit" data-id="${appointment.id}">تعديل</button>
                    <button class="btn btn-outline-danger btn-sm" data-action="delete" data-id="${appointment.id}">حذف</button>
                </div>
            </td>
        </tr>
    `).join('');
}

function updateAppointmentStatus(id, status) {
    const appointments = getAppointments();
    const target = appointments.find((item) => item.id === id);
    if (!target) return false;

    target.status = status;
    saveAppointments(appointments);
    renderDashboard();
    return true;
}

function deleteAppointment(id) {
    const appointments = getAppointments().filter((item) => item.id !== id);
    saveAppointments(appointments);
    renderDashboard();
}

function openEditModal(appointment) {
    const modal = document.createElement('div');
    modal.className = 'custom-modal';
    modal.innerHTML = `
        <div class="custom-modal-dialog">
            <div class="custom-modal-content">
                <div class="d-flex justify-content-between align-items-center mb-3">
                    <h5 class="mb-0">تعديل الحجز</h5>
                    <button class="btn-close" type="button" data-role="close"></button>
                </div>
                <form id="editAppointmentForm">
                    <div class="row g-3">
                        <div class="col-md-6"><label class="form-label">الاسم</label><input class="form-control" name="patientName" value="${escapeHtml(appointment.patientName)}" required></div>
                        <div class="col-md-6"><label class="form-label">الهاتف</label><input class="form-control" name="phone" value="${escapeHtml(appointment.phone)}" required></div>
                        <div class="col-md-6"><label class="form-label">البريد</label><input class="form-control" name="email" value="${escapeHtml(appointment.email)}"></div>
                        <div class="col-md-6"><label class="form-label">الخدمة</label><select class="form-select" name="service"><option value="الحمل والتوليد" ${appointment.service === 'الحمل والتوليد' ? 'selected' : ''}>الحمل والتوليد</option><option value="الفحوصات التشخيصية" ${appointment.service === 'الفحوصات التشخيصية' ? 'selected' : ''}>الفحوصات التشخيصية</option><option value="أمراض النساء" ${appointment.service === 'أمراض النساء' ? 'selected' : ''}>أمراض النساء</option><option value="الخصوبة والعقم" ${appointment.service === 'الخصوبة والعقم' ? 'selected' : ''}>الخصوبة والعقم</option><option value="الاستشارات الإلكترونية" ${appointment.service === 'الاستشارات الإلكترونية' ? 'selected' : ''}>الاستشارات الإلكترونية</option></select></div>
                        <div class="col-md-6"><label class="form-label">التاريخ</label><input class="form-control" type="date" name="date" value="${escapeHtml(appointment.date)}" required></div>
                        <div class="col-md-6"><label class="form-label">الوقت</label><input class="form-control" type="time" name="time" value="${escapeHtml(appointment.time)}" required></div>
                        <div class="col-12"><label class="form-label">ملاحظات</label><textarea class="form-control" name="notes" rows="3">${escapeHtml(appointment.notes || '')}</textarea></div>
                    </div>
                    <div class="d-flex justify-content-end gap-2 mt-4">
                        <button class="btn btn-secondary" type="button" data-role="close">إلغاء</button>
                        <button class="btn btn-primary" type="submit">حفظ التغييرات</button>
                    </div>
                </form>
            </div>
        </div>
    `;

    document.body.appendChild(modal);

    modal.addEventListener('click', (event) => {
        if (event.target === modal || event.target.getAttribute('data-role') === 'close') {
            modal.remove();
        }
    });

    modal.querySelector('#editAppointmentForm')?.addEventListener('submit', (event) => {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        const appointments = getAppointments();
        const target = appointments.find((item) => item.id === appointment.id);
        if (!target) return;

        target.patientName = formData.get('patientName')?.toString().trim() || '';
        target.phone = formData.get('phone')?.toString().trim() || '';
        target.email = formData.get('email')?.toString().trim() || '';
        target.service = formData.get('service')?.toString() || '';
        target.date = formData.get('date')?.toString() || '';
        target.time = formData.get('time')?.toString() || '';
        target.notes = formData.get('notes')?.toString().trim() || '';

        saveAppointments(appointments);
        modal.remove();
        renderDashboard();
        showToast('تم تعديل الحجز بنجاح.');
    });
}

function setupAdminDashboard() {
    const loginForm = document.getElementById('loginForm');
    const dashboardSection = document.getElementById('dashboardSection');
    const pageHero = document.querySelector('.page-hero');
    const logoutBtn = document.getElementById('logoutBtn');
    const searchInput = document.getElementById('searchInput');
    const statusFilter = document.getElementById('statusFilter');

    if (!loginForm && !dashboardSection) return;

    const showDashboard = () => {
        if (pageHero) pageHero.classList.add('d-none');
        if (dashboardSection) dashboardSection.classList.remove('d-none');
    };

    const hideDashboard = () => {
        if (pageHero) pageHero.classList.remove('d-none');
        if (dashboardSection) dashboardSection.classList.add('d-none');
    };

    if (localStorage.getItem(AUTH_KEY) === 'true') {
        showDashboard();
    } else {
        hideDashboard();
    }

    loginForm?.addEventListener('submit', async (event) => {
        event.preventDefault();
        const username = document.getElementById('doctorUser')?.value.trim() || '';
        const password = document.getElementById('doctorPass')?.value || '';

        const isValid = await verifyAdminCredentials(username, password);
        if (isValid) {
            localStorage.setItem(AUTH_KEY, 'true');
            showDashboard();
            renderDashboard();
            showToast('تم تسجيل الدخول بنجاح إلى لوحة الطبيب.');
        } else {
            showToast('اسم المستخدم أو كلمة المرور غير صحيحة', 'error');
        }
    });

    logoutBtn?.addEventListener('click', () => {
        localStorage.removeItem(AUTH_KEY);
        hideDashboard();
        showToast('تم تسجيل الخروج بنجاح.', 'success');
    });

    searchInput?.addEventListener('input', renderDashboard);
    statusFilter?.addEventListener('change', renderDashboard);

    document.getElementById('appointmentsTableBody')?.addEventListener('click', (event) => {
        const btn = event.target.closest('button[data-action]');
        if (!btn) return;

        const id = btn.getAttribute('data-id');
        const action = btn.getAttribute('data-action');

        if (action === 'approve') {
            updateAppointmentStatus(id, 'approved');
            showToast('تمت الموافقة على الحجز.');
        } else if (action === 'reject') {
            updateAppointmentStatus(id, 'rejected');
            showToast('تم رفض الحجز.');
        } else if (action === 'complete') {
            updateAppointmentStatus(id, 'completed');
            showToast('تم إكمال الحجز.');
        } else if (action === 'edit') {
            const appointment = getAppointments().find((item) => item.id === id);
            if (appointment) openEditModal(appointment);
        } else if (action === 'delete') {
            deleteAppointment(id);
            showToast('تم حذف الحجز.');
        }
    });
}

function updateYear() {
    const yearEls = document.querySelectorAll('.year');
    const year = new Date().getFullYear();
    yearEls.forEach(el => {
        el.textContent = year;
    });
}

document.addEventListener('DOMContentLoaded', () => {
    setActiveLink();
    setupContactForm();
    setupAppointmentForm();
    setupAdminDashboard();
    updateYear();
});
