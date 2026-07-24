-- ============================================================
-- AI Expense Tracker — Database Schema
-- Run this whole file in MySQL Workbench (see README for steps)
-- ============================================================

CREATE DATABASE IF NOT EXISTS expense_tracker
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE expense_tracker;

-- ------------------------------------------------------------
-- Users table: one row per person who signs up
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  name            VARCHAR(100)  NOT NULL,
  email           VARCHAR(150)  NOT NULL UNIQUE,
  password_hash   VARCHAR(255)  NOT NULL,
  age             INT           NULL,
  monthly_budget  DECIMAL(10,2) NULL,
  created_at      TIMESTAMP     DEFAULT CURRENT_TIMESTAMP
);

-- ------------------------------------------------------------
-- Expenses table: every expense a user logs
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS expenses (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  user_id       INT           NOT NULL,
  amount        DECIMAL(10,2) NOT NULL,
  category      VARCHAR(50)   NOT NULL,
  description   VARCHAR(255)  NULL,
  expense_date  DATE          NOT NULL,
  created_at    TIMESTAMP     DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_expenses_user
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON DELETE CASCADE
);

-- Speeds up the analytics queries (filtering by user + date range)
CREATE INDEX idx_expenses_user_date ON expenses (user_id, expense_date);
