-- Fix for missing doctor record
-- The user with role 'doctor' exists but has no corresponding doctor record

-- First, let's check if departments exist
SELECT * FROM departments;

-- If no departments exist, create a basic one
INSERT INTO departments (name, description, created_at) 
VALUES ('General Medicine', 'General medical consultation and treatment', NOW())
ON CONFLICT (name) DO NOTHING;

-- Now create the doctor record for the existing user
INSERT INTO doctors (
    user_id, 
    doctor_id, 
    department_id, 
    license_number, 
    specialty, 
    experience, 
    consultation_fee, 
    availability, 
    status, 
    created_at, 
    updated_at
) 
SELECT 
    u.id as user_id,
    'DOC-' || LPAD(u.id::text, 3, '0') as doctor_id,
    d.id as department_id,
    'LIC-' || LPAD(u.id::text, 6, '0') as license_number,
    'General Medicine' as specialty,
    5 as experience,
    100.00 as consultation_fee,
    'available' as availability,
    'active' as status,
    NOW() as created_at,
    NOW() as updated_at
FROM users u
CROSS JOIN departments d
WHERE u.role = 'doctor' 
    AND u.email = 'doctor@gmail.com'
    AND d.name = 'General Medicine'
    AND NOT EXISTS (
        SELECT 1 FROM doctors dr WHERE dr.user_id = u.id
    )
LIMIT 1;

-- Verify the doctor was created
SELECT 
    d.id,
    d.doctor_id,
    d.specialty,
    u.first_name,
    u.last_name,
    u.email,
    dept.name as department_name
FROM doctors d
JOIN users u ON d.user_id = u.id
JOIN departments dept ON d.department_id = dept.id
WHERE u.email = 'doctor@gmail.com';