USE db_users;

CREATE TABLE IF NOT EXISTS email_deliveries (
  id VARCHAR(36) PRIMARY KEY,
  reference_id VARCHAR(100) NOT NULL UNIQUE,
  recipient_email VARCHAR(255) NOT NULL,
  status ENUM('PENDING','PROCESSING','SENT','FAILED') NOT NULL DEFAULT 'PENDING',
  provider_message_id VARCHAR(255) NULL,
  attempt_count INT NOT NULL DEFAULT 0,
  last_error TEXT NULL,
  locked_at TIMESTAMP NULL,
  sent_at TIMESTAMP NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE INDEX idx_email_deliveries_ref ON email_deliveries(reference_id);
CREATE INDEX idx_email_deliveries_status ON email_deliveries(status);
