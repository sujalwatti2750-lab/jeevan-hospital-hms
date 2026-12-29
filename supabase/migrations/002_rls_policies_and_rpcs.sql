-- Hospital Management System - RLS Policies & RPC Functions
-- Created: 2026-12-29

-- ============================================
-- Helper Function to Get Current User Role
-- Safely retrieves the authenticated user's role
-- ============================================
CREATE OR REPLACE FUNCTION get_current_user_role()
RETURNS TEXT AS $$
DECLARE
    user_role TEXT;
    user_id UUID;
BEGIN
    user_id := auth.uid();
    IF user_id IS NULL THEN
        RETURN NULL;
    END IF;

    SELECT p.role INTO user_role
    FROM patients p
    WHERE p.user_id = user_id;

    RETURN user_role;
EXCEPTION
    WHEN OTHERS THEN
        RETURN NULL;
END;
$$ LANGUAGE plpgsql VOLATILE SECURITY DEFINER;

-- ============================================
-- Enable Row-Level Security on All Tables
-- ============================================
ALTER TABLE clinic_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE doctors ENABLE ROW LEVEL SECURITY;
ALTER TABLE patients ENABLE ROW LEVEL SECURITY;
ALTER TABLE patient_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE callback_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE consultations ENABLE ROW LEVEL SECURITY;
ALTER TABLE prescriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE prescription_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE diagnostic_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- ============================================
-- RLS Policies for clinic_settings (admin only)
-- ============================================
CREATE POLICY "admin can read clinic_settings" ON clinic_settings
    FOR SELECT TO admin USING (true);
CREATE POLICY "admin can modify clinic_settings" ON clinic_settings
    FOR ALL TO admin USING (true);

-- ============================================
-- RLS Policies for departments (all authenticated)
-- ============================================
CREATE POLICY "all authenticated can read departments" ON departments
    FOR SELECT TO authenticated USING (true);

-- ============================================
-- RLS Policies for doctors (all authenticated, admins)
-- ============================================
CREATE POLICY "all authenticated can read doctors" ON doctors
    FOR SELECT TO authenticated USING (true);
CREATE POLICY "admin can modify doctors" ON doctors
    FOR ALL TO admin USING (true);

-- ============================================
-- RLS Policies for patients (patients see own, others see all)
-- ============================================
CREATE POLICY "patients can read own record" ON patients
    FOR SELECT USING (
        auth.uid() = user_id OR
        get_current_user_role() IN ('admin', 'reception', 'doctor', 'lab', 'pharmacy')
    );
CREATE POLICY "admin/reception can create patients" ON patients
    FOR INSERT TO admin, reception
    WITH CHECK (true);
CREATE POLICY "admin can modify patients" ON patients
    FOR ALL TO admin USING (true);
CREATE POLICY "reception can update basic patient info" ON patients
    FOR UPDATE TO reception
    USING (true)
    WITH CHECK (role = NEW.role AND preferred_language = NEW.preferred_language);

-- ============================================
-- RLS Policies for patient_records (restricted)
-- ============================================
CREATE POLICY "admin/reception/doctor can read patient_records" ON patient_records
    FOR SELECT USING (
        get_current_user_role() IN ('admin', 'reception', 'doctor', 'lab', 'pharmacy')
    );
CREATE POLICY "admin can modify patient_records" ON patient_records
    FOR ALL TO admin USING (true);

-- ============================================
-- RLS Policies for callback_requests (public read/write)
-- ============================================
CREATE POLICY "anyone can create callback_request" ON callback_requests
    FOR INSERT TO public
    WITH CHECK (true);
CREATE POLICY "admin/reception can manage callbacks" ON callback_requests
    FOR ALL TO admin, reception USING (true);

-- ============================================
-- RLS Policies for appointments
-- ============================================
CREATE POLICY "patients can read own appointments" ON appointments
    FOR SELECT USING (
        patient_id IS NOT NULL AND patient_id = (
            SELECT id FROM patients WHERE user_id = auth.uid()
        )
    );
CREATE POLICY "patients can create appointment via RPC" ON appointments
    FOR INSERT TO public
    WITH CHECK (true);
CREATE POLICY "admin/reception can manage appointments" ON appointments
    FOR ALL TO admin, reception USING (true);
CREATE POLICY "doctor can read appointments for their department" ON appointments
    FOR SELECT TO doctor
    USING (
        doctor_id = (
            SELECT id FROM doctors WHERE user_id = auth.uid()
        )
    );

-- ============================================
-- RLS Policies for consultations
-- ============================================
CREATE POLICY "doctor/patient can read own consultations" ON consultations
    FOR SELECT USING (
        doctor_id = (SELECT id FROM doctors WHERE user_id = auth.uid()) OR
        patient_id IS NOT NULL AND patient_id = (
            SELECT id FROM patients WHERE user_id = auth.uid()
        )
    );
CREATE POLICY "admin/reception can read consultations" ON consultations
    FOR SELECT TO admin, reception USING (true);
CREATE POLICY "admin/reception can modify consultations" ON consultations
    FOR ALL TO admin, reception USING (true);

-- ============================================
-- RLS Policies for prescriptions
-- ============================================
CREATE POLICY "patients can read own prescriptions" ON prescriptions
    FOR SELECT USING (
        patient_id IS NOT NULL AND patient_id = (
            SELECT id FROM patients WHERE user_id = auth.uid()
        )
    );
CREATE POLICY "doctor can create prescriptions" ON prescriptions
    FOR INSERT TO doctor
    WITH CHECK (
        doctor_id = (SELECT id FROM doctors WHERE user_id = auth.uid())
    );
CREATE POLICY "pharmacy can update dispense status" ON prescriptions
    FOR UPDATE TO pharmacy
    USING (true)
    WITH CHECK (dispensed = NEW.dispensed);
CREATE POLICY "admin/reception can read prescriptions" ON prescriptions
    FOR SELECT TO admin, reception USING (true);

-- ============================================
-- RLS Policies for prescription_items
-- ============================================
CREATE POLICY "related to prescriptions" ON prescription_items
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM prescriptions p
            WHERE p.id = prescription_id
            AND (
                (p.patient_id = (SELECT id FROM patients WHERE user_id = auth.uid()))
                OR
                (doctor_id = (SELECT id FROM doctors WHERE user_id = auth.uid()))
                OR
                get_current_user_role() IN ('admin', 'reception', 'pharmacy')
            )
        )
    );

-- ============================================
-- RLS Policies for diagnostic_orders
-- ============================================
CREATE POLICY "patients can read own orders" ON diagnostic_orders
    FOR SELECT USING (
        patient_id IS NOT NULL AND patient_id = (
            SELECT id FROM patients WHERE user_id = auth.uid()
        )
    );
CREATE POLICY "lab can manage diagnostic orders" ON diagnostic_orders
    FOR ALL TO lab, admin USING (true);
CREATE POLICY "lab can update form_f_verified" ON diagnostic_orders
    FOR UPDATE TO lab
    USING (true)
    WITH CHECK (form_f_verified = NEW.form_f_verified);

-- ============================================
-- RLS Policies for invoices
-- ============================================
CREATE POLICY "patients can read own invoices" ON invoices
    FOR SELECT USING (
        patient_id IS NOT NULL AND patient_id = (
            SELECT id FROM patients WHERE user_id = auth.uid()
        )
    );
CREATE POLICY "reception can create invoices" ON invoices
    FOR INSERT TO reception
    WITH CHECK (true);
CREATE POLICY "reception can update invoices" ON invoices
    FOR UPDATE TO reception USING (true);
CREATE POLICY "admin can read invoices" ON invoices
    FOR SELECT TO admin USING (true);

-- ============================================
-- RLS Policies for audit_logs (admin only)
-- ============================================
CREATE POLICY "admin can read audit_logs" ON audit_logs
    FOR SELECT TO admin USING (true);

-- ============================================
-- RPC Function: book_opd_appointment
-- Atomic appointment booking with token number generation
-- ============================================
CREATE OR REPLACE FUNCTION book_opd_appointment(
    p_patient_id UUID,
    p_doctor_id UUID,
    p_date DATE
)
RETURNS TABLE (
    success BOOLEAN,
    appointment_id UUID,
    token_number INTEGER,
    error_message TEXT
) AS $$
DECLARE
    v_existing_token INTEGER;
    v_new_token INTEGER;
    v_appointment_id UUID;
BEGIN
    -- Find the next available token number for this doctor on this date
    SELECT COALESCE(MAX(token_number), 0) + 1 INTO v_new_token
    FROM appointments
    WHERE doctor_id = p_doctor_id AND date = p_date;

    -- Try to insert with the new token
    INSERT INTO appointments (id, date, doctor_id, patient_id, token_number, status, payment_status)
    VALUES (gen_random_uuid(), p_date, p_doctor_id, p_patient_id, v_new_token, 'booked', 'pending')
    RETURNING id, token_number INTO v_appointment_id, v_existing_token;

    -- Log audit
    INSERT INTO audit_logs (user_id, action, table_name, record_id, old_values, new_values)
    VALUES (
        NULL,
        'book_opd_appointment',
        'appointments',
        v_appointment_id,
        NULL,
        jsonb_build_object(
            'patient_id', p_patient_id,
            'doctor_id', p_doctor_id,
            'date', p_date,
            'token_number', v_new_token
        )
    );

    RETURN QUERY SELECT TRUE, v_appointment_id, v_new_token, NULL::TEXT;

EXCEPTION
    WHEN unique_violation THEN
        -- Token already taken (rare race condition), try next
        SELECT COALESCE(MAX(token_number), 0) + 1 INTO v_new_token
        FROM appointments
        WHERE doctor_id = p_doctor_id AND date = p_date;

        INSERT INTO appointments (id, date, doctor_id, patient_id, token_number, status, payment_status)
        VALUES (gen_random_uuid(), p_date, p_doctor_id, p_patient_id, v_new_token, 'booked', 'pending')
        RETURNING id, token_number INTO v_appointment_id, v_existing_token;

        RETURN QUERY SELECT TRUE, v_appointment_id, v_new_token, NULL::TEXT;

    WHEN OTHERS THEN
        RETURN QUERY SELECT FALSE, NULL::UUID, NULL::INTEGER, SQLERRM::TEXT;
