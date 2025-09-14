-- Fix doctors table structure
ALTER TABLE doctors ADD COLUMN user_id BIGINT;
ALTER TABLE doctors ADD COLUMN experience INT DEFAULT 0;
ALTER TABLE doctors ADD COLUMN consultation_fee DOUBLE DEFAULT 0.0;
ALTER TABLE doctors ADD COLUMN bio TEXT;
ALTER TABLE doctors ADD COLUMN is_available BOOLEAN DEFAULT TRUE;
ALTER TABLE doctors ADD COLUMN created_at DATETIME DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE doctors ADD COLUMN updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP;

-- Add foreign key constraint
ALTER TABLE doctors ADD CONSTRAINT fk_doctors_user_id FOREIGN KEY (user_id) REFERENCES users(id);

-- Update existing records to link with users
UPDATE doctors d 
JOIN users u ON u.email = d.contact_info AND u.role = 'DOCTOR'
SET d.user_id = u.id
WHERE d.user_id IS NULL;

-- Clean up any orphaned records
DELETE FROM doctors WHERE user_id IS NULL;