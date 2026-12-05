import API_BASE_URL from '../api';
import { useEffect, useState } from 'react';

import DashboardBackground from '../components/DashboardBackground';
import DashboardSidebar from '../components/DashboardSidebar';

function AdminLeave() {
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');

    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(20);

    const [selectedRequest, setSelectedRequest] = useState(null);
    const [adminRemarks, setAdminRemarks] = useState('');

    const [reviewing, setReviewing] = useState(false);
    const [reviewMessage, setReviewMessage] = useState('');
    const [confirmStatus, setConfirmStatus] = useState(null);

    // Fetch all leave requests
    const fetchLeaveRequests = async () => {
        try {
            setLoading(true);
            setError('');

            const response = await fetch(
                `${API_BASE_URL}/api/admin/leave`,
                {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem('token')}`,
                    },
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || 'Failed to load leave requests.'
                );
            }

            setRequests(data.data || []);

            // Keep selected request updated after refreshing
            if (selectedRequest) {
                const updatedRequest = (data.data || []).find(
                    (request) =>
                        request.request_id === selectedRequest.request_id
                );

                setSelectedRequest(updatedRequest || null);
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    // Reset pagination when search or filter changes
    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm, statusFilter, pageSize]);

    // Approve or reject a leave request
    const handleReview = async () => {
        if (!selectedRequest || !confirmStatus) return;

        try {
            setReviewing(true);
            setReviewMessage('');

            const response = await fetch(
                `${API_BASE_URL}/api/admin/leave/${selectedRequest.request_id}`,
                {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${localStorage.getItem('token')}`,
                    },
                    body: JSON.stringify({
                        status: confirmStatus,
                        admin_remarks: adminRemarks.trim(),
                    }),
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || 'Failed to review leave request.'
                );
            }

            // Close confirmation and details after successful review
            setConfirmStatus(null);
            setSelectedRequest(null);
            setAdminRemarks('');
            setReviewMessage('');

            await fetchLeaveRequests();
        } catch (err) {
            setReviewMessage(err.message);
        } finally {
            setReviewing(false);
        }
    };

    useEffect(() => {
        fetchLeaveRequests();
        // Initial page load only
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Search and status filtering
    const filteredRequests = requests.filter((request) => {
        const employeeName =
            `${request.first_name || ''} ${request.last_name || ''}`
                .toLowerCase();

        const employeeCode = (request.employee_code || '').toLowerCase();
        const search = searchTerm.toLowerCase();

        const matchesSearch =
            employeeName.includes(search) ||
            employeeCode.includes(search);

        const matchesStatus =
            statusFilter === 'all' ||
            (request.status || '').toLowerCase() === statusFilter;

        return matchesSearch && matchesStatus;
    });

    // Pagination
    const totalPages = Math.max(
        1,
        Math.ceil(filteredRequests.length / pageSize)
    );

    const paginatedRequests = filteredRequests.slice(
        (currentPage - 1) * pageSize,
        currentPage * pageSize
    );

    const startRecord =
        filteredRequests.length === 0
            ? 0
            : (currentPage - 1) * pageSize + 1;

    const endRecord = Math.min(
        currentPage * pageSize,
        filteredRequests.length
    );

    // Summary counts
    const totalRequests = requests.length;

    const pendingRequests = requests.filter(
        (request) => request.status === 'Pending'
    ).length;

    const approvedRequests = requests.filter(
        (request) => request.status === 'Approved'
    ).length;

    const rejectedRequests = requests.filter(
        (request) => request.status === 'Rejected'
    ).length;

    // Format database dates without timezone shifting
    const formatDate = (date) => {
        if (!date) return '—';

        const [year, month, day] = date.toString().slice(0, 10).split('-');

        return new Date(
            Number(year),
            Number(month) - 1,
            Number(day)
        ).toLocaleDateString('en-PH', {
            month: 'long',
            day: 'numeric',
            year: 'numeric',
        });
    };

    const closeDetails = () => {
        if (reviewing) return;

        setSelectedRequest(null);
        setAdminRemarks('');
        setReviewMessage('');
        setConfirmStatus(null);
    };

    return (
        <div className="tymly-page">
            <DashboardBackground />
            <DashboardSidebar role="admin" />

            <main className="relative z-10 min-h-screen min-w-0 flex-1 overflow-hidden px-4 py-8 sm:px-8 lg:px-10">
                <div className="relative z-10 mx-auto max-w-7xl">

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
                                    strokeWidth="1.8"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                >
                                    <path d="M8 3h8l4 4v14H4V3z" />
                                    <path d="M8 12h8M8 16h8M14 3v5h6" />
                                </svg>
                            </div>

                            <div>
                                <h1 className="tymly-dashboard-brand-name">
                                    TYMLY<span>.</span>
                                </h1>

                                <p className="tymly-dashboard-brand-label">
                                    LEAVE MANAGEMENT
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
                            ADMINISTRATOR / LEAVE
                        </p>

                        <h2 className="tymly-page-title">
                            Leave Management
                        </h2>

                        <p className="tymly-page-description">
                            Review and manage employee leave requests.
                        </p>

                        <div className="tymly-title-accent" />
                    </section>

                    {/* Summary Cards */}
                    <div className="tymly-dashboard-stat-grid tymly-leave-stat-grid">

                        <div className="tymly-glass-card">
                            <div className="tymly-stat-card-content">
                                <div>
                                    <p className="tymly-stat-card-label">Total Requests</p>
                                    <h2 className="tymly-stat-card-value">{totalRequests}</h2>
                                    <p className="tymly-stat-card-description">
                                        All employee leave requests
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="tymly-glass-card">
                            <div className="tymly-stat-card-content">
                                <div>
                                    <p className="tymly-stat-card-label">Pending Requests</p>
                                    <h2 className="tymly-stat-card-value">{pendingRequests}</h2>
                                    <p className="tymly-stat-card-description">
                                        Waiting for admin review
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="tymly-glass-card">
                            <div className="tymly-stat-card-content">
                                <div>
                                    <p className="tymly-stat-card-label">Approved Requests</p>
                                    <h2 className="tymly-stat-card-value">{approvedRequests}</h2>
                                    <p className="tymly-stat-card-description">
                                        Leave requests approved
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="tymly-glass-card">
                            <div className="tymly-stat-card-content">
                                <div>
                                    <p className="tymly-stat-card-label">Rejected Requests</p>
                                    <h2 className="tymly-stat-card-value">{rejectedRequests}</h2>
                                    <p className="tymly-stat-card-description">
                                        Leave requests rejected
                                    </p>
                                </div>
                            </div>
                        </div>

                    </div>

                    {/* Leave Requests and Filters */}
                    <div className="tymly-glass-card mt-8 sm:p-7">

                        {/* Panel Heading */}
                        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                            <div>
                                <h2 className="tymly-section-title">
                                    Leave Requests
                                </h2>
                                <p className="tymly-section-description">
                                    View and manage employee leave requests.
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={fetchLeaveRequests}
                                disabled={loading}
                                className="flex items-center justify-center gap-2 rounded-xl border border-white/30 bg-white/[0.12] px-4 py-3 text-sm font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] backdrop-blur-xl transition hover:border-[#A9DCEC]/60 hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                                    <path d="M20 7v5h-5M4 17v-5h5" />
                                    <path d="M5.6 9a7 7 0 0 1 11.8-2L20 12M4 12l2.6 5a7 7 0 0 0 11.8-2" />
                                </svg>
                                {loading ? 'Refreshing...' : 'Refresh Requests'}
                            </button>
                        </div>

                        {/* SEARCH AND FILTERS */}
                        <div className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-2">

                            {/* SEARCH EMPLOYEE */}
                            <div className="relative">
                                <svg
                                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[#A9DCEC]"
                                    width="18"
                                    height="18"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                >
                                    <circle cx="11" cy="11" r="8" />
                                    <path d="m21 21-4.35-4.35" />
                                </svg>

                                <input
                                    type="text"
                                    placeholder="Search name or employee code..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="tymly-input w-full !pl-11"
                                />
                            </div>

                            {/* STATUS FILTER */}
                            <select
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value)}
                                aria-label="Filter by leave status"
                                className="tymly-select w-full"
                            >
                                <option value="all">All Requests</option>
                                <option value="pending">Pending</option>
                                <option value="approved">Approved</option>
                                <option value="rejected">Rejected</option>
                            </select>

                        </div>
                    </div>

                    {/* Requests Table */}
                    <div className="tymly-glass-card mt-6 !p-0">

                        <div className="tymly-dashboard-table-wrapper">
                            <table className="tymly-dashboard-table min-w-[1100px]">

                                <thead className="border-b border-[#A9DCEC]/20 bg-[#17445D]/90">
                                    <tr className="text-xs font-bold uppercase tracking-wider text-[#DDF7FF]">
                                        <th className="px-5 py-7">Employee</th>
                                        <th className="px-5 py-7">Department</th>
                                        <th className="px-5 py-7">Leave Type</th>
                                        <th className="px-5 py-7">Start Date</th>
                                        <th className="px-5 py-7">End Date</th>
                                        <th className="px-5 py-7">Status</th>
                                        <th className="px-5 py-7">Actions</th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-white/10">
                                    {loading ? (
                                        <tr>
                                            <td colSpan="7" className="!whitespace-normal">
                                                <div className="tymly-loading-container">
                                                    <div className="tymly-loading-spinner" />
                                                    <p className="tymly-loading-text">
                                                        Loading leave requests...
                                                    </p>
                                                </div>
                                            </td>
                                        </tr>
                                    ) : error ? (
                                        <tr>
                                            <td colSpan="7" className="tymly-dashboard-message !text-red-300">
                                                {error}
                                            </td>
                                        </tr>
                                    ) : filteredRequests.length === 0 ? (
                                        <tr>
                                            <td colSpan="7" className="tymly-dashboard-message">
                                                No leave requests found.
                                            </td>
                                        </tr>
                                    ) : (
                                        paginatedRequests.map((request) => (
                                            <tr
                                                key={request.request_id}
                                                className="text-sm text-slate-200 transition hover:bg-white/[0.03]"
                                            >
                                                <td className="px-5 py-4">
                                                    <p className="font-medium text-white">
                                                        {request.first_name} {request.last_name}
                                                    </p>
                                                    <p className="mt-1 text-xs text-slate-400">
                                                        {request.employee_code}
                                                    </p>
                                                </td>

                                                <td className="px-5 py-4">
                                                    {request.department || '—'}
                                                </td>

                                                <td className="px-5 py-4">
                                                    {request.leave_type}
                                                </td>

                                                <td className="px-5 py-4 whitespace-nowrap">
                                                    {formatDate(request.start_date)}
                                                </td>

                                                <td className="px-5 py-4 whitespace-nowrap">
                                                    {formatDate(request.end_date)}
                                                </td>

                                                <td className="px-5 py-4">
                                                    <span
                                                        className={`rounded-full border px-3 py-1 text-xs font-medium ${
                                                            request.status === 'Pending'
                                                                ? 'border-amber-400/20 bg-amber-400/10 text-amber-300'
                                                                : request.status === 'Approved'
                                                                ? 'border-emerald-400/20 bg-emerald-400/10 text-emerald-300'
                                                                : 'border-red-400/20 bg-red-400/10 text-red-300'
                                                        }`}
                                                    >
                                                        {request.status}
                                                    </span>
                                                </td>

                                                <td className="px-5 py-4">
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            setSelectedRequest(request);
                                                            setAdminRemarks(request.admin_remarks || '');
                                                            setReviewMessage('');
                                                        }}
                                                        className="whitespace-nowrap rounded-lg border border-[#A9DCEC]/20 bg-[#A9DCEC]/10 px-3 py-2 text-xs font-medium text-[#A9DCEC] transition hover:bg-[#A9DCEC]/20"
                                                    >
                                                        View Details
                                                    </button>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>

                            </table>
                        </div>

                        {/* Pagination */}
                        <div className="tymly-pagination">

                            <div className="tymly-pagination-summary">
                                Showing {startRecord}–{endRecord} of {filteredRequests.length} leave requests
                            </div>

                            <div className="tymly-pagination-controls">

                                <div className="tymly-pagination-page-size">
                                    <label className="tymly-pagination-label">
                                        Rows per page
                                    </label>

                                    <select
                                        value={pageSize}
                                        onChange={(e) => setPageSize(Number(e.target.value))}
                                        className="tymly-select !w-auto !py-2"
                                    >
                                        <option value={10}>10</option>
                                        <option value={20}>20</option>
                                        <option value={50}>50</option>
                                        <option value={70}>70</option>
                                    </select>
                                </div>

                                <div className="tymly-pagination-navigation">

                                    <button
                                        type="button"
                                        onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                                        disabled={currentPage === 1}
                                        className="tymly-pagination-button"
                                    >
                                        Previous
                                    </button>

                                    <span className="tymly-pagination-current">
                                        Page {currentPage} of {totalPages}
                                    </span>

                                    <button
                                        type="button"
                                        onClick={() =>
                                            setCurrentPage((prev) => Math.min(prev + 1, totalPages))
                                        }
                                        disabled={currentPage === totalPages}
                                        className="tymly-pagination-button"
                                    >
                                        Next
                                    </button>

                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Leave Request Details Modal */}
                {selectedRequest && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">

                        <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/25 bg-gradient-to-br from-[#17445D] to-[#10283E] p-6 shadow-2xl sm:p-8">

                            {/* Modal Header */}
                            <div className="mb-7 flex items-start justify-between gap-4">
                                <div>
                                    <p className="text-xs font-bold tracking-[0.2em] text-[#A9DCEC]">
                                        LEAVE REQUEST
                                    </p>

                                    <h2 className="mt-2 text-2xl font-bold text-white">
                                        Leave Request Details
                                    </h2>

                                    <p className="mt-1 text-sm text-[#C8D9E6]">
                                        {selectedRequest.first_name} {selectedRequest.last_name}
                                        {' · '}
                                        {selectedRequest.employee_code}
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    onClick={closeDetails}
                                    disabled={reviewing}
                                    className="rounded-lg border border-[#A9DCEC]/20 bg-[#A9DCEC]/10 px-3 py-2 text-xl text-[#DDF7FF] transition hover:bg-[#A9DCEC]/20 hover:text-white disabled:opacity-50"
                                    aria-label="Close leave request details"
                                >
                                    ×
                                </button>
                            </div>

                            {/* Leave Information */}
                            <div className="grid grid-cols-1 gap-4 rounded-xl border border-white/10 bg-white/[0.04] p-4 sm:grid-cols-2">

                                <div>
                                    <p className="text-xs text-[#A9DCEC]">Department</p>
                                    <p className="mt-1 text-sm text-white">
                                        {selectedRequest.department || '—'}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-xs text-[#A9DCEC]">Position</p>
                                    <p className="mt-1 text-sm text-white">
                                        {selectedRequest.position || '—'}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-xs text-[#A9DCEC]">Leave Type</p>
                                    <p className="mt-1 text-sm text-white">
                                        {selectedRequest.leave_type}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-xs text-[#A9DCEC]">Status</p>
                                    <p
                                        className={`mt-1 text-sm font-semibold ${
                                            selectedRequest.status === 'Pending'
                                                ? 'text-amber-300'
                                                : selectedRequest.status === 'Approved'
                                                ? 'text-emerald-300'
                                                : 'text-red-300'
                                        }`}
                                    >
                                        {selectedRequest.status}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-xs text-[#A9DCEC]">Start Date</p>
                                    <p className="mt-1 text-sm text-white">
                                        {formatDate(selectedRequest.start_date)}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-xs text-[#A9DCEC]">End Date</p>
                                    <p className="mt-1 text-sm text-white">
                                        {formatDate(selectedRequest.end_date)}
                                    </p>
                                </div>

                            </div>

                            {/* Reason */}
                            <div className="mt-5">
                                <h3 className="text-base font-semibold text-white">
                                    Reason for Leave
                                </h3>

                                <p className="mt-3 whitespace-pre-wrap rounded-xl border border-white/10 bg-white/[0.04] p-4 text-sm text-[#C8D9E6]">
                                    {selectedRequest.reason || 'No reason provided.'}
                                </p>
                            </div>

                            {/* Admin Remarks */}
                            <div className="mt-5">
                                <label
                                    htmlFor="adminRemarks"
                                    className="text-base font-semibold text-white"
                                >
                                    Admin Remarks
                                </label>

                                {selectedRequest.status === 'Pending' ? (
                                    <textarea
                                        id="adminRemarks"
                                        value={adminRemarks}
                                        onChange={(e) => setAdminRemarks(e.target.value)}
                                        placeholder="Enter remarks for this leave request (optional)..."
                                        rows="3"
                                        className="tymly-textarea mt-3 w-full resize-none"
                                    />
                                ) : (
                                    <p className="mt-3 whitespace-pre-wrap rounded-xl border border-white/10 bg-white/[0.04] p-4 text-sm text-[#C8D9E6]">
                                        {selectedRequest.admin_remarks || 'No remarks provided.'}
                                    </p>
                                )}
                            </div>

                            {/* Review Error */}
                            {reviewMessage && (
                                <div className="mt-4 rounded-xl border border-red-400/20 bg-red-400/10 p-3 text-sm text-red-300">
                                    {reviewMessage}
                                </div>
                            )}

                            {/* Modal Actions */}
                            <div className="mt-6 flex flex-wrap items-center justify-between gap-3">

                                <button
                                    type="button"
                                    onClick={closeDetails}
                                    disabled={reviewing}
                                    className="rounded-xl border border-[#A9DCEC]/30 bg-gradient-to-r from-[#A9DCEC] to-[#E8FAFF] px-5 py-2.5 text-sm font-semibold text-[#10283E] shadow-sm transition hover:brightness-105 disabled:opacity-50"
                                >
                                    Close
                                </button>

                                {selectedRequest.status === 'Pending' && (
                                    <div className="flex flex-wrap gap-3">

                                        <button
                                            type="button"
                                            onClick={() => setConfirmStatus('Rejected')}
                                            disabled={reviewing}
                                            className="rounded-xl border border-red-400/30 bg-red-500/15 px-5 py-2.5 text-sm font-semibold text-red-300 transition hover:bg-red-500/25 disabled:cursor-not-allowed disabled:opacity-50"
                                        >
                                            Reject
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => setConfirmStatus('Approved')}
                                            disabled={reviewing}
                                            className="rounded-xl border border-emerald-400/30 bg-emerald-500/15 px-5 py-2.5 text-sm font-semibold text-emerald-300 transition hover:bg-emerald-500/25 disabled:cursor-not-allowed disabled:opacity-50"
                                        >
                                            Approve
                                        </button>

                                    </div>
                                )}

                            </div>

                        </div>
                    </div>
                )}


                {/* Confirmation Modal */}
                {confirmStatus && selectedRequest && (
                    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/75 p-4">

                        <div className="w-full max-w-md rounded-2xl border border-white/25 bg-gradient-to-br from-[#17445D] to-[#10283E] p-6 shadow-2xl sm:p-7">

                            {/* Confirmation Icon */}
                            <div className="text-center">

                                <div
                                    className={`mx-auto flex h-14 w-14 items-center justify-center rounded-full border ${
                                        confirmStatus === 'Approved'
                                            ? 'border-emerald-400/30 bg-emerald-400/10'
                                            : 'border-red-400/30 bg-red-400/10'
                                    }`}
                                >
                                    <span
                                        className={`text-2xl font-bold ${
                                            confirmStatus === 'Approved'
                                                ? 'text-emerald-300'
                                                : 'text-red-300'
                                        }`}
                                    >
                                        {confirmStatus === 'Approved' ? '✓' : '!'}
                                    </span>
                                </div>

                                <h2 className="mt-4 text-xl font-bold text-white">
                                    Confirm {confirmStatus === 'Approved' ? 'Approval' : 'Rejection'}
                                </h2>

                                <p className="mt-2 text-sm leading-relaxed text-[#C8D9E6]">
                                    Are you sure you want to{' '}
                                    {confirmStatus === 'Approved' ? 'approve' : 'reject'} this leave request from{' '}
                                    <span className="font-semibold text-white">
                                        {selectedRequest.first_name} {selectedRequest.last_name}
                                    </span>?
                                </p>

                                <p className="mt-2 text-xs text-[#A9DCEC]/70">
                                    This action will update the leave request status.
                                </p>

                                {reviewMessage && (
                                    <p className="mt-4 rounded-xl border border-red-400/20 bg-red-400/10 p-3 text-sm text-red-300">
                                        {reviewMessage}
                                    </p>
                                )}

                            </div>

                            {/* Confirmation Actions */}
                            <div className="mt-7 flex flex-wrap justify-center gap-3">

                                <button
                                    type="button"
                                    onClick={() => {
                                        if (reviewing) return;
                                        setConfirmStatus(null);
                                        setReviewMessage('');
                                    }}
                                    disabled={reviewing}
                                    className="rounded-xl border border-[#A9DCEC]/30 bg-gradient-to-r from-[#A9DCEC] to-[#E8FAFF] px-5 py-2.5 text-sm font-semibold text-[#10283E] shadow-sm transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="button"
                                    onClick={handleReview}
                                    disabled={reviewing}
                                    className={`rounded-xl border px-5 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                                        confirmStatus === 'Approved'
                                            ? 'border-emerald-400/30 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25'
                                            : 'border-red-400/30 bg-red-500/15 text-red-300 hover:bg-red-500/25'
                                    }`}
                                >
                                    {reviewing
                                        ? 'Processing...'
                                        : `Yes, ${confirmStatus}`}
                                </button>

                            </div>

                        </div>
                    </div>
                )}

                {/* Footer */}
                <footer className="tymly-dashboard-footer mt-9">
                    TYMLY · Time. People. Payroll.
                </footer>

            </main>
        </div>
    );
}

export default AdminLeave;
