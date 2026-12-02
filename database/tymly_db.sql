
-- ============================================================
-- TYMLY - Employee Timekeeping and Payroll Management System
-- Database: tymly_db
-- Purpose: Recreate the TYMLY database structure
-- Note: This file contains table structures only.
-- ============================================================

CREATE DATABASE IF NOT EXISTS tymly_db
CHARACTER SET utf8mb4
COLLATE utf8mb4_0900_ai_ci;

USE tymly_db;

-- ============================================================
-- 1. EMPLOYEES
-- ============================================================

CREATE TABLE `employees` (
  `employee_id` int NOT NULL AUTO_INCREMENT,
  `employee_code` varchar(20) NOT NULL,
  `first_name` varchar(100) NOT NULL,
  `last_name` varchar(100) NOT NULL,
  `email` varchar(150) NOT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `department` varchar(100) DEFAULT NULL,
  `position` varchar(100) DEFAULT NULL,
  `hourly_rate` decimal(10,2) NOT NULL DEFAULT '0.00',
  `employment_status` enum('Active','Inactive') NOT NULL DEFAULT 'Active',
  `date_hired` date DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`employee_id`),
  UNIQUE KEY `employee_code` (`employee_code`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- ============================================================
-- 2. USERS
-- ============================================================

CREATE TABLE `users` (
  `user_id` int NOT NULL AUTO_INCREMENT,
  `employee_id` int DEFAULT NULL,
  `email` varchar(150) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `role` enum('Admin','Staff') NOT NULL,
  `account_status` enum('Active','Disabled') NOT NULL DEFAULT 'Active',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`user_id`),
  UNIQUE KEY `email` (`email`),
  UNIQUE KEY `employee_id` (`employee_id`),
  CONSTRAINT `users_ibfk_1`
    FOREIGN KEY (`employee_id`)
    REFERENCES `employees` (`employee_id`)
    ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- ============================================================
-- 3. ATTENDANCE
-- ============================================================

CREATE TABLE `attendance` (
  `attendance_id` int NOT NULL AUTO_INCREMENT,
  `employee_id` int NOT NULL,
  `work_date` date NOT NULL,
  `time_in` datetime DEFAULT NULL,
  `time_out` datetime DEFAULT NULL,
  `total_hours` decimal(6,2) DEFAULT NULL,
  PRIMARY KEY (`attendance_id`),
  UNIQUE KEY `employee_id` (`employee_id`,`work_date`),
  CONSTRAINT `attendance_ibfk_1`
    FOREIGN KEY (`employee_id`)
    REFERENCES `employees` (`employee_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- ============================================================
-- 4. ATTENDANCE BREAKS
-- ============================================================

CREATE TABLE `attendance_breaks` (
  `break_id` int NOT NULL AUTO_INCREMENT,
  `attendance_id` int NOT NULL,
  `break_out` datetime NOT NULL,
  `break_in` datetime DEFAULT NULL,
  PRIMARY KEY (`break_id`),
  KEY `idx_attendance_id` (`attendance_id`),
  CONSTRAINT `fk_attendance_breaks_attendance`
    FOREIGN KEY (`attendance_id`)
    REFERENCES `attendance` (`attendance_id`)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- ============================================================
-- 5. HOLIDAYS
-- ============================================================

CREATE TABLE `holidays` (
  `holiday_id` int NOT NULL AUTO_INCREMENT,
  `holiday_name` varchar(150) NOT NULL,
  `holiday_date` date NOT NULL,
  `description` text,
  `is_working_day` tinyint(1) NOT NULL DEFAULT '0',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`holiday_id`),
  UNIQUE KEY `holiday_date` (`holiday_date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- ============================================================
-- 6. LEAVE REQUESTS
-- ============================================================

CREATE TABLE `leave_requests` (
  `request_id` int NOT NULL AUTO_INCREMENT,
  `employee_id` int NOT NULL,
  `leave_type` varchar(50) NOT NULL,
  `start_date` date NOT NULL,
  `end_date` date NOT NULL,
  `reason` text,
  `status` enum('Pending','Approved','Rejected') NOT NULL DEFAULT 'Pending',
  `admin_remarks` text,
  `reviewed_by` int DEFAULT NULL,
  `reviewed_at` datetime DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`request_id`),
  KEY `employee_id` (`employee_id`),
  KEY `reviewed_by` (`reviewed_by`),
  CONSTRAINT `leave_requests_ibfk_1`
    FOREIGN KEY (`employee_id`)
    REFERENCES `employees` (`employee_id`),
  CONSTRAINT `leave_requests_ibfk_2`
    FOREIGN KEY (`reviewed_by`)
    REFERENCES `users` (`user_id`)
    ON DELETE SET NULL,
  CONSTRAINT `leave_requests_chk_1`
    CHECK ((`end_date` >= `start_date`))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- ============================================================
-- 7. PAYROLL
-- ============================================================

CREATE TABLE `payroll` (
  `payroll_id` int NOT NULL AUTO_INCREMENT,
  `employee_id` int NOT NULL,
  `period_start` date NOT NULL,
  `period_end` date NOT NULL,
  `total_hours` decimal(10,2) NOT NULL DEFAULT '0.00',
  `hourly_rate` decimal(10,2) NOT NULL,
  `gross_pay` decimal(10,2) NOT NULL DEFAULT '0.00',
  `generated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`payroll_id`),
  UNIQUE KEY `employee_id` (`employee_id`,`period_start`,`period_end`),
  CONSTRAINT `payroll_ibfk_1`
    FOREIGN KEY (`employee_id`)
    REFERENCES `employees` (`employee_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- ============================================================
-- 8. REVOKED TOKENS
-- ============================================================

CREATE TABLE `revoked_tokens` (
  `token_hash` char(64) NOT NULL,
  `expires_at` datetime NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`token_hash`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- ============================================================
-- 9. WORK SCHEDULES
-- ============================================================

CREATE TABLE `work_schedules` (
  `schedule_id` int NOT NULL AUTO_INCREMENT,
  `employee_id` int NOT NULL,
  `day_of_week` tinyint NOT NULL,
  `start_time` time NOT NULL,
  `end_time` time NOT NULL,
  `effective_from` date NOT NULL,
  `effective_until` date DEFAULT NULL,
  PRIMARY KEY (`schedule_id`),
  UNIQUE KEY `employee_id` (`employee_id`,`day_of_week`,`effective_from`),
  CONSTRAINT `work_schedules_ibfk_1`
    FOREIGN KEY (`employee_id`)
    REFERENCES `employees` (`employee_id`),
  CONSTRAINT `work_schedules_chk_1`
    CHECK ((`day_of_week` between 1 and 7)),
  CONSTRAINT `work_schedules_chk_2`
    CHECK ((`end_time` <> `start_time`))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- ============================================================
-- END OF TYMLY DATABASE STRUCTURE
-- ============================================================
