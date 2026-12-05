import API_BASE_URL from '../api';
import { useEffect, useState } from 'react';
import DashboardSidebar from '../components/DashboardSidebar';
import DashboardBackground from '../components/DashboardBackground';

function StaffLeave() {
    const [leaveRequests, setLeaveRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');
    const [editingRequest, setEditingRequest] = useState(null);
    const [deletingRequest, setDeletingRequest] = useState(null);

    const [formData, setFormData] = useState({
        leave_type: 'Annual Leave',
        start_date: '',
        end_date: '',
        reason: ''
    });

    const fetchLeaveRequests = async () => {
        try {
            const response = await fetch(
                `${API_BASE_URL}/api/leave`,
                {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem('token')}`
                    }
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || 'Unable to load leave requests.');
            }

            setLeaveRequests(result || []);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchLeaveRequests();
    }, []);

    const handleInputChange = (event) => {
        const { name, value } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        try {
            setSubmitting(true);
            setError('');
            setMessage('');

            if (formData.end_date < formData.start_date) {
                throw new Error('End date cannot be earlier than start date.');
            }

            const isEditing = editingRequest !== null;

            const response = await fetch(
                isEditing
                    ? `${API_BASE_URL}/api/leave/${editingRequest.request_id}`
                    : `${API_BASE_URL}/api/leave`,
                {
                    method: isEditing ? 'PUT' : 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${localStorage.getItem('token')}`
                    },
                    body: JSON.stringify(formData)
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.message || (isEditing
                        ? 'Unable to update leave request.'
                        : 'Unable to submit leave request.')
                );
            }

            setMessage(result.message);

            setFormData({
                leave_type: 'Annual Leave',
                start_date: '',
                end_date: '',
                reason: ''
            });

            setEditingRequest(null);

            await fetchLeaveRequests();

        } catch (err) {
            setError(err.message);
        } finally {
            setSubmitting(false);
        }
    };

    const handleEdit = (request) => {
        setEditingRequest(request);

        setFormData({
            leave_type: request.leave_type,
            start_date: request.start_date?.split('T')[0],
            end_date: request.end_date?.split('T')[0],
            reason: request.reason || ''
        });

        setError('');

        const employeeRequestNumber = leaveRequests.length -
            [...leaveRequests]
                .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
                .findIndex((item) => item.request_id === request.request_id);

        setMessage(`You are now editing your Leave Request #${employeeRequestNumber}. Remember to save your changes when finished.`);
    
        document.getElementById('leave-request-form')?.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        });
    };
    
    const handleDelete = async () => {
        if (!deletingRequest) return;

        try {
            setSubmitting(true);
            setError('');
            setMessage('');

            const response = await fetch(
                `${API_BASE_URL}/api/leave/${deletingRequest.request_id}`,
                {
                    method: 'DELETE',
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem('token')}`
                    }
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.message || 'Unable to delete leave request.'
                );
            }

            setMessage(result.message);
            setDeletingRequest(null);

            await fetchLeaveRequests();

        } catch (err) {
            setError(err.message);
        } finally {
            setSubmitting(false);
        }
    };



    const getStatusStyle = (status) => {
        const styles = {
            Pending: 'border-yellow-400/30 bg-yellow-400/10 text-yellow-300',
            Approved: 'border-green-400/30 bg-green-400/10 text-green-300',
            Rejected: 'border-red-400/30 bg-red-400/10 text-red-300'
        };

        return styles[status] || 'border-gray-400/30 bg-gray-400/10 text-gray-300';
    };

    const formatDate = (date) => {
        if (!date) return '—';

        const dateOnly = String(date).slice(0, 10);
        const [year, month, day] = dateOnly.split('-');

        return new Date(Number(year), Number(month) - 1, Number(day))
            .toLocaleDateString('en-PH', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            });
    };

    return (
        <div className="tymly-page">
            <DashboardBackground />
            <DashboardSidebar role="staff" />

            <main className="tymly-main relative z-10 min-h-screen min-w-0 flex-1 overflow-hidden">
                <div className="tymly-page-container relative z-10 mx-auto max-w-7xl min-w-0">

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
                                STAFF PORTAL
                            </span>
                        </div>
                    </header>

                    {/* PAGE INTRO */}
                    <section className="tymly-page-intro">
                        <p className="tymly-eyebrow">
                            STAFF / LEAVE
                        </p>

                        <h2 className="tymly-page-title">
                            My Leave
                        </h2>

                        <p className="tymly-page-description">
                            Submit and manage your leave requests, and monitor their approval status.
                        </p>

                        <div className="tymly-title-accent" />
                    </section>

                    {/* Leave Request Form */}
                    <section
                        id="leave-request-form"
                        className="tymly-glass-card min-w-0 !p-4 sm:!p-7"
                    >

                        <h2 className="text-lg font-bold text-white">
                            {editingRequest ? 'Edit Leave Request' : 'Submit Leave Request'}
                        </h2>

                        <p className="mt-1 text-sm text-white/55">
                            {editingRequest
                                ? `Update the details of leave request #${editingRequest.request_id}.`
                                : 'Provide the details of your requested leave.'}
                        </p>

                        <form onSubmit={handleSubmit} className="mt-6 space-y-5">

                            <div>
                                <label className="mb-2 block text-sm font-semibold text-white/80">
                                    Leave Type
                                </label>

                                <select
                                    name="leave_type"
                                    value={formData.leave_type}
                                    onChange={handleInputChange}
                                    required
                                    className="tymly-select w-full"
                                >
                                    <option value="Annual Leave">Annual Leave</option>
                                    <option value="Sick Leave">Sick Leave</option>
                                    <option value="Emergency Leave">Emergency Leave</option>
                                    <option value="Unpaid Leave">Unpaid Leave</option>
                                </select>
                            </div>

                            <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">

                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-white/80">
                                        Start Date
                                    </label>

                                    <input
                                        type="date"
                                        name="start_date"
                                        value={formData.start_date}
                                        onChange={handleInputChange}
                                        min={new Date().toLocaleDateString('en-CA', {
                                            timeZone: 'Asia/Manila'
                                        })}
                                        required
                                        className="tymly-input w-full"
                                    />
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-white/80">
                                        End Date
                                    </label>

                                    <input
                                        type="date"
                                        name="end_date"
                                        value={formData.end_date}
                                        onChange={handleInputChange}
                                        min={formData.start_date || new Date().toLocaleDateString('en-CA', {
                                            timeZone: 'Asia/Manila'
                                        })}
                                        required
                                        className="tymly-input w-full"
                                    />
                                </div>

                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-semibold text-white/80">
                                    Reason
                                </label>

                                <textarea
                                    name="reason"
                                    value={formData.reason}
                                    onChange={handleInputChange}
                                    rows="4"
                                    placeholder="Enter your reason for requesting leave..."
                                    className="tymly-textarea w-full resize-y"
                                />
                            </div>

                            {error && (
                                <p className="rounded-lg border border-red-400/20 bg-red-400/10 p-3 text-sm text-red-300">
                                    {error}
                                </p>
                            )}

                            {message && (
                                <p className="rounded-lg border border-green-400/20 bg-green-400/10 p-3 text-sm text-green-300">
                                    {message}
                                </p>
                            )}

                            <div className="flex flex-col justify-end gap-3 sm:flex-row">
                                
                                {editingRequest && (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setEditingRequest(null);
                                            setFormData({
                                                leave_type: 'Annual Leave',
                                                start_date: '',
                                                end_date: '',
                                                reason: ''
                                            });
                                            setError('');
                                            setMessage('');
                                        }}
                                        disabled={submitting}
                                        className="w-full rounded-xl border border-white/25 bg-white/10 px-5 py-3 text-sm font-bold text-white transition-all hover:bg-white/15 disabled:opacity-50 sm:w-auto"
                                    >
                                        Cancel Edit
                                    </button>
                                )}

                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="w-full rounded-xl border border-white/75 bg-gradient-to-br from-white/90 via-[#E8FAFF]/80 to-[#A9DCEC]/65 px-5 py-3 text-sm font-extrabold text-[#123B53] shadow-[0_0_22px_rgba(180,235,249,0.25)] transition-all hover:shadow-[0_0_26px_rgba(180,235,249,0.45)] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                                >
                                    {submitting
                                        ? (editingRequest ? 'Updating...' : 'Submitting...')
                                        : (editingRequest ? 'Save Changes' : 'Submit Leave Request')}
                                </button>

                            </div>

                        </form>
                    </section>

                    {/* Leave Request History */}
                    <section className="tymly-glass-card mt-6 min-w-0 !p-4 sm:mt-8 sm:!p-7">

                        <div className="mb-6">
                            <h2 className="text-lg font-bold text-white">
                                My Leave Requests
                            </h2>

                            <p className="mt-1 text-sm text-white/55">
                                View your submitted leave requests and their current status.
                            </p>
                        </div>

                        {loading ? (
                            <div className="tymly-loading-container">
                                <div className="tymly-loading-spinner" />
                                <p className="tymly-loading-text">
                                    Loading leave requests...
                                </p>
                            </div>
                        ) : leaveRequests.length === 0 ? (
                            <p className="rounded-xl border border-white/10 bg-white/5 p-5 text-center text-sm text-white/60">
                                You have no leave requests yet.
                            </p>
                        ) : (
                            <div className="space-y-4">
                                {[...leaveRequests]
                                    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
                                    .map((request, index) => (

                                    <div
                                        key={request.request_id}
                                        className="tymly-shift-history-card"
                                    >
                                        <div className="flex flex-wrap items-center justify-between gap-3">

                                            <div>
                                                <p className="tymly-eyebrow">
                                                    REQUEST #{leaveRequests.length - index}
                                                </p>

                                                <h3 className="tymly-dashboard-section-title">
                                                    {request.leave_type}
                                                </h3>
                                            </div>

                                            <span className={`tymly-status-badge ${getStatusStyle(request.status)}`}>
                                                {request.status}
                                            </span>

                                        </div>

                                        <div className="mt-5 grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">

                                            <div>
                                                <p className="tymly-stat-card-label">
                                                    Start Date
                                                </p>
                                                <p className="mt-1 font-semibold text-white">
                                                    {formatDate(request.start_date)}
                                                </p>
                                            </div>

                                            <div>
                                                <p className="tymly-stat-card-label">
                                                    End Date
                                                </p>
                                                <p className="mt-1 font-semibold text-white">
                                                    {formatDate(request.end_date)}
                                                </p>
                                            </div>

                                            <div className="sm:col-span-2">
                                                <p className="tymly-stat-card-label">
                                                    Reason
                                                </p>
                                                <p className="mt-1 text-sm text-white/80">
                                                    {request.reason || 'No reason provided.'}
                                                </p>
                                            </div>

                                        </div>

                                        <div className="mt-5 border-t border-white/10 pt-4">
                                            <p className="tymly-eyebrow">
                                                ADMIN REMARKS
                                            </p>

                                            <p className="mt-2 text-sm text-white/70">
                                                {request.admin_remarks || 'No remarks yet.'}
                                            </p>
                                        </div>

                                        {request.status === 'Pending' && (
                                            <div className="mt-4 flex flex-wrap justify-end gap-3">

                                                <button
                                                    type="button"
                                                    onClick={() => handleEdit(request)}
                                                    className="rounded-xl border border-[#A9DCEC]/40 bg-[#A9DCEC]/10 px-5 py-2.5 text-sm font-semibold text-[#A9DCEC] transition hover:bg-[#A9DCEC]/20 disabled:cursor-not-allowed disabled:opacity-50"
                                                >
                                                    Edit
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() => setDeletingRequest(request)}
                                                    className="rounded-xl border border-red-400/30 bg-red-400/10 px-5 py-2.5 text-sm font-semibold text-red-300 transition hover:bg-red-400/20 disabled:cursor-not-allowed disabled:opacity-50"
                                                >
                                                    Delete
                                                </button>

                                            </div>
                                        )}

                                    </div>
                                    )
                                )}
                            </div>
                        )}

                    </section>

                    {/* Delete Confirmation Modal */}
                    {deletingRequest && (
                        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/75 p-4">
                            <div className="max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-2xl border border-[#A9DCEC]/30 bg-gradient-to-br from-[#17445D] to-[#10283E] p-4 shadow-[0_0_30px_rgba(169,220,236,0.20),0_20px_60px_rgba(0,0,0,0.55)] sm:p-6">

                                <div className="text-center">

                                    {/* Warning Icon */}
                                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-red-400/30 bg-red-400/10">
                                        <span className="text-2xl font-bold text-red-300">
                                            !
                                        </span>
                                    </div>

                                    {/* Modal Title */}
                                    <h2 className="mt-4 text-xl font-bold text-white">
                                        Confirm Deletion
                                    </h2>

                                    {/* Confirmation Message */}
                                    <p className="mt-2 text-sm leading-relaxed text-[#C8D9E6]">
                                        Are you sure you want to delete this leave request?
                                    </p>

                                    <p className="mt-2 text-xs text-slate-400">
                                        This action cannot be undone.
                                    </p>

                                    <p className="mt-3 text-sm font-semibold text-white">
                                        {deletingRequest.leave_type}
                                    </p>

                                </div>

                                {/* Modal Buttons */}
                                <div className="mt-7 flex justify-center gap-3">

                                    <button
                                        type="button"
                                        onClick={() => setDeletingRequest(null)}
                                        disabled={submitting}
                                        className="rounded-xl bg-[#A9DCEC] px-5 py-2.5 text-sm font-semibold text-[#10283E] transition hover:bg-[#8bc9df] disabled:cursor-not-allowed disabled:opacity-50"
                                    >
                                        Cancel
                                    </button>

                                    <button
                                        type="button"
                                        onClick={handleDelete}
                                        disabled={submitting}
                                        className="rounded-xl border border-red-400/30 bg-red-500/15 px-5 py-2.5 text-sm font-semibold text-red-300 transition hover:bg-red-500/25 disabled:cursor-not-allowed disabled:opacity-50"
                                    >
                                        {submitting ? 'Deleting...' : 'Yes, Delete'}
                                    </button>

                                </div>

                            </div>
                        </div>
                    )}

                </div>
            </main>
        </div>
    );
}

export default StaffLeave;
