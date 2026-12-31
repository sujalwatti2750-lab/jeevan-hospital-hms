/**
 * English translations for Hospital Management System
 */
export const en = {
  // Common
  common: {
    save: 'Save',
    cancel: 'Cancel',
    delete: 'Delete',
    edit: 'Edit',
    add: 'Add',
    yes: 'Yes',
    no: 'No',
    confirm: 'Confirm',
    loading: 'Loading...',
    submit: 'Submit',
    back: 'Back',
    next: 'Next',
    done: 'Done',
  },

  // Navigation
  nav: {
    home: 'Home',
    departments: 'Departments',
    doctors: 'Doctors',
    services: 'Services',
    appointment: 'Appointment',
    callback: 'Callback',
    login: 'Login',
    logout: 'Logout',
  },

  // Hospital info
  hospital: {
    name: 'Jeevan Hospital',
    address: 'Main Road Kondagaon, Near Raipur Naka, Chhattisgarh 494226, India',
    phone1: '7974503182',
    phone2: '9509643085',
    tagline: '24-Hour Medical Facility',
  },

  // Hero section
  hero: {
    title: 'Welcome to Jeevan Hospital',
    subtitle: 'Your health is our priority. 24-hour medical facility in Kondagaon.',
    ctaAppointment: 'Book Appointment',
    ctaCallback: 'Request Callback',
    emergency: 'Emergency Services',
    emergencyPhone1: '+91 7974503182',
    emergencyPhone2: '+91 9509643085',
  },

  // Departments
  departments: {
    title: 'Medical Specialties',
    asthma: 'Asthma',
    hypertension: 'Hypertension',
    diabetes: 'Diabetes',
    cardiology: 'Cardiology',
    nephrology: 'Nephrology',
    epilepsy: 'Epilepsy',
    stroke: 'Stroke',
    dermatology: 'Dermatology',
    orthopedics: 'Orthopedics',
    gastroenterology: 'Gastroenterology',
    migraine: 'Migraine',
    urinary: 'Urinary Care',
    obgyn: 'Obstetrics & Gynaecology',
  },

  // Doctors
  doctors: {
    title: 'Our Doctors',
    opg_nag: 'Dr. O.P. Nag',
    suman_nag: 'Dr. Suman Nag',
  },

  // Services
  services: {
    title: 'Diagnostic Services',
    sonography: 'Sonography (Ultrasound)',
    xray: 'X-Ray',
    ecg: 'ECG',
    pathology: 'Pathology',
    description: 'Advanced diagnostic facilities for accurate diagnosis.',
  },

  // Booking
  booking: {
    title: 'Book Appointment',
    selectDepartment: 'Select Department',
    selectDoctor: 'Select Doctor',
    selectDate: 'Select Date',
    selectTime: 'Select Time Slot',
    patientName: 'Patient Name',
    patientPhone: 'Patient Phone',
    patientAge: 'Patient Age',
    patientGender: 'Patient Gender',
    reason: 'Reason for Visit',
    submitBooking: 'Book Appointment',
    yourToken: 'Your Token Number',
    tokenGenerated: 'Token Generated Successfully',
    pleaseNote: 'Please note your token number and arrive 10 minutes before your appointment.',
  },

  // Callback
  callback: {
    title: 'Request Callback',
    name: 'Your Name',
    phone: 'Your Phone Number',
    message: 'How can we help you?',
    submitCallback: 'Request Callback',
    success: 'Your callback request has been submitted. We will contact you soon.',
  },

  // Queue
  queue: {
    title: 'Waiting Room Queue',
    token: 'Token',
    department: 'Department',
    doctor: 'Doctor',
    status: 'Status',
    position: 'Position',
    pleaseWait: 'Please wait',
    next: 'Next',
    checkingIn: 'Checking In',
    inConsultation: 'In Consultation',
    completed: 'Completed',
  },

  // Login
  login: {
    title: 'Login to Your Account',
    email: 'Email',
    password: 'Password',
    loginButton: 'Login',
    signupButton: 'Create Account',
    selectRole: 'Select Your Role',
    patient: 'Patient',
    reception: 'Reception',
    doctor: 'Doctor',
    lab: 'Lab Technician',
    pharmacy: 'Pharmacist',
    admin: 'Admin',
  },

  // Patient portal
  patient: {
    title: 'Patient Portal',
    myAppointments: 'My Appointments',
    upcoming: 'Upcoming Appointments',
    past: 'Past Appointments',
    currentToken: 'Current Token',
    tokenNumber: 'Token #',
    status: 'Status',
    checkedIn: 'Checked In',
    inConsultation: 'In Consultation',
    completed: 'Completed',
    noShow: 'No Show',
    cancelled: 'Cancelled',
    prescriptions: 'Prescriptions',
    reports: 'Diagnostic Reports',
    myReports: 'My Reports',
    downloadReports: 'Download your diagnostic reports',
    invoices: 'Invoices & Payments',
    myInvoices: 'My Invoices',
    outstanding: 'Outstanding',
    paid: 'Paid',
    viewReceipt: 'View Receipt',
    language: 'Language',
    english: 'English',
    hindi: 'Hindi',
  },

  // Reception
  reception: {
    title: 'Reception Desk',
    dashboard: 'Dashboard',
    appointments: 'Appointments',
    checkIn: 'Check In',
    callNext: 'Call Next Patient',
    markComplete: 'Mark Complete',
    markNoShow: 'Mark No Show',
    queue: 'OPD Queue',
    callbacks: 'Callback Requests',
    pendingCallbacks: 'Pending Callbacks',
    invoices: 'Billing',
    createInvoice: 'Create Invoice',
    dailyStats: 'Daily Statistics',
  },

  // Doctor
  doctor: {
    title: 'Doctor Dashboard',
    myQueue: 'My Patient Queue',
    consultations: 'Active Consultations',
    notes: 'Clinical Notes',
    patientInfo: 'Patient Information',
    symptoms: 'Symptoms',
    diagnosis: 'Diagnosis',
    treatment: 'Treatment Plan',
    prescribe: 'Prescribe Medicines',
    orders: 'Diagnostic Orders',
    createOrder: 'Create Order',
    saveNotes: 'Save Notes',
  },

  // Lab
  lab: {
    title: 'Laboratory Panel',
    orders: 'Pending Orders',
    queue: 'Processing Queue',
    verifyFormF: 'Verify Form F',
    uploadReport: 'Upload Report',
    formFRequired: 'Form F Verification Required',
    formFReference: 'Form F Reference Number',
    saveVerification: 'Save Verification',
    reports: 'Published Reports',
  },

  // Pharmacy
  pharmacy: {
    title: 'Pharmacy Panel',
    prescriptions: 'Prescription Queue',
    active: 'Active Prescriptions',
    dispensed: 'Dispensed',
    markDispensed: 'Mark as Dispensed',
    return: 'Return to Stock',
  },

  // Admin
  admin: {
    title: 'Admin Panel',
    dashboard: 'Dashboard',
    analytics: 'Analytics',
    dailyOpd: 'Daily OPD Count',
    departmentBreakdown: 'Department Breakdown',
    pendingCallbacks: 'Pending Callbacks',
    diagnosticOrders: 'Diagnostic Orders',
    revenue: 'Revenue Summary',
    settings: 'Settings',
    clinicInfo: 'Clinic Information',
    manageDepartments: 'Manage Departments',
    manageDoctors: 'Manage Doctors',
    manageServices: 'Manage Services',
    manageStaff: 'Manage Staff',
    auditLogs: 'Audit Logs',
    system: 'System',
    users: 'Users',
    roles: 'Manage Roles',
  },

  // PC&PNDT Legal Notice
  pcPndt: {
    warning: 'WARNING: Prenatal Sex Determination is Strictly Prohibited',
    warningHi: 'चेतावनी: प्रीनेटल सेक्स डिटर्मिनेशन में कड़ी से मंजूर दी जाती है',
    law: 'As per the PNDT Act, 1994, prenatal sex determination is a cognizable offense.',
    lawHi: 'एस पीएनडीटी एक्ट 1994 के तहत, प्रीनेटल सेक्स डिटर्मिनेशन एक आपातकालीय अपराध है।',
  },

  // Forms
  form: {
    patientDetails: 'Patient Details',
    appointmentDetails: 'Appointment Details',
    doctorDetails: 'Doctor Details',
    serviceDetails: 'Service Details',
    verification: 'Verification',
    formF: 'Form F Details',
    referenceNumber: 'Reference Number',
    verifiedBy: 'Verified By',
    verifyAt: 'Verified At',
  },
}