# TYMLY
### Employee Timekeeping and Payroll Management System

**Time. People. Payroll.**

## Project Overview

TYMLY is a web-based Employee Timekeeping and Payroll Management System designed to help organizations manage employee attendance, work schedules, leave requests, and payroll records through a centralized platform.

The system provides separate interfaces for administrators and employees, allowing each user role to access the features relevant to their responsibilities.

## Project Objectives

- To provide a centralized system for managing employee information.
- To record and monitor employee time-in and time-out activities.
- To manage employee attendance, work schedules, and holidays.
- To streamline leave request submission and approval.
- To calculate regular employee earnings based on hourly rates and recorded working hours.
- To generate attendance and payroll reports.

## Technologies Used

**Frontend**
- React 19
- Vite
- Tailwind CSS 4
- JavaScript
- React Router
- Lucide React
- ExcelJS
- jsPDF

**Backend**
- Node.js
- Express.js 5
- MySQL
- mysql2
- JSON Web Token (JWT)
- bcryptjs

**Development Tools**
- Git and GitHub
- MySQL Workbench
- Visual Studio Code
- Nodemon

## System Features

### Administrator

- Dashboard with employee and attendance summaries.
- Employee management, including employee information and account management.
- Attendance monitoring.
- Leave request review and approval.
- Work schedule and holiday management.
- Payroll record management.
- Attendance and payroll reports.

### Employee

- Personal dashboard.
- Time-in and time-out recording.
- Attendance history.
- Break time tracking.
- Leave request submission and monitoring.
- Work schedule and holiday calendar.
- Payslip viewing and downloading.

## Database

TYMLY uses MySQL-compatible relational database technology.

- **Local Development:** MySQL Server
- **Production Deployment:** TiDB Cloud
- **Database Name:** `tymly_db`

The database includes tables for:

- Employees
- User accounts
- Attendance records
- Attendance breaks
- Leave requests
- Work schedules
- Holidays
- Payroll records
- Revoked authentication tokens

The database schema is available in [`database/tymly_db.sql`](database/tymly_db.sql).

**Note:** The SQL file provides the database schema for setting up the application. Database records and user accounts must be configured separately.

## Project Requirements

- Node.js and npm
- MySQL Server (for local development)
- MySQL Workbench (recommended)
- Git and GitHub
- TiDB Cloud account (for production database hosting)

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/XrjX/TYMLY.git
cd TYMLY
```

### 2. Install Frontend Dependencies

```bash
npm install
```

### 3. Install Backend Dependencies

```bash
cd backend
npm install
```

### 4. Configure the Database

For local development, create the MySQL database by importing the SQL schema file:

`database/tymly_db.sql`

Configure the database connection using environment variables.

Create a `.env` file inside the `backend` directory:

```env
PORT=5001
DB_HOST=localhost
DB_PORT=3306
DB_USER=your_mysql_username
DB_PASSWORD=your_mysql_password
DB_NAME=tymly_db
JWT_SECRET=your_jwt_secret
```

Replace the placeholder values with your own local configuration.

For production deployment, TYMLY uses TiDB Cloud. Configure the production database connection through the hosting platform's environment variables.

**Important:** Never upload `.env` files, database credentials, or sensitive account information to GitHub.

### 5. Run the Backend

From the `backend` directory:

```bash
npm run dev
```

### 6. Run the Frontend

Open another Terminal window, navigate to the project root directory, and run:

```bash
npm run dev
```

Open the local URL displayed by Vite in your browser.

## Project Structure

```text
TYMLY/
├── backend/
│   ├── config/
│   ├── middleware/
│   ├── routes/
│   └── server.js
├── database/
│   └── tymly_db.sql
├── public/
├── src/
│   ├── components/
│   ├── pages/
│   ├── themes/
│   └── assets/
├── .gitignore
├── package.json
└── README.md
```

## Project Information

**Project Name:** TYMLY  
**Project Type:** Web-Based Application  
**Purpose:** Employee Timekeeping and Payroll Management

---

*TYMLY — Time. People. Payroll.*
