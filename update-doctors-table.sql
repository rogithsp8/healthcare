-- Check current doctors table structure
DESCRIBE doctors;

-- Add missing columns if they don't exist
ALTER TABLE doctors ADD COLUMN IF NOT EXISTS experience INT DEFAULT 0;
ALTER TABLE doctors ADD COLUMN IF NOT EXISTS consultation_fee DOUBLE DEFAULT 0.0;
ALTER TABLE doctors ADD COLUMN IF NOT EXISTS bio TEXT;
ALTER TABLE doctors ADD COLUMN IF NOT EXISTS is_available BOOLEAN DEFAULT TRUE;
ALTER TABLE doctors ADD COLUMN IF NOT EXISTS created_at DATETIME DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE doctors ADD COLUMN IF NOT EXISTS updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP;

-- Update existing records to link with users
UPDATE doctors d 
JOIN users u ON u.email = d.contact_info AND u.role = 'DOCTOR'
SET d.user_id = u.id
WHERE d.user_id IS NULL;

-- Set default specialization for empty records
UPDATE doctors SET specialization = 'General Medicine' WHERE specialization IS NULL OR specialization = '';

-- Set default availability
UPDATE doctors SET is_available = TRUE WHERE is_available IS NULL;

-- Show updated table
SELECT d.id, d.user_id, u.name as doctor_name, u.email, d.specialization, d.clinic_name, d.is_available 
FROM doctors d 
LEFT JOIN users u ON d.user_id = u.id;