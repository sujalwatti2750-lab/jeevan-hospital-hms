-- Hospital Management System - Initial Schema
-- Created: 2026-12-29
-- Description: Jeevan Hospital, Kondagaon, Chhattisgarh

-- Enable pgcrypto for UUIDs and other extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================
-- User Roles (checked constraint)
-- ============================================
-- Roles: patient, reception, doctor, lab, pharmacy, admin

-- ============================================
-- Clinic Settings Table
-- ============================================
CREATE TABLE IF NOT EXISTS clinic_settings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    hospital_name TEXT NOT NULL DEFAULT 'Jeevan Hospital',
    address TEXT NOT NULL DEFAULT 'Bazar Para, Kondagaon, Chhattisgarh 494226, India',
    phone1 TEXT NOT NULL DEFAULT '7974503182',
    phone2 TEXT NOT NULL DEFAULT '9509643085',
    email TEXT,
    is_24x7 BOOLEAN NOT NULL DEFAULT true,
    pc_pndt_notice_en TEXT NOT NULL DEFAULT 'PRENATAL SEX DETERMINATION IS STRICTLY PROHIBITED AND PUNISHABLE UNDER LAW. violation is cognizable, non-bailable, and liable to imprisonment.'
,
    pc_pndt_notice_hi TEXT NOT NULL DEFAULT 'प्रीनेटAL सेक्स डिटर्मिनेशन में कड़ी से मंजूर दी जाती है और कानून के तहत दंडनीय है। उल्लंघन को कड़ा, आपातकालीय और सजा के लिए उपयुक्त है।',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert default clinic settings (idempotent)
INSERT INTO clinic_settings (id, hospital_name, address, phone1, phone2, email, is_24x7, pc_pndt_notice_en, pc_pndt_notice_hi, created_at, updated_at)
VALUES (
    '00000000-0000-0000-0000-000000000001',
    'Jeevan Hospital',
    'Bazar Para, Kondagaon, Chhattisgarh 494226, India',
    '7974503182',
    '9509643085',
    NULL,
    true,
    'PRENATAL SEX DETERMINATION IS STRICTLY PROHIBITED AND PUNISHABLE UNDER LAW. violation is cognizable, non-bailable, and liable to imprisonment.',
    'प्रीनेटAL सेक्स डिटर्मिनेशन में कड़ी से मंजूर दी जाती है और कानून के तहत दंडनीय है। उल्लंघन को कड़ा, आपातकालीय और सजा के लिए उपयुक्त है।',
    NOW(),
    NOW()
)
ON CONFLICT (id) DO UPDATE SET
    hospital_name = EXCLUDED.hospital_name,
    address = EXCLUDED.address,
    phone1 = EXCLUDED.phone1,
    phone2 = EXCLUDED.phone2,
    email = EXCLUDED.email,
    is_24x7 = EXCLUDED.is_24x7,
    pc_pndt_notice_en = EXCLUDED.pc_pndt_notice_en,
    pc_pndt_notice_hi = EXCLUDED.pc_pndt_notice_hi,
    updated_at = NOW();

-- ============================================
-- Departments Table (13 Medical Specialties)
-- ============================================
CREATE TABLE IF NOT EXISTS departments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code TEXT NOT NULL UNIQUE,
    name_en TEXT NOT NULL,
    name_hi TEXT NOT NULL,
    description_en TEXT,
    description_hi TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert 13 departments
