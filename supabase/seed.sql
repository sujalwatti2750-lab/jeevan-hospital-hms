-- Hospital Management System - Seed Data
-- Created: 2026-12-29
-- Description: Jeevan Hospital seed records

-- This file contains idempotent seed data inserts.
-- Data is inserted only if not already present.

-- Clinic settings already seeded in schema

-- Insert departments (13 specialties)
INSERT INTO departments (id, code, name_en, name_hi, description_en, description_hi, created_at) VALUES
('00000000-0000-0000-0000-000000000001', 'ASTHMA', 'Asthma', 'आस्थ्मा', 'Respiratory condition requiring specialized care', 'विशेष देखभाल के लिए आवश्यक श्वसन विकार', NOW())
ON CONFLICT (code) DO NOTHING;

INSERT INTO departments (id, code, name_en, name_hi, description_en, description_hi, created_at) VALUES
('00000000-0000-0000-0000-000000000002', 'HYPERTENSION', 'Hypertension', 'हाइपरटेंशन', 'High blood pressure management', 'उच्च रक्तचाप प्रबंधन', NOW())
ON CONFLICT (code) DO NOTHING;

INSERT INTO departments (id, code, name_en, name_hi, description_en, description_hi, created_at) VALUES
('00000000-0000-0000-0000-000000000003', 'DIABETES', 'Diabetes', 'मधुमेह', 'Endocrine disorder management', 'एंडक्राइन विकार प्रबंधन', NOW())
ON CONFLICT (code) DO NOTHING;

INSERT INTO departments (id, code, name_en, name_hi, description_en, description_hi, created_at) VALUES
('00000000-0000-0000-0000-000000000004', 'CARDIO', 'Cardiology', 'कार्डियोलॉजी', 'Heart and blood vessel care', 'दिल और रक्तवाहिका से संबंधित देखभाल', NOW())
ON CONFLICT (code) DO NOTHING;

INSERT INTO departments (id, code, name_en, name_hi, description_en, description_hi, created_at) VALUES
('00000000-0000-0000-0000-000000000005', 'NEPHRO', 'Nephrology', 'न्यफ्रोलॉजी', 'Kidney health and disease management', 'मक्खन स्वास्थ्य और रोग प्रबंधन', NOW())
ON CONFLICT (code) DO NOTHING;

INSERT INTO departments (id, code, name_en, name_hi, description_en, description_hi, created_at) VALUES
('00000000-0000-0000-0000-000000000006', 'EPILEPSY', 'Epilepsy', 'एपिलेसी', 'Neurological condition management', 'न्यूरोलॉजिकल विकार प्रबंधन', NOW())
ON CONFLICT (code) DO NOTHING;

INSERT INTO departments (id, code, name_en, name_hi, description_en, description_hi, created_at) VALUES
('00000000-0000-0000-0000-000000000007', 'STROKE', 'Stroke', 'स्ट्रोक', 'Brain attack emergency care', 'दिमाग का आक्रमण आपातकालीय देखभाल', NOW())
ON CONFLICT (code) DO NOTHING;

INSERT INTO departments (id, code, name_en, name_hi, description_en, description_hi, created_at) VALUES
('00000000-0000-0000-0000-000000000008', 'DERM', 'Dermatology', 'त्वचाविज्ञान', 'Skin, hair, and nail disorders', 'त्वचा, बाल और नीलों के रोग', NOW())
ON CONFLICT (code) DO NOTHING;

INSERT INTO departments (id, code, name_en, name_hi, description_en, description_hi, created_at) VALUES
('00000000-0000-0000-0000-000000000009', 'ORTHO', 'Orthopedics', 'ऑर्थोपेडिक्स', 'Bone, joint, and muscle care', 'हड्डी, संधि और मांसपेशियों के स्वास्थ्य की देखभाल', NOW())
ON CONFLICT (code) DO NOTHING;

INSERT INTO departments (id, code, name_en, name_hi, description_en, description_hi, created_at) VALUES
('00000000-0000-0000-0000-000000000010', 'GASTRO', 'Gastroenterology', 'गास्ट्रोएंटेरोलॉजी', 'Digestive system disorders', 'पाचन प्रणाली के रोग', NOW())
ON CONFLICT (code) DO NOTHING;

INSERT INTO departments (id, code, name_en, name_hi, description_en, description_hi, created_at) VALUES
('00000000-0000-0000-0000-000000000011', 'MIGRAINE', 'Migraine', 'माइग्रेन', 'Severe headache treatment', 'भारी दर्द के इलाज के लिए संशोधन', NOW())
ON CONFLICT (code) DO NOTHING;

INSERT INTO departments (id, code, name_en, name_hi, description_en, description_hi, created_at) VALUES
('00000000-0000-0000-0000-000000000012', 'URINARY', 'Urinary Care', 'योजना', 'Urinary system health', 'मूत्र प्रणाली का स्वास्थ्य', NOW())
ON CONFLICT (code) DO NOTHING;

INSERT INTO departments (id, code, name_en, name_hi, description_en, description_hi, created_at) VALUES
('00000000-0000-0000-0000-000000000013', 'OBGYN', 'Obstetrics & Gynaecology', 'प्रस्तान और स्त्री रोग', 'Women\'s health and childbirth care', 'महिला स्वास्थ्य और प्रसव सेवाएं', NOW())
ON CONFLICT (code) DO NOTHING;

-- Insert diagnostic services
INSERT INTO diagnostic_services (id, code, name_en, name_hi, description_en, description_hi, price, prep_notes_en, prep_notes_hi, requires_form_f, form_f_required_desc_en, form_f_required_desc_hi, created_at) VALUES
('00000000-0000-0000-0000-000000000020', 'SONOGRAPHY', 'Sonography (Ultrasound)', 'अल्ट्रासाउंड', 'Imaging using sound waves', 'ध्वनि तरंगों के माध्यम से इमेजिंग', 500.00, 'No food intake 4 hours before', 'भोजन का 4 घंटे पह लेना', true, 'Form F verification mandatory before report generation', 'रिपोर्ट जेनरेशन से पहले फॉर्म F की पुष्टि अनिवार्य है', NOW())
ON CONFLICT (code) DO NOTHING;

INSERT INTO diagnostic_services (id, code, name_en, name_hi, description_en, description_hi, price, prep_notes_en, prep_notes_hi, requires_form_f, form_f_required_desc_en, form_f_required_desc_hi, created_at) VALUES
('00000000-0000-0000-0000-000000000021', 'X_RAY', 'X-Ray', 'एक्स-रे', 'Bone and chest imaging', 'हड्डी और छाती की इमेजिंग', 200.00, 'Remove metal objects before scan', 'स्कैन से पहले तेल उपयोगी वस्तु हटाएं', false, NULL, NULL, NOW())
ON CONFLICT (code) DO NOTHING;

INSERT INTO diagnostic_services (id, code, name_en, name_hi, description_en, description_hi, price, prep_notes_en, prep_notes_hi, requires_form_f, form_f_required_desc_en, form_f_required_desc_hi, created_at) VALUES
('00000000-0000-0000-0000-000000000022', 'ECG', 'ECG', 'ईकी जी', 'Heart electrical activity test', 'दिल का विद्युत प्रयास परीक्षण', 300.00, 'No special preparation needed', 'विशेष तैयारी की आवश्यकता नहीं', false, NULL, NULL, NOW())
ON CONFLICT (code) DO NOTHING;

INSERT INTO diagnostic_services (id, code, name_en, name_hi, description_en, description_hi, price, prep_notes_en, prep_notes_hi, requires_form_f, form_f_required_desc_en, form_f_required_desc_hi, created_at) VALUES
('00000000-0000-0000-0000-000000000023', 'PATHOLOGY', 'Pathology', 'पथॉलॉजी', 'Blood and lab tests', 'रक्त और प्रयोगशाला परीक्षण', 400.00, 'Fasting 8 hours required', '8 घंटे की भूख ना खाने की आवश्यकता है', false, NULL, NULL, NOW())
ON CONFLICT (code) DO NOTHING;

-- Doctors already seeded in schema