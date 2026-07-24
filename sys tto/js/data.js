const STORAGE_KEY = 'clinic_system_v2';

function createDefaultData() {
  return {
    users: [
      { id: 'u-admin', role: 'admin', name: 'Admin', username: 'admin', password: 'Admin@123', email: 'admin@clinic.com' },
      { id: 'u-reception', role: 'receptionist', name: 'Receptionist', username: 'reception', password: 'Rec@123', email: 'reception@clinic.com' },
      { id: 'u-doctor', role: 'doctor', name: 'Dr. Awatef', username: 'doctor', password: 'Doc@123', email: 'doctor@clinic.com' }
    ],
    doctors: [
      { id: 'd1', name: 'Dr. Awatef Mohamed', specialty: 'Gynecology & Obstetrics', phone: '+20 100 123 4567', email: 'awatef@clinic.com', username: 'doctor', password: 'Doc@123' }
    ],
    receptionists: [
      { id: 'r1', name: 'Sara Mahmoud', phone: '+20 111 222 3333', email: 'sara@clinic.com', username: 'reception', password: 'Rec@123' }
    ],
    patients: [
      { id: 'p1', name: 'Mona Khaled', phone: '01012345678', email: 'mona@example.com', gender: 'أنثى', dob: '1993-04-12', address: 'القاهرة', notes: 'تاريخ سابق', createdAt: '2026-01-10' },
      { id: 'p2', name: 'Huda Samir', phone: '01123456789', email: 'huda@example.com', gender: 'أنثى', dob: '1998-09-02', address: 'الجيزة', notes: 'تحتاج متابعة', createdAt: '2026-02-15' }
    ],
    services: [
      { id: 's1', name: 'Consultation', price: 350, duration: '30 min', description: 'استشارة أولية شاملة' },
      { id: 's2', name: 'Pregnancy Follow-up', price: 500, duration: '45 min', description: 'متابعة حمل وتقييم أسبوعي' },
      { id: 's3', name: 'Delivery', price: 1800, duration: '2 hrs', description: 'خدمة ولادة وتوجيه ما بعد الولادة' },
      { id: 's4', name: 'Ultrasound', price: 450, duration: '20 min', description: 'موجات صوتية تشخيصية' },
      { id: 's5', name: 'Emergency Visit', price: 700, duration: '30 min', description: 'زيارة طارئة مع تقييم سريع' }
    ],
    appointments: [
      { id: 'a1', patientId: 'p1', patientName: 'Mona Khaled', phone: '01012345678', email: 'mona@example.com', serviceId: 's2', serviceName: 'Pregnancy Follow-up', doctorId: 'd1', doctorName: 'Dr. Awatef Mohamed', date: new Date().toISOString().slice(0,10), time: '10:30', notes: 'متابعة أولية', status: 'approved', paymentStatus: 'paid', paymentMethod: 'Cash', paidAmount: 500, totalAmount: 500, createdAt: new Date().toISOString() },
      { id: 'a2', patientId: 'p2', patientName: 'Huda Samir', phone: '01123456789', email: 'huda@example.com', serviceId: 's4', serviceName: 'Ultrasound', doctorId: 'd1', doctorName: 'Dr. Awatef Mohamed', date: new Date(Date.now() + 86400000).toISOString().slice(0,10), time: '14:00', notes: 'فحص', status: 'pending', paymentStatus: 'unpaid', paymentMethod: 'Cash', paidAmount: 0, totalAmount: 450, createdAt: new Date().toISOString() }
    ],
    settings: { clinicName: 'عيادة الدكتوره عواطف', currency: 'EGP', darkMode: false }
  };
}

function initializeClinicData() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(createDefaultData()));
    return getClinicData();
  }
  return JSON.parse(raw);
}

function getClinicData() {
  return JSON.parse(localStorage.getItem(STORAGE_KEY) || JSON.stringify(createDefaultData()));
}

function saveClinicData(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function getCurrentUser() {
  return JSON.parse(sessionStorage.getItem('clinic_current_user') || 'null');
}

function setCurrentUser(user) {
  sessionStorage.setItem('clinic_current_user', JSON.stringify(user));
}

function clearCurrentUser() {
  sessionStorage.removeItem('clinic_current_user');
}