INSERT INTO departments (id, code, name_en, name_hi, description_en, description_hi, created_at) VALUES
('00000000-0000-0000-0000-000000000001', 'ASTHMA', 'Asthma', 'आस्थ्मा', 'Respiratory condition requiring specialized care', 'विशेष देखभाल के लिए आवश्यक श्वसन विकार'),
('00000000-0000-0000-0000-000000000002', 'HYPERTENSION', 'Hypertension', 'हाइपरटेंशन', 'High blood pressure management', 'उच्च रक्तचाप प्रबंधन'),
('00000000-0000-0000-0000-000000000003', 'DIABETES', 'Diabetes', 'मधुमेह', 'Endocrine disorder management', 'एंडक्राइन विकार प्रबंधन'),
('00000000-0000-0000-0000-000000000004', 'CARDIO', 'Cardiology', 'कार्डियोलॉजी', 'Heart and blood vessel care', 'दिल और रक्तवाहिका से संबंधित देखभाल'),
('00000000-0000-0000-0000-000000000005', 'NEPHRO', 'Nephrology', 'न्यफ्रोलॉजी', 'Kidney health and disease management', 'मक्खन स्वास्थ्य और रोग प्रबंधन'),
('00000000-0000-0000-0000-000000000006', 'EPILEPSY', 'Epilepsy', 'एपिलेसी', 'Neurological condition management', 'न्यूरोलॉजिकल विकार प्रबंधन'),
('00000000-0000-0000-0000-000000000007', 'STROKE', 'Stroke', 'स्ट्रोक', 'Brain attack emergency care', 'दिमाग का आक्रमण आपातकालीय देखभाल'),
('00000000-0000-0000-0000-000000000008', 'DERM', 'Dermatology', 'त्वचाविज्ञान', 'Skin, hair, and nail disorders', 'त्वचा, बाल और नीलों के रोग'),
('00000000-0000-0000-0000-000000000009', 'ORTHO', 'Orthopedics', 'ऑर्थोपेडिक्स', 'Bone, joint, and muscle care', 'हड्डी, संधि और मांसपेशियों के स्वास्थ्य की देखभाल'),
('00000000-0000-0000-0000-000000000010', 'GASTRO', 'Gastroenterology', 'गास्ट्रोएंटेरोलॉजी', 'Digestive system disorders', 'पाचन प्रणाली के रोग'),
('00000000-0000-0000-0000-000000000011', 'MIGRAINE', 'Migraine', 'माइग्रेन', 'Severe headache treatment', 'भारी दर्द के इलाज के लिए संशोधन'),
('00000000-0000-0000-0000-000000000012', 'URINARY', 'Urinary Care', 'योजना', 'Urinary system health', 'मूत्र प्रणाली का स्वास्थ्य'),
('00000000-0000-0000-0000-000000000013', 'OBGYN', 'Obstetrics & Gynaecology', 'प्रस्तान और स्त्री रोग', 'Women\'s health and childbirth care', 'महिला स्वास्थ्य और प्रसव सेवाएं')
ON CONFLICT (code) DO NOTHING;