END;
$$ LANGUAGE plpgsql VOLATILE SECURITY DEFINER;

-- ============================================
-- RPC Function: get_public_tv_queue
-- Returns only safe waiting-room display fields
-- No PII, no phone numbers, no medical records
-- ============================================
CREATE OR REPLACE FUNCTION get_public_tv_queue(
    p_department_code TEXT DEFAULT NULL,
    p_date DATE DEFAULT NULL
)
RETURNS TABLE (
    token_number INTEGER,
    department_name TEXT,
    doctor_name TEXT,
    status TEXT,
    queue_position INTEGER,
    appointment_time TIMESTAMP WITH TIME ZONE
) AS $$
BEGIN
    RETURN QUERY
    SELECT
        a.token_number,
        d.name_en AS department_name,
        doct.name_en AS doctor_name,
        a.status AS status,
        ROW_NUMBER() OVER (ORDER BY a.token_number) AS queue_position,
        (a.date || ' 08:00:00')::TIMESTAMP WITH TIME ZONE AS appointment_time
    FROM appointments a
    JOIN departments d ON a.department_id = d.id
    JOIN doctors doct ON a.doctor_id = doct.id
    WHERE
        a.date = COALESCE(p_date, CURRENT_DATE)
        AND p_department_code IS NULL OR d.code = p_department_code
        AND a.status IN ('booked', 'checked_in', 'in_consultation')
    ORDER BY a.token_number;
END;
$$ LANGUAGE plpgsql STABLE SECURITY INVOKER;

-- ============================================
-- RPC Function: verify_form_f_for_sonography
-- Form F verification with audit logging
-- ============================================
CREATE OR REPLACE FUNCTION verify_form_f_for_sonography(
    p_order_id UUID,
    p_verifier_id UUID,
    p_form_f_reference TEXT
)
RETURNS TABLE (
    success BOOLEAN,
    error_message TEXT
) AS $$
DECLARE
    v_service_id UUID;
BEGIN
    -- Get the service for this order
    SELECT service_id INTO v_service_id
    FROM diagnostic_orders
    WHERE id = p_order_id
    FOR UPDATE;

    -- Check if service requires Form F
    IF NOT EXISTS (
        SELECT 1 FROM diagnostic_services
        WHERE id = v_service_id AND requires_form_f = true
    ) THEN
        RETURN QUERY SELECT FALSE, 'Service does not require Form F verification'::TEXT;
        RETURN;
    END IF;

    -- Update the diagnostic order with Form F verification
    UPDATE diagnostic_orders
    SET form_f_verified = true,
        form_f_reference = p_form_f_reference,
        form_f_verified_by = p_verifier_id,
        form_f_verified_at = NOW(),
        order_status = 'form_f_verified'
    WHERE id = p_order_id;

    -- Log audit
    INSERT INTO audit_logs (user_id, action, table_name, record_id, old_values, new_values, role_at_time)
    VALUES (
        p_verifier_id,
        'verify_form_f',
        'diagnostic_orders',
        p_order_id,
        NULL,
        jsonb_build_object(
            'form_f_reference', p_form_f_reference,
            'form_f_verified_at', NOW()
        ),
        get_current_user_role()
    );

    RETURN QUERY SELECT TRUE, NULL::TEXT;

EXCEPTION
    WHEN OTHERS THEN
        RETURN QUERY SELECT FALSE, SQLERRM::TEXT;
END;
$$ LANGUAGE plpgsql VOLATILE SECURITY DEFINER;

-- ============================================
-- Storage Policies for clinical-reports bucket
-- ============================================
-- Note: Storage policies are defined via Supabase Storage UI
-- Create a private bucket named 'clinical-reports'
-- Policy examples:
--
-- CREATE POLICY "lab can upload reports" ON storage.objects
--   FOR INSERT TO lab
--   WITH CHECK (bucket_id = 'clinical-reports');
--
-- CREATE POLICY "doctors can read reports" ON storage.objects
--   FOR SELECT TO doctor
--   USING (bucket_id = 'clinical-reports');
--
-- CREATE POLICY "patients can read own reports" ON storage.objects
--   FOR SELECT USING (
--     bucket_id = 'clinical-reports'
--     AND (
--       EXISTS (
--         SELECT 1 FROM diagnostic_orders do
--         JOIN appointments a ON do.appointment_id = a.id
--         WHERE do.report_download_url = (bucket_id || '/' || name)
--         AND a.patient_id = (SELECT id FROM patients WHERE user_id = auth.uid())
--       )
--       OR
--       get_current_user_role() IN ('admin', 'lab', 'doctor')
--     )
--   );