
const express = require('express');
const router = express.Router();
const db = require('../config/db');

const {
    authenticateToken,
    authorizeStaff
} = require('../middleware/authMiddleware');

// Protect all Staff Leave routes
router.use(authenticateToken, authorizeStaff);

// Submit Leave Request
router.post('/', async (req, res) => {
    try {
        const employeeId = req.user.employee_id;
        const { leave_type, start_date, end_date, reason } = req.body;

        if (!leave_type || !start_date || !end_date) {
            return res.status(400).json({
                message: 'Leave type, start date, and end date are required.'
            });
        }

        if (new Date(end_date) < new Date(start_date)) {
            return res.status(400).json({
                message: 'End date cannot be earlier than start date.'
            });
        }

        const [result] = await db.query(
            `INSERT INTO leave_requests
             (employee_id, leave_type, start_date, end_date, reason)
             VALUES (?, ?, ?, ?, ?)`,
            [employeeId, leave_type, start_date, end_date, reason || null]
        );

        res.status(201).json({
            message: 'Leave request submitted successfully.',
            request_id: result.insertId
        });

    } catch (error) {
        console.error('Leave request error:', error.message);

        res.status(500).json({
            message: 'Failed to submit leave request.'
        });
    }
});

// Get Staff Leave Request History
router.get('/', async (req, res) => {
    try {
        const employeeId = req.user.employee_id;

        const [results] = await db.query(
            `SELECT
                request_id,
                leave_type,
                start_date,
                end_date,
                reason,
                status,
                admin_remarks,
                reviewed_at,
                created_at
             FROM leave_requests
             WHERE employee_id = ?
             ORDER BY created_at DESC`,
            [employeeId]
        );

        res.json(results);

    } catch (error) {
        console.error('Leave history error:', error.message);

        res.status(500).json({
            message: 'Failed to retrieve leave request history.'
        });
    }
});

// Edit Pending Leave Request
router.put('/:id', async (req, res) => {
    try {
        const employeeId = req.user.employee_id;
        const requestId = req.params.id;
        const { leave_type, start_date, end_date, reason } = req.body;

        if (!leave_type || !start_date || !end_date) {
            return res.status(400).json({
                message: 'Leave type, start date, and end date are required.'
            });
        }

        if (end_date < start_date) {
            return res.status(400).json({
                message: 'End date cannot be earlier than start date.'
            });
        }

        // Check ownership and request status
        const [requests] = await db.query(
            `SELECT request_id, status
             FROM leave_requests
             WHERE request_id = ? AND employee_id = ?`,
            [requestId, employeeId]
        );

        if (requests.length === 0) {
            return res.status(404).json({
                message: 'Leave request not found.'
            });
        }

        if (requests[0].status !== 'Pending') {
            return res.status(403).json({
                message: 'Only pending leave requests can be edited.'
            });
        }

        await db.query(
            `UPDATE leave_requests
             SET leave_type = ?,
                 start_date = ?,
                 end_date = ?,
                 reason = ?
             WHERE request_id = ? AND employee_id = ?`,
            [
                leave_type,
                start_date,
                end_date,
                reason || null,
                requestId,
                employeeId
            ]
        );

        res.json({
            message: 'Leave request updated successfully.'
        });

    } catch (error) {
        console.error('Edit leave request error:', error.message);

        res.status(500).json({
            message: 'Failed to update leave request.'
        });
    }
});

// Delete Pending Leave Request
router.delete('/:id', async (req, res) => {
    try {
        const employeeId = req.user.employee_id;
        const requestId = req.params.id;

        // Check ownership and request status
        const [requests] = await db.query(
            `SELECT request_id, status
             FROM leave_requests
             WHERE request_id = ? AND employee_id = ?`,
            [requestId, employeeId]
        );

        if (requests.length === 0) {
            return res.status(404).json({
                message: 'Leave request not found.'
            });
        }

        if (requests[0].status !== 'Pending') {
            return res.status(403).json({
                message: 'Only pending leave requests can be deleted.'
            });
        }

        await db.query(
            `DELETE FROM leave_requests
             WHERE request_id = ? AND employee_id = ?`,
            [requestId, employeeId]
        );

        res.json({
            message: 'Leave request deleted successfully.'
        });

    } catch (error) {
        console.error('Delete leave request error:', error.message);

        res.status(500).json({
            message: 'Failed to delete leave request.'
        });
    }
});

module.exports = router;