-- ============================================
-- Diagnostic Services Table
-- ============================================
CREATE TABLE IF NOT EXISTS diagnostic_services (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code TEXT NOT NULL UNIQUE,
    name_en TEXT NOT NULL,
    name_hi TEXT NOT NULL,
    description_en TEXT,
    description_hi TEXT,
    price NUMERIC(10,2),
    prep_notes_en TEXT,
    prep_notes_hi TEXT,
    requires_form_f BOOLEAN NOT NULL DEFAULT false,
    form_f_required_desc_en TEXT,
    form_f_required_desc_hi TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert 4 diagnostic services
INSERT INTO diagnostic_services (id, code, name_en, name_hi, description_en, description_hi, price, prep_notes_en, prep_notes_hi, requires_form_f, form_f_required_desc_en, form_f_required_desc_hi, created_at) VALUES
('00000000-0000-0000-0000-000000000020', 'SONOGRAPHY', 'Sonography (Ultrasound)', 'अल्ट्रासाउंड', 'Imaging using sound waves', 'ध्वनि तरंगों के माध्यम से इमेजिंग', 500.00, 'No food intake 4 hours before', 'भोजन का 4 घंटे पह लेना', true, 'Form F verification mandatory before report generation', 'रिपोर्ट जेनरेशन से पहले फॉर्म F की पुष्टि अनिवार्य है', NOW()),
('00000000-0000-0000-0000-000000000021', 'X_RAY', 'X-Ray', 'एक्स-रे', 'Bone and chest imaging', 'हड्डी और छाती की इमेजिंग', 200.00, 'Remove metal objects before scan', 'स्कैन से पहले तेल उपयोगी वस्तु हटाएं', false, NULL, NULL, NOW()),
('00000000-0000-0000-0000-000000000022', 'ECG', 'ECG', 'ईकी जी', 'Heart electrical activity test', 'दिल का विद्युत प्रयास परीक्षण', 300.00, 'No special preparation needed', 'विशेष तैयारी की आवश्यकता नहीं', false, NULL, NULL, NOW()),
('00000000-0000-0000-0000-000000000023', 'PATHOLOGY', 'Pathology', 'पथॉलॉजी', 'Blood and lab tests', 'रक्त और प्रयोगशाला परीक्षण', 400.00, 'Fasting 8 hours required', '8 घंटे की भूख ना खाने की आवश्यकता है', false, NULL, NULL, NOW())
ON CONFLICT (code) DO NOTHING;

-- ============================================
-- Patients Table (linked to auth.users)
-- ============================================
CREATE TABLE IF NOT EXISTS patients (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID UNIQUE REFERENCES auth.users(id) ON DELETE SET NULL,
    role TEXT NOT NULL DEFAULT 'patient' CHECK (role IN ('patient', 'reception', 'doctor', 'lab', 'pharmacy', 'admin')),
    preferred_language TEXT DEFAULT 'en' CHECK (preferred_language IN ('en', 'hi')),
    name TEXT NOT NULL,
    phone TEXT,
    gender TEXT CHECK (gender IN ('male', 'female', 'other', 'not_specified')),
    date_of_birth DATE,
    address TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- Callback Requests Table (public inquiry)
-- ============================================
CREATE TABLE IF NOT EXISTS callback_requests (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    message TEXT,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'contacted', 'completed', 'cancelled')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    responded_at TIMESTAMP WITH TIME ZONE,
    created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL
);

-- ============================================
-- Patient Records Table (UHID, demographics)
-- ============================================
CREATE TABLE IF NOT EXISTS patient_records (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    uhid TEXT UNIQUE NOT NULL,
    patient_id UUID REFERENCES patients(id) ON DELETE SET NULL,
    name TEXT,
    phone TEXT,
    gender TEXT CHECK (gender IN ('male', 'female', 'other', 'not_specified')),
    date_of_birth DATE,
    address TEXT,
    blood_group TEXT,
    emergency_contact TEXT,
    photo_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- Doctors Table
-- ============================================
CREATE TABLE IF NOT EXISTS doctors (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID UNIQUE REFERENCES auth.users(id) ON DELETE SET NULL,
    department_id UUID REFERENCES departments(id) ON DELETE SET NULL,
    patient_profile_id UUID REFERENCES patients(id) ON DELETE SET NULL,
    name TEXT NOT NULL,
    qualifications TEXT,
    fees NUMERIC(10,2),
    consultation_timings JSONB,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert doctors (Dr. O.P. Nag and Dr. Suman Nag)
INSERT INTO doctors (id, user_id, department_id, patient_profile_id, name, qualifications, fees, consultation_timings, is_active, created_at, updated_at) VALUES
('00000000-0000-0000-0000-000000000030', NULL, '00000000-0000-0000-0000-000000000009', NULL, 'Dr. O.P. Nag', 'MD Internal Medicine, FICM', 300.00, '{"monday": "10:00-13:00,15:00-18:00", "tuesday": "10:00-13:00,15:00-18:00", "wednesday": "10:00-13:00,15:00-18:00"}', true, NOW(), NOW()),
('00000000-0000-0000-0000-000000000031', NULL, '00000000-0000-0000-0000-000000000001', NULL, 'Dr. Suman Nag', 'MD Cardiology, FACC', 500.00, '{"monday": "09:00-12:00,14:00-17:00", "wednesday": "09:00-12:00,14:00-17:00", "friday": "09:00-12:00,14:00-17:00"}', true, NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

-- ============================================
-- Appointments Table (OPD token system)
-- ============================================
CREATE TABLE IF NOT EXISTS appointments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    date DATE NOT NULL,
    doctor_id UUID REFERENCES doctors(id) ON DELETE SET NULL,
    department_id UUID REFERENCES departments(id) ON DELETE SET NULL,
    patient_id UUID REFERENCES patients(id) ON DELETE SET NULL,
    uhid TEXT,
    token_number INTEGER NOT NULL,
    status TEXT NOT NULL DEFAULT 'booked' CHECK (status IN ('booked', 'checked_in', 'in_consultation', 'completed', 'cancelled', 'no_show')),
    payment_status TEXT NOT NULL DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid', 'refunded')),
    amount NUMERIC(10,2),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(date, doctor_id, token_number)
);

-- ============================================
-- Consultations Table (EMR notes)
-- ============================================
CREATE TABLE IF NOT EXISTS consultations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    appointment_id UUID REFERENCES appointments(id) ON DELETE CASCADE,
    doctor_id UUID REFERENCES doctors(id) ON DELETE SET NULL,
    patient_id UUID REFERENCES patients(id) ON DELETE SET NULL,
    complaint TEXT,
    vitals JSONB,
    diagnosis TEXT,
    prescription_notes TEXT,
    follow_up_date DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- Prescriptions & Items Tables
-- ============================================
CREATE TABLE IF NOT EXISTS prescriptions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    consultation_id UUID REFERENCES consultations(id) ON DELETE CASCADE,
    appointment_id UUID REFERENCES appointments(id) ON DELETE SET NULL,
    patient_id UUID REFERENCES patients(id) ON DELETE SET NULL,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'cancelled')),
    dispensed BOOLEAN NOT NULL DEFAULT false,
    issued_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS prescription_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    prescription_id UUID REFERENCES prescriptions(id) ON DELETE CASCADE,
    medicine_name TEXT NOT NULL,
    dosage TEXT,
    frequency TEXT,
    duration TEXT,
    instructions TEXT,
    quantity NUMERIC(10,2),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- Diagnostic Orders Table
-- ============================================
CREATE TABLE IF NOT EXISTS diagnostic_orders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    patient_id UUID REFERENCES patients(id) ON DELETE SET NULL,
    appointment_id UUID REFERENCES appointments(id) ON DELETE SET NULL,
    consultation_id UUID REFERENCES consultations(id) ON DELETE SET NULL,
    service_id UUID REFERENCES diagnostic_services(id) ON DELETE SET NULL,
    order_status TEXT NOT NULL DEFAULT 'ordered' CHECK (order_status IN ('ordered', 'processing', 'form_f_verified', 'completed', 'cancelled')),
    form_f_verified BOOLEAN NOT NULL DEFAULT false,
    form_f_reference TEXT,
    form_f_verified_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    form_f_verified_at TIMESTAMP WITH TIME ZONE,
    report_download_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- Invoices Table
-- ============================================
CREATE TABLE IF NOT EXISTS invoices (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    patient_id UUID REFERENCES patients(id) ON DELETE SET NULL,
    appointment_id UUID REFERENCES appointments(id) ON DELETE SET NULL,
    order_ids UUID[],
    items JSONB,
    subtotal NUMERIC(10,2),
    tax NUMERIC(10,2) DEFAULT 0,
    total NUMERIC(10,2),
    payment_method TEXT CHECK (payment_method IN ('cash', 'card', 'online', 'insurance')),
    payment_status TEXT NOT NULL DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid', 'refunded')),
    receipt_number TEXT UNIQUE,
    received_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- Audit Logs Table (immutable)
-- ============================================
CREATE TABLE IF NOT EXISTS audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    action TEXT NOT NULL,
    table_name TEXT NOT NULL,
    record_id UUID,
    old_values JSONB,
    new_values JSONB,
    ip_address TEXT,
    user_agent TEXT,
    role_at_time TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- Create Indexes for Performance
-- ============================================
CREATE INDEX IF NOT EXISTS idx_appointments_date ON appointments(date);
CREATE INDEX IF NOT EXISTS idx_appointments_doctor_id ON appointments(doctor_id);
CREATE INDEX IF NOT EXISTS idx_appointments_patient_id ON appointments(patient_id);
CREATE INDEX IF NOT EXISTS idx_appointments_status ON appointments(status);
CREATE INDEX IF NOT EXISTS idx_patients_user_id ON patients(user_id);
CREATE INDEX IF NOT EXISTS idx_doctors_department_id ON doctors(department_id);
CREATE INDEX IF NOT EXISTS idx_doctors_is_active ON doctors(is_active);
CREATE INDEX IF NOT EXISTS idx_diagnostic_orders_service_id ON diagnostic_orders(service_id);
CREATE INDEX IF NOT EXISTS idx_diagnostic_orders_status ON diagnostic_orders(order_status);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON audit_logs(created_at);
CREATE INDEX IF NOT EXISTS idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_patients_phone ON patients(phone);

-- ============================================
-- Create Storage Bucket for Clinical Reports
-- ============================================
-- Storage bucket configuration is handled via Supabase Storage policies
-- Bucket: clinical-reports (private)