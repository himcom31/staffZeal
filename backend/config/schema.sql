-- ============================================
-- StaffZeal Database Schema
-- Run this once to set up your MySQL database
-- ============================================

CREATE DATABASE IF NOT EXISTS staffzeal
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE staffzeal;

-- ─────────────────────────────────────────────
-- Applications table — stores the full form
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS applications (
  id            VARCHAR(36)  PRIMARY KEY,        -- UUID
  status        ENUM('draft','submitted','payment_pending','paid','verified','rejected')
                DEFAULT 'submitted',

  -- Step 1: Personal Info
  fname         VARCHAR(100) NOT NULL,
  lname         VARCHAR(100) NOT NULL,
  phone         VARCHAR(20)  NOT NULL,
  email         VARCHAR(150) NOT NULL,
  dob           DATE,
  gender        VARCHAR(30),
  marital       VARCHAR(30),
  city          VARCHAR(100) NOT NULL,
  pincode       VARCHAR(10),
  address       TEXT,

  -- Step 2: Education
  qualification VARCHAR(100),
  stream        VARCHAR(150),
  college       VARCHAR(200),
  passyear      VARCHAR(10),
  percentage    VARCHAR(20),

  -- Step 3: Experience
  empstatus     VARCHAR(30),
  exp_years     VARCHAR(30),
  company       VARCHAR(200),
  designation   VARCHAR(150),
  ctc           INT,
  skills        JSON,                            -- array of strings

  -- Step 4: Preferences
  jobtype       VARCHAR(50),
  workmode      VARCHAR(50),
  industries    JSON,                            -- array of strings
  pref_location VARCHAR(150),
  expected_ctc  VARCHAR(50),
  notice        VARCHAR(50),
  relocate      VARCHAR(20),

  -- Step 5: Documents
  resume_path   VARCHAR(500),                    -- stored file path
  resume_name   VARCHAR(255),                    -- original filename
  source        VARCHAR(100),
  extra         TEXT,

  -- Meta
  agreed_terms  BOOLEAN DEFAULT FALSE,
  ip_address    VARCHAR(45),
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  INDEX idx_email (email),
  INDEX idx_phone (phone),
  INDEX idx_status (status),
  INDEX idx_created (created_at)
) ENGINE=InnoDB;

-- ─────────────────────────────────────────────
-- Payments table — stores Razorpay transactions
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS payments (
  id                  VARCHAR(36)  PRIMARY KEY,  -- UUID
  application_id      VARCHAR(36)  NOT NULL,

  razorpay_order_id   VARCHAR(100) NOT NULL,
  razorpay_payment_id VARCHAR(100),
  razorpay_signature  VARCHAR(255),

  amount_paise        INT NOT NULL,              -- amount in paise
  currency             VARCHAR(10) DEFAULT 'INR',
  status               ENUM('created','attempted','paid','failed','refunded')
                        DEFAULT 'created',

  method               VARCHAR(50),               -- upi, card, netbanking etc
  receipt              VARCHAR(100),

  failure_reason       VARCHAR(255),

  created_at           TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at           TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  FOREIGN KEY (application_id) REFERENCES applications(id) ON DELETE CASCADE,
  INDEX idx_order (razorpay_order_id),
  INDEX idx_payment (razorpay_payment_id),
  INDEX idx_app (application_id)
) ENGINE=InnoDB;

-- ─────────────────────────────────────────────
-- Webhook events log (for debugging/audit)
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS webhook_logs (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  event_type    VARCHAR(100),
  payload       JSON,
  processed     BOOLEAN DEFAULT FALSE,
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;


-- Add this block at the END of your existing schema.sql file
-- (after the webhook_logs table), then re-run it once in MySQL.

CREATE TABLE IF NOT EXISTS settings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  setting_key VARCHAR(100) NOT NULL UNIQUE,
  setting_value VARCHAR(255) NOT NULL,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Default application fee (in paise, since Razorpay needs paise — 49900 = ₹499)
INSERT INTO settings (setting_key, setting_value)
VALUES ('application_fee_paise', '49900')
ON DUPLICATE KEY UPDATE setting_key = setting_key;