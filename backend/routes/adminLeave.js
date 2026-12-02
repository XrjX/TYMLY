
const express = require('express');
const router = express.Router();

const db = require('../config/db');

const {
    authenticateToken,
    authorizeAdmin
} = require('../middleware/authMiddleware');

// Protect all Admin Leave routes
router.use(authenticateToken, authorizeAdmin);

// GET all leave requests for Admin
router.get('/', async (req, res) => {
    try {
        const [records] = await db.query(`
            SELECT
                leave_requests.request_id,
                leave_requests.employee_id,
                employees.employee_code,
                employees.first_name,
                employees.last_name,
                employees.department,
                employees.position,
                leave_requests.leave_type,
                leave_requests.start_date,
                leave_requests.end_date,
                leave_requests.reason,
                leave_requests.status,
                leave_requests.admin_remarks,
                leave_requests.reviewed_by,
                leave_requests.reviewed_at,
                leave_requests.created_at
            FROM leave_requests
            INNER JOIN employees
                ON leave_requests.employee_id = employees.employee_id
            ORDER BY leave_requests.created_at DESC
        `);

        res.json({
            status: 'success',
            data: records
        });

    } catch (error) {
        console.error('Error fetching admin leave requests:', error.message);

        res.status(500).json({
            status: 'error',
            message: 'Failed to retrieve leave requests.'
        });
    }
});


// UPDATE leave request status (Approve or Reject)
router.put('/:id', async (req, res) => {
    try {
        const { status, admin_remarks } = req.body;
        const requestId = Number(req.params.id);
        const adminId = req.user.user_id;

        if (!Number.isInteger(requestId) || requestId <= 0) {
            return res.status(400).json({
                status: 'error',
                message: 'Invalid leave request ID.'
            });
        }

        if (!['Approved', 'Rejected'].includes(status)) {
            return res.status(400).json({
                status: 'error',
                message: 'Invalid leave request status.'
            });
        }

        const [result] = await db.query(
            `UPDATE leave_requests
            SET status = ?,
                admin_remarks = ?,
                reviewed_by = ?,
                reviewed_at = NOW()
            WHERE request_id = ?
            AND status = 'Pending'`,
            [status, admin_remarks || null, adminId, requestId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                status: 'error',
                message: 'Leave request not found or already reviewed.'
            });
        }

        res.json({
            status: 'success',
            message: `Leave request ${status.toLowerCase()} successfully.`
        });

    } catch (error) {
        console.error('Error updating leave request:', error.message);

        res.status(500).json({
            status: 'error',
            message: 'Failed to update leave request.'
        });
    }
});


module.exports = router;
