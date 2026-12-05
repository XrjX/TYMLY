import API_BASE_URL from '../api';
import { useEffect, useState } from 'react';
import DashboardSidebar from '../components/DashboardSidebar';
import DashboardBackground from '../components/DashboardBackground';

function Employees() {
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [search, setSearch] = useState('');
    const [departmentFilter, setDepartmentFilter] = useState('All');
    const [statusFilter, setStatusFilter] = useState('All');

    const [showAddForm, setShowAddForm] = useState(false);
    const [saving, setSaving] = useState(false);
    const [success, setSuccess] = useState('');
    const [formError, setFormError] = useState('');
    const [selectedEmployee, setSelectedEmployee] = useState(null);
    const [editingEmployee, setEditingEmployee] = useState(null);
    
    const [createAccountEmployee, setCreateAccountEmployee] = useState(null);
    const [accountEmail, setAccountEmail] = useState('');
    const [accountPassword, setAccountPassword] = useState('');
    const [accountSaving, setAccountSaving] = useState(false);
    const [accountError, setAccountError] = useState('');
    const [accountSuccess, setAccountSuccess] = useState('');
    const [showAccountPassword, setShowAccountPassword] = useState(false);

    const [formData, setFormData] = useState({
        employee_code: '',
        first_name: '',
        last_name: '',
        email: '',
        phone: '',
        department: '',
        position: '',
        hourly_rate: '',
        employment_status: 'Active',
        date_hired: '',
    });

    const fetchEmployees = async () => {
        try {
            setLoading(true);
            setError('');

            const token = localStorage.getItem('token');

            const response = await fetch(
                `${API_BASE_URL}/api/employees`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Failed to load employees.');
            }

            setEmployees(data.data || []);

        } catch (error) {
            setError(error.message);
        } finally {
            setLoading(false);
        }
    };

    const handleFormChange = (event) => {
        const { name, value } = event.target;

        setFormData(previous => ({
            ...previous,
            [name]: value,
        }));
    };

    const handleAddEmployee = async (event) => {
        event.preventDefault();

        try {
            setSaving(true);
            setFormError('');
            setSuccess('');

            const token = localStorage.getItem('token');

            const response = await fetch(
                `${API_BASE_URL}/api/employees`,
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify(formData),
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Failed to add employee.');
            }

            setSuccess('Employee added successfully.');
            setShowAddForm(false);

            setFormData({
                employee_code: '',
                first_name: '',
                last_name: '',
                email: '',
                phone: '',
                department: '',
                position: '',
                hourly_rate: '',
                employment_status: 'Active',
                date_hired: '',
            });

            await fetchEmployees();

        } catch (error) {
            setFormError(error.message);
        } finally {
            setSaving(false);
        }
    };

    const handleEditEmployee = (employee) => {
        setEditingEmployee(employee);

        setFormData({
            employee_code: employee.employee_code || '',
            first_name: employee.first_name || '',
            last_name: employee.last_name || '',
            email: employee.email || '',
            phone: employee.phone || '',
            department: employee.department || '',
            position: employee.position || '',
            hourly_rate: employee.hourly_rate ?? '',
            employment_status: employee.employment_status || 'Active',
            date_hired: employee.date_hired
                ? String(employee.date_hired).slice(0, 10)
                : '',
        });

        setFormError('');
        setSuccess('');
        setShowAddForm(true);
    };


    const handleUpdateEmployee = async (event) => {
        event.preventDefault();

        if (!editingEmployee) return;

        try {
            setSaving(true);
            setFormError('');
            setSuccess('');

            const token = localStorage.getItem('token');

            const response = await fetch(
                `${API_BASE_URL}/api/employees/${editingEmployee.employee_id}`,
                {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify(formData),
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Failed to update employee.');
            }

            setSuccess('Employee updated successfully.');
            setShowAddForm(false);
            setEditingEmployee(null);

            setFormData({
                employee_code: '',
                first_name: '',
                last_name: '',
                email: '',
                phone: '',
                department: '',
                position: '',
                hourly_rate: '',
                employment_status: 'Active',
                date_hired: '',
            });

            await fetchEmployees();

        } catch (error) {
            setFormError(error.message);
        } finally {
            setSaving(false);
        }
    };

    const handleCreateAccount = async (event) => {
        event.preventDefault();

        if (!createAccountEmployee) return;

        setAccountSaving(true);
        setAccountError('');
        setAccountSuccess('');

        try {
            const token = localStorage.getItem('token');

            const response = await fetch(`${API_BASE_URL}/api/users`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    employee_id: createAccountEmployee.employee_id,
                    email: accountEmail,
                    password: accountPassword,
                }),
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || 'Failed to create Staff account.');
            }

            setAccountSuccess('Staff account created successfully!');
            setCreateAccountEmployee(null);
            setAccountEmail('');
            setAccountPassword('');

            await fetchEmployees();

        } catch (error) {
            setAccountError(error.message);
        } finally {
            setAccountSaving(false);
        }
    };


    useEffect(() => {
        fetchEmployees();
    }, []);


    useEffect(() => {
        if (!success) return;

        const timer = setTimeout(() => {
            setSuccess('');
        }, 2500);

        return () => clearTimeout(timer);
    }, [success]);

    const departments = [
        'All',
        ...new Set(
            employees
                .map(employee => employee.department)
                .filter(Boolean)
        ),
    ];

    const filteredEmployees = employees.filter(employee => {
        const fullName =
            `${employee.first_name} ${employee.last_name}`.toLowerCase();

        const searchTerm = search.toLowerCase();

        const searchMatch =
            fullName.includes(searchTerm) ||
            String(employee.employee_code || '').toLowerCase().includes(searchTerm) ||
            String(employee.email || '').toLowerCase().includes(searchTerm);

        const departmentMatch =
            departmentFilter === 'All' ||
            employee.department === departmentFilter;

        const statusMatch =
            statusFilter === 'All' ||
            employee.employment_status === statusFilter;

        return searchMatch && departmentMatch && statusMatch;
    });

    const activeCount = employees.filter(
        employee => employee.employment_status === 'Active'
    ).length;

    const inactiveCount = employees.filter(
        employee => employee.employment_status === 'Inactive'
    ).length;

    return (
        <div className="tymly-page">
            <DashboardBackground />
            <DashboardSidebar role="admin" />

            <main className="tymly-main">
            
                <div className="tymly-page-container">

                    {/* PAGE HEADER */}
                    <header className="tymly-header">
                        <div className="tymly-dashboard-brand">
                            <div className="tymly-dashboard-logo">
                                <svg
                                    width="29"
                                    height="29"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="#A9DCEC"
                                    strokeWidth="1.9"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                >
                                    <path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                                    <circle cx="10" cy="7" r="4" />
                                    <path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
                                </svg>
                            </div>

                            <div>
                                <h1 className="tymly-dashboard-brand-name">
                                    TYMLY<span>.</span>
                                </h1>

                                <p className="tymly-dashboard-brand-label">
                                    EMPLOYEE MANAGEMENT
                                </p>
                            </div>
                        </div>

                        <div className="tymly-dashboard-portal">
                            <span className="tymly-dashboard-portal-dot" />
                            <span className="tymly-dashboard-portal-text">
                                ADMIN PORTAL
                            </span>
                        </div>
                    </header>

                    {/* PAGE INTRO */}
                    <section className="tymly-page-intro">
                        <p className="tymly-eyebrow">
                            ADMINISTRATOR / EMPLOYEES
                        </p>

                        <h2 className="tymly-page-title">
                            Employee Management
                        </h2>

                        <p className="tymly-page-description">
                            Manage employee information, employment details, and staff accounts.
                        </p>

                        <div className="tymly-title-accent" />
                    </section>

                    {/* STATISTICS */}
                    <div className="tymly-dashboard-stat-grid">

                        <div className="tymly-glass-card">
                            <div className="tymly-stat-card-content">
                                <div>
                                    <p className="tymly-stat-card-label">
                                        Total Employees
                                    </p>

                                    <h2 className="tymly-stat-card-value">
                                        {employees.length}
                                    </h2>

                                    <p className="tymly-stat-card-description">
                                        Registered employee records
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="tymly-glass-card">
                            <div className="tymly-stat-card-content">
                                <div>
                                    <p className="tymly-stat-card-label">
                                        Active Employees
                                    </p>

                                    <h2 className="tymly-stat-card-value">
                                        {activeCount}
                                    </h2>

                                    <p className="tymly-stat-card-description">
                                        Currently active employees
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="tymly-glass-card">
                            <div className="tymly-stat-card-content">
                                <div>
                                    <p className="tymly-stat-card-label">
                                        Inactive Employees
                                    </p>

                                    <h2 className="tymly-stat-card-value">
                                        {inactiveCount}
                                    </h2>

                                    <p className="tymly-stat-card-description">
                                        Employees not currently active
                                    </p>
                                </div>
                            </div>
                        </div>

                    </div>

                    {/* EMPLOYEE RECORDS PANEL */}
                    <section className="tymly-glass-card mt-6 !p-4 sm:mt-8 sm:!p-7">

                        {/* Panel heading */}
                        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

                            <div>
                                <h2 className="tymly-section-title">
                                    Employee Directory
                                </h2>

                                <p className="tymly-section-description">
                                    {filteredEmployees.length} employee(s) found
                                </p>
                            </div>

                            <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center">

                                <button
                                    onClick={() => {
                                        setEditingEmployee(null);
                                        setFormData({
                                            employee_code: '',
                                            first_name: '',
                                            last_name: '',
                                            email: '',
                                            phone: '',
                                            department: '',
                                            position: '',
                                            hourly_rate: '',
                                            employment_status: 'Active',
                                            date_hired: '',
                                        });
                                        setShowAddForm(true);
                                        setSuccess('');
                                        setFormError('');
                                    }}
                                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#A9DCEC]/50 bg-[#A9DCEC]/20 px-4 py-2.5 text-sm font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] backdrop-blur-xl transition hover:bg-[#A9DCEC]/30 sm:w-auto"
                                >
                                    <span className="text-lg leading-none">+</span>
                                    Add Employee
                                </button>

                                <button
                                    onClick={fetchEmployees}
                                    disabled={loading}
                                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/30 bg-white/[0.12] px-4 py-3 text-sm font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] backdrop-blur-xl transition hover:border-[#A9DCEC]/60 hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                                >
                                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                                        <path d="M20 7v5h-5M4 17v-5h5" />
                                        <path d="M5.6 9a7 7 0 0 1 11.8-2L20 12M4 12l2.6 5a7 7 0 0 0 11.8-2" />
                                    </svg>
                                    Refresh Records
                                </button>
                            </div>
                        </div>

                        {/* SEARCH AND FILTERS */}
                        <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">

                            <div className="relative">
                                <svg className="absolute left-4 top-1/2 -translate-y-1/2 text-[#A9DCEC]" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                                    <circle cx="11" cy="11" r="8" />
                                    <path d="m21 21-4.35-4.35" />
                                </svg>

                                <input
                                    type="text"
                                    placeholder="Search name, code, or email..."
                                    value={search}
                                    onChange={event => setSearch(event.target.value)}
                                    className="tymly-input w-full min-w-0 !pl-11"
                                />
                            </div>

                            <select
                                value={departmentFilter}
                                onChange={event => setDepartmentFilter(event.target.value)}
                                className="tymly-select w-full"
                            >
                                {departments.map(department => (
                                    <option key={department} value={department}>
                                        {department === 'All' ? 'All Departments' : department}
                                    </option>
                                ))}
                            </select>

                            <select
                                value={statusFilter}
                                onChange={event => setStatusFilter(event.target.value)}
                                className="tymly-select w-full"
                            >
                                <option value="All">All Statuses</option>
                                <option value="Active">Active</option>
                                <option value="Inactive">Inactive</option>
                            </select>

                        </div>

                     </section>

                        {/* EMPLOYEE TABLE */}

                        {/* ERROR */}
                        {!loading && error && (
                            <div className="tymly-dashboard-message">
                                {error}

                                <button
                                    onClick={fetchEmployees}
                                    className="ml-2 font-semibold underline"
                                >
                                    Try again
                                </button>
                            </div>
                        )}
                        
                        {!error && (
                            <div className="tymly-glass-card mt-6 !p-0">
                                <div className="tymly-dashboard-table-wrapper">
                                    <table className="tymly-dashboard-table min-w-[1050px]">
                                       <thead>
                                            <tr>
                                                <th className="px-4 py-4 font-semibold">Employee</th>
                                                <th className="px-4 py-4 font-semibold">Contact Details</th>
                                                <th className="px-4 py-4 font-semibold">Employee Code</th>
                                                <th className="px-4 py-4 font-semibold">Department</th>
                                                <th className="px-4 py-4 font-semibold">Position</th>
                                                <th className="px-4 py-4 font-semibold">Hourly Rate</th>
                                                <th className="px-4 py-4 font-semibold">Status</th>
                                                <th className="px-4 py-4 text-center font-semibold">Actions</th>
                                            </tr>
                                        </thead>

                                        <tbody>
                                            {loading && (
                                                <tr>
                                                    <td colSpan="8" className="!whitespace-normal">
                                                        <div className="tymly-loading-container">
                                                            <div className="tymly-loading-spinner" />
                                                            <p className="tymly-loading-text">
                                                                Loading employee records...
                                                            </p>
                                                        </div>
                                                    </td>
                                                </tr>
                                            )}

                                            {!loading && filteredEmployees.map(employee => (
                                                <tr key={employee.employee_id}>
                                                    {/* EMPLOYEE NAME */}
                                                    <td>
                                                        <p className="tymly-table-employee">
                                                            {employee.first_name} {employee.last_name}
                                                        </p>
                                                    </td>

                                                    {/* CONTACT DETAILS */}
                                                    <td>
                                                        <p>
                                                            {employee.email || '—'}
                                                        </p>

                                                        <p className="mt-1 text-xs text-white/50">
                                                            {employee.phone || 'No phone number'}
                                                        </p>
                                                    </td>

                                                    {/* EMPLOYEE CODE */}
                                                    <td>
                                                        {employee.employee_code}
                                                    </td>

                                                    {/* DEPARTMENT */}
                                                    <td>
                                                        {employee.department || '—'}
                                                    </td>

                                                    {/* POSITION */}
                                                    <td>
                                                        {employee.position || '—'}
                                                    </td>

                                                    {/* HOURLY RATE */}
                                                    <td>
                                                        <span className="tymly-table-highlight">
                                                            ₱{Number(employee.hourly_rate).toFixed(2)}
                                                        </span>
                                                    </td>

                                                    {/* STATUS */}
                                                    <td>
                                                        <span
                                                            className={`tymly-status-badge ${
                                                                employee.employment_status === 'Active'
                                                                    ? 'bg-[#A9DCEC]/15 text-[#C8F1FF]'
                                                                    : 'bg-white/10 text-white/60'
                                                            }`}
                                                        >
                                                            {employee.employment_status}
                                                        </span>
                                                    </td>

                                                    {/* ACTIONS */}
                                                    <td>
                                                        <div className="flex items-center justify-center gap-2">
                                                            <button
                                                                type="button"
                                                                onClick={() => setSelectedEmployee(employee)}
                                                                className="whitespace-nowrap rounded-lg border border-[#A9DCEC]/20 bg-[#A9DCEC]/10 px-3 py-2 text-xs font-medium text-[#A9DCEC] transition hover:bg-[#A9DCEC]/20"
                                                            >
                                                                View
</button>

                                                            <button
                                                                type="button"
                                                                onClick={() => handleEditEmployee(employee)}
                                                                className="rounded-lg border border-amber-300/40 bg-amber-300/15 px-4 py-2 text-xs font-semibold text-amber-100 transition hover:bg-amber-300/25"
                                                            >
                                                                Edit
                                                            </button>

                                                            {employee.user_id ? (
                                                                <span className="whitespace-nowrap rounded-full bg-green-400/10 px-3 py-2 text-xs font-medium text-green-300">
                                                                    <span className="mr-1">✓</span>
                                                                    Created
                                                                </span>
                                                            ) : (
                                                                <button
                                                                    type="button"
                                                                    onClick={() => {
                                                                        setCreateAccountEmployee(employee);
                                                                        setAccountEmail('');
                                                                        setAccountPassword('');
                                                                        setAccountError('');
                                                                        setAccountSuccess('');
                                                                    }}
                                                                    className="rounded-lg border border-purple-300/40 bg-purple-300/15 px-3 py-2 text-xs font-semibold text-purple-100 transition hover:bg-purple-300/25"
                                                                >
                                                                    Create Account
                                                                </button>
                                                            )}
                                                        </div>
                                                    </td>

                                                </tr>
                                            ))}

                                            {!loading && filteredEmployees.length === 0 && (
                                                <tr>
                                                    <td colSpan="8" className="tymly-dashboard-message">
                                                        No employee records found.
                                                    </td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                            </div>

                            </div>
                        )}

                    {/* CENTERED SUCCESS NOTIFICATION */}
                    {success && (
                        <div className="pointer-events-none fixed inset-0 z-[100] flex items-center justify-center bg-[#071827]/30 p-4 backdrop-blur-[2px]">
                            <div
                                role="status"
                                aria-live="polite"
                                className="flex w-full max-w-sm flex-col items-center rounded-2xl border border-white/25 bg-gradient-to-br from-[#17445D] to-[#10283E] px-8 py-8 text-center shadow-2xl"
                            >
                                <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full border border-emerald-300/30 bg-emerald-400/15">
                                    <svg
                                        width="32"
                                        height="32"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="#86EFAC"
                                        strokeWidth="2.5"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    >
                                        <path d="m5 12 4 4L19 6" />
                                    </svg>
                                </div>

                                <h3 className="text-xl font-bold text-white">
                                    {success === 'Employee updated successfully.'
                                        ? 'Employee Updated!'
                                        : 'Employee Added!'}
                                </h3>

                                <p className="mt-2 text-sm text-[#C8D9E6]">
                                    {success === 'Employee updated successfully.'
                                        ? 'The employee information has been successfully updated.'
                                        : 'The employee has been successfully added to the directory.'}
                                </p>
                            </div>
                        </div>
                    )}

                    {/* VIEW EMPLOYEE DETAILS MODAL */}
                    {selectedEmployee && (
                        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 p-4">

                            <div className="max-h-[90dvh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/25 bg-gradient-to-br from-[#17445D] to-[#10283E] p-4 shadow-2xl sm:p-8">

                                {/* MODAL HEADER */}
                                <div className="mb-7 flex items-start justify-between gap-4">
                                    <div>
                                        <p className="text-xs font-bold tracking-[0.2em] text-[#A9DCEC]">
                                            EMPLOYEE RECORD
                                        </p>

                                        <h2 className="mt-2 text-2xl font-bold text-white">
                                            Employee Details
                                        </h2>

                                        <p className="mt-1 text-sm text-[#C8D9E6]">
                                            {selectedEmployee.first_name} {selectedEmployee.last_name}
                                            {' · '}
                                            {selectedEmployee.employee_code}
                                        </p>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => setSelectedEmployee(null)}
                                        className="rounded-lg border border-[#A9DCEC]/20 bg-[#A9DCEC]/10 px-3 py-2 text-xl text-[#DDF7FF] transition hover:bg-[#A9DCEC]/20 hover:text-white"
                                        aria-label="Close employee details"
                                    >
                                        ×
                                    </button>
                                </div>

                                {/* EMPLOYEE STATUS */}
                                <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.04] p-4">
                                    <div>
                                        <p className="text-xs text-[#A9DCEC]">
                                            Employment Status
                                        </p>
                                        <p className="mt-1 text-sm font-medium text-white">
                                            {selectedEmployee.employment_status}
                                        </p>
                                    </div>

                                    <span className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                                        selectedEmployee.employment_status === 'Active'
                                            ? 'border-[#A9DCEC]/40 bg-[#A9DCEC]/15 text-[#C8F1FF]'
                                            : 'border-white/20 bg-white/10 text-white/60'
                                    }`}>
                                        {selectedEmployee.employment_status}
                                    </span>
                                </div>

                                {/* PERSONAL INFORMATION */}
                                <div className="mb-5">
                                    <h3 className="text-base font-semibold text-white">
                                        Personal Information
                                    </h3>

                                    <div className="mt-3 grid grid-cols-1 gap-4 rounded-xl border border-white/10 bg-white/[0.04] p-4 sm:grid-cols-2">
                                        <div>
                                            <p className="text-xs text-[#A9DCEC]">First Name</p>
                                            <p className="mt-1 text-sm text-white">
                                                {selectedEmployee.first_name}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-xs text-[#A9DCEC]">Last Name</p>
                                            <p className="mt-1 text-sm text-white">
                                                {selectedEmployee.last_name}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                {/* CONTACT DETAILS */}
                                <div className="mb-5">
                                    <h3 className="text-base font-semibold text-white">
                                        Contact Details
                                    </h3>

                                    <div className="mt-3 grid grid-cols-1 gap-4 rounded-xl border border-white/10 bg-white/[0.04] p-4 sm:grid-cols-2">
                                        <div>
                                            <p className="text-xs text-[#A9DCEC]">Email</p>
                                            <p className="mt-1 break-all text-sm text-white">
                                                {selectedEmployee.email || '—'}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-xs text-[#A9DCEC]">Phone Number</p>
                                            <p className="mt-1 text-sm text-white">
                                                {selectedEmployee.phone || '—'}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                {/* EMPLOYMENT DETAILS */}
                                <div className="mb-6">
                                    <h3 className="text-base font-semibold text-white">
                                        Employment Details
                                    </h3>

                                    <div className="mt-3 grid grid-cols-1 gap-4 rounded-xl border border-white/10 bg-white/[0.04] p-4 sm:grid-cols-2">
                                        <div>
                                            <p className="text-xs text-[#A9DCEC]">Employee Code</p>
                                            <p className="mt-1 text-sm text-white">
                                                {selectedEmployee.employee_code}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-xs text-[#A9DCEC]">Department</p>
                                            <p className="mt-1 text-sm text-white">
                                                {selectedEmployee.department || '—'}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-xs text-[#A9DCEC]">Position</p>
                                            <p className="mt-1 text-sm text-white">
                                                {selectedEmployee.position || '—'}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-xs text-[#A9DCEC]">Hourly Rate</p>
                                            <p className="mt-1 text-sm font-semibold text-[#C8F1FF]">
                                                ₱{Number(selectedEmployee.hourly_rate).toFixed(2)}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-xs text-[#A9DCEC]">Date Hired</p>
                                            <p className="mt-1 text-sm text-white">
                                                {selectedEmployee.date_hired
                                                    ? new Date(selectedEmployee.date_hired).toLocaleDateString('en-PH', {
                                                        year: 'numeric',
                                                        month: 'long',
                                                        day: 'numeric',
                                                    })
                                                    : '—'}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                {/* CLOSE BUTTON */}
                                <div className="mt-6 flex justify-end">
                                    <button
                                        type="button"
                                        onClick={() => setSelectedEmployee(null)}
                                        className="rounded-xl border border-[#A9DCEC]/30 bg-gradient-to-r from-[#A9DCEC] to-[#E8FAFF] px-5 py-2.5 text-sm font-semibold text-[#10283E] shadow-sm transition hover:brightness-105"
                                    >
                                        Close
                                    </button>
                                </div>

                            </div>
                        </div>
                    )}

                    {/* CREATE STAFF ACCOUNT MODAL */}
                    {createAccountEmployee && (
                        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-[#071827]/75 p-4 backdrop-blur-sm">
                            <div className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-2xl border border-white/25 bg-gradient-to-br from-[#17445D] to-[#10283E] p-4 shadow-2xl sm:p-8">

                                {/* MODAL HEADER */}
                                <div className="mb-6 flex items-start justify-between gap-4">
                                    <div>
                                        <p className="text-xs font-bold tracking-[0.2em] text-[#A9DCEC]">
                                            STAFF ACCOUNT
                                        </p>

                                        <h2 className="mt-2 text-2xl font-bold text-white">
                                            Create Login Account
                                        </h2>

                                        <p className="mt-2 text-sm text-[#C8D9E6]">
                                            Create a Staff login for this employee.
                                        </p>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => setCreateAccountEmployee(null)}
                                        className="rounded-lg border border-[#A9DCEC]/20 bg-[#A9DCEC]/10 px-3 py-2 text-xl text-[#DDF7FF] transition hover:bg-[#A9DCEC]/20 hover:text-white"
                                        aria-label="Close account form"
                                    >
                                        ×
                                    </button>
                                </div>

                                {/* SELECTED EMPLOYEE */}
                                <div className="mb-6 rounded-xl border border-white/15 bg-white/[0.08] p-4">
                                    <p className="text-xs text-white/50">
                                        Employee
                                    </p>

                                    <p className="mt-1 font-semibold text-white">
                                        {createAccountEmployee.first_name} {createAccountEmployee.last_name}
                                    </p>

                                    <p className="mt-1 text-xs text-[#C8D9E6]">
                                        {createAccountEmployee.employee_code}
                                    </p>
                                </div>

                                {/* ACCOUNT FORM */}
                                <form onSubmit={handleCreateAccount}>

                                    {/* LOGIN EMAIL */}
                                    <div className="mb-5">
                                        <label className="mb-2 block text-sm text-[#C8D9E6]">
                                            Login Email *
                                        </label>
                                        <input
                                            type="email"
                                            value={accountEmail}
                                            onChange={(event) => setAccountEmail(event.target.value)}
                                            required
                                            maxLength={150}
                                            placeholder="e.g. staff.jdoe@tymly.local"
                                            autoComplete="off"
                                            className="tymly-input w-full"
                                        />
                                        <p className="mt-2 text-xs text-white/45">
                                            This email will be used to log in to TYMLY.
                                        </p>
                                    </div>

                                    {/* INITIAL PASSWORD */}
                                    <div className="relative">
                                        <input
                                            type={showAccountPassword ? 'text' : 'password'}
                                            value={accountPassword}
                                            onChange={(event) => setAccountPassword(event.target.value)}
                                            required
                                            minLength={8}
                                            placeholder="At least 8 characters"
                                            className="tymly-input w-full !pr-16"
                                        />

                                        <button
                                            type="button"
                                            onClick={() => setShowAccountPassword(!showAccountPassword)}
                                            className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-medium text-[#A9DCEC] hover:text-white"
                                        >
                                            {showAccountPassword ? 'Hide' : 'Show'}
                                        </button>
                                    </div>

                                    {/* ERROR MESSAGE */}
                                    {accountError && (
                                        <div className="mb-5 rounded-xl border border-red-300/30 bg-red-500/10 p-3 text-sm text-red-200">
                                            {accountError}
                                        </div>
                                    )}

                                    {/* SUCCESS MESSAGE */}
                                    {accountSuccess && (
                                        <div className="mb-5 rounded-xl border border-green-300/30 bg-green-500/10 p-3 text-sm text-green-200">
                                            {accountSuccess}
                                        </div>
                                    )}

                                    {/* BUTTONS */}
                                    <div className="mt-7 flex flex-col-reverse justify-end gap-3 sm:flex-row">
                                        <button
                                            type="button"
                                            onClick={() => setCreateAccountEmployee(null)}
                                            className="rounded-xl border border-[#A9DCEC]/25 bg-[#A9DCEC]/10 px-6 py-3 text-sm font-medium text-[#DDF7FF] transition hover:bg-[#A9DCEC]/20 hover:text-white"
                                        >
                                            Cancel
                                        </button>

                                        <button
                                            type="submit"
                                            disabled={accountSaving}
                                            className="rounded-xl border border-[#A9DCEC]/40 bg-gradient-to-r from-[#A9DCEC] to-[#E8FAFF] px-6 py-3 text-sm font-semibold text-[#10283E] shadow-lg shadow-[#A9DCEC]/10 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
                                        >
                                            {accountSaving ? 'Creating Account...' : 'Create Account'}
                                        </button>
                                    </div>

                                </form>
                            </div>
                        </div>
                    )}

                    {/* ADD EMPLOYEE MODAL */}
                    {showAddForm && (
                        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#071827]/75 p-4 backdrop-blur-sm">
                            <div className="max-h-[90dvh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-white/25 bg-gradient-to-br from-[#17445D] to-[#10283E] p-4 shadow-2xl sm:p-8">

                                <div className="mb-7 flex items-start justify-between gap-4">
                                    <div>
                                        <p className="text-xs font-bold tracking-[0.2em] text-[#A9DCEC]">
                                            EMPLOYEE RECORD
                                        </p>

                                        <h2 className="mt-2 text-2xl font-bold text-white">
                                            {editingEmployee ? 'Edit Employee' : 'Add New Employee'}
                                        </h2>

                                        <p className="mt-1 text-sm text-[#C8D9E6]">
                                            {editingEmployee
                                                ? 'Update the employee information below.'
                                                : "Enter the employee's information below."}
                                        </p>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => {
                                            setShowAddForm(false);
                                            setFormError('');
                                        }}
                                        className="rounded-lg border border-[#A9DCEC]/20 bg-[#A9DCEC]/10 px-3 py-2 text-xl text-[#DDF7FF] transition hover:bg-[#A9DCEC]/20 hover:text-white"
                                        aria-label="Close form"
                                    >
                                        x
                                    </button>
                                </div>

                                <form onSubmit={editingEmployee ? handleUpdateEmployee : handleAddEmployee}>

                                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

                                        {/* EMPLOYEE CODE */}
                                        <div>
                                            <label className="mb-2 block text-sm text-[#C8D9E6]">
                                                Employee Code *
                                            </label>
                                            <input
                                                type="text"
                                                name="employee_code"
                                                value={formData.employee_code}
                                                onChange={handleFormChange}
                                                required
                                                className="tymly-input w-full"
                                                placeholder="e.g. EMP-001"
                                            />
                                        </div>

                                        {/* DATE HIRED */}
                                        <div>
                                            <label className="mb-2 block text-sm text-[#C8D9E6]">
                                                Date Hired
                                            </label>
                                            <input
                                                type="date"
                                                name="date_hired"
                                                value={formData.date_hired}
                                                onChange={handleFormChange}
                                                className="tymly-input w-full"
                                            />
                                        </div>

                                        {/* PERSONAL INFORMATION */}
                                        <div className="sm:col-span-2">
                                            <p className="border-b border-white/15 pb-2 text-xs font-bold tracking-widest text-[#A9DCEC]">
                                                PERSONAL INFORMATION
                                            </p>
                                        </div>

                                        {/* FIRST NAME */}
                                        <div>
                                            <label className="mb-2 block text-sm text-[#C8D9E6]">
                                                First Name *
                                            </label>
                                            <input
                                                type="text"
                                                name="first_name"
                                                value={formData.first_name}
                                                onChange={handleFormChange}
                                                required
                                                className="tymly-input w-full"
                                                placeholder="First name"
                                            />
                                        </div>

                                        {/* LAST NAME */}
                                        <div>
                                            <label className="mb-2 block text-sm text-[#C8D9E6]">
                                                Last Name *
                                            </label>
                                            <input
                                                type="text"
                                                name="last_name"
                                                value={formData.last_name}
                                                onChange={handleFormChange}
                                                required
                                                className="tymly-input w-full"
                                                placeholder="Last name"
                                            />
                                        </div>

                                        {/* CONTACT DETAILS HEADING */}
                                        <div className="sm:col-span-2">
                                            <p className="border-b border-white/15 pb-2 text-xs font-bold tracking-widest text-[#A9DCEC]">
                                                CONTACT DETAILS
                                            </p>
                                        </div>

                                        {/* EMAIL */}
                                        <div>
                                            <label className="mb-2 block text-sm text-[#C8D9E6]">
                                                Email *
                                            </label>
                                            <input
                                                type="email"
                                                name="email"
                                                value={formData.email}
                                                onChange={handleFormChange}
                                                required
                                                className="tymly-input w-full"
                                                placeholder="employee@example.com"
                                            />
                                        </div>

                                        {/* PHONE */}
                                        <div>
                                            <label className="mb-2 block text-sm text-[#C8D9E6]">
                                                Phone Number
                                            </label>
                                            <input
                                                type="text"
                                                name="phone"
                                                value={formData.phone}
                                                onChange={handleFormChange}
                                                className="tymly-input w-full"
                                                placeholder="Phone number"
                                            />
                                        </div>

                                        {/* EMPLOYMENT DETAILS HEADING */}
                                        <div className="sm:col-span-2">
                                            <p className="border-b border-white/15 pb-2 text-xs font-bold tracking-widest text-[#A9DCEC]">
                                                EMPLOYMENT DETAILS
                                            </p>
                                        </div>

                                        {/* DEPARTMENT */}
                                        <div>
                                            <label className="mb-2 block text-sm text-[#C8D9E6]">
                                                Department
                                            </label>
                                            <input
                                                type="text"
                                                name="department"
                                                value={formData.department}
                                                onChange={handleFormChange}
                                                className="tymly-input w-full"
                                                placeholder="e.g. IT"
                                            />
                                        </div>

                                        {/* POSITION */}
                                        <div>
                                            <label className="mb-2 block text-sm text-[#C8D9E6]">
                                                Position
                                            </label>
                                            <input
                                                type="text"
                                                name="position"
                                                value={formData.position}
                                                onChange={handleFormChange}
                                                className="tymly-input w-full"
                                                placeholder="e.g. IT Assistant"
                                            />
                                        </div>

                                        {/* HOURLY RATE */}
                                        <div>
                                            <label className="mb-2 block text-sm text-[#C8D9E6]">
                                                Hourly Rate *
                                            </label>
                                            <input
                                                type="number"
                                                name="hourly_rate"
                                                value={formData.hourly_rate}
                                                onChange={handleFormChange}
                                                required
                                                min="0"
                                                step="0.01"
                                                className="tymly-input w-full"
                                                placeholder="e.g. 180.00"
                                            />
                                        </div>

                                        {/* EMPLOYMENT STATUS */}
                                        <div>
                                            <label className="mb-2 block text-sm text-[#C8D9E6]">
                                                Employment Status
                                            </label>
                                            <select
                                                name="employment_status"
                                                value={formData.employment_status}
                                                onChange={handleFormChange}
                                                className="tymly-select w-full"
                                            >
                                                <option value="Active">Active</option>
                                                <option value="Inactive">Inactive</option>
                                            </select>
                                        </div>

                                    </div>


                                    {formError && (
                                        <div className="mt-5 rounded-xl border border-red-300/30 bg-red-500/10 p-3 text-sm text-red-200">
                                            {formError}
                                        </div>
                                    )}

                                    <div className="mt-8 flex flex-col-reverse justify-end gap-3 sm:flex-row">
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setShowAddForm(false);
                                                setFormError('');
                                            }}
                                            className="rounded-xl border border-[#A9DCEC]/25 bg-[#A9DCEC]/10 px-6 py-3 text-sm font-medium text-[#DDF7FF] transition hover:bg-[#A9DCEC]/20 hover:text-white"
                                        >
                                            Cancel
                                        </button>

                                        <button
                                            type="submit"
                                            disabled={saving}
                                            className="rounded-xl border border-[#A9DCEC]/40 bg-gradient-to-r from-[#A9DCEC] to-[#E8FAFF] px-6 py-3 text-sm font-semibold text-[#10283E] shadow-lg shadow-[#A9DCEC]/10 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
                                        >
                                            {saving ? 'Saving...' : editingEmployee
                                                    ? 'Update Employee' : 'Save Employee'}
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    )}

                    {/* FOOTER */}
                    <footer className="mt-8 pb-4 text-center text-xs text-white/40">
                        TYMLY · Employee Timekeeping and Payroll Management System
                    </footer>

                </div>
            </main>
        </div>
    );
}

export default Employees;
