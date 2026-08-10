USE db_ppob;

ALTER TABLE transactions
  ADD COLUMN IF NOT EXISTS provider_status VARCHAR(50) NULL AFTER sn_code,
  ADD COLUMN IF NOT EXISTS provider_rc VARCHAR(50) NULL AFTER provider_status,
  ADD COLUMN IF NOT EXISTS provider_message TEXT NULL AFTER provider_rc,
  ADD COLUMN IF NOT EXISTS refund_status ENUM('NONE', 'PENDING', 'SUCCESS', 'FAILED') DEFAULT 'NONE' AFTER provider_message;
