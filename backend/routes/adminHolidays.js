const express = require('express');
const router = express.Router();

const db = require('../config/db');

const {
  authenticateToken,
  authorizeAdmin
} = require('../middleware/authMiddleware');

// Protect all Admin holiday routes
router.use(authenticateToken, authorizeAdmin);

// Get all holidays
router.get('/', async (req, res) => {
  try {
    const [holidays] = await db.query(
      `SELECT
        holiday_id,
        holiday_name,
        holiday_date,
        description,
        is_working_day,
        created_at
      FROM holidays
      ORDER BY holiday_date ASC`
    );

    return res.status(200).json({
      status: 'success',
      data: holidays
    });

  } catch (error) {
    console.error('Get all holidays error:', error.message);

    return res.status(500).json({
      status: 'error',
      message: 'Unable to retrieve holidays.'
    });
  }
});

// Create a new holiday
router.post('/', async (req, res) => {
  try {
    const {
      holiday_name,
      holiday_date,
      description,
      is_working_day
    } = req.body;

    // Validate required fields
    if (!holiday_name || !holiday_date) {
      return res.status(400).json({
        status: 'error',
        message: 'Holiday name and date are required.'
      });
    }

    // Validate working day value
    if (
      is_working_day !== undefined &&
      ![0, 1, false, true].includes(is_working_day)
    ) {
      return res.status(400).json({
        status: 'error',
        message: 'Invalid working day value.'
      });
    }

    // Check if the holiday date already exists
    const [existingHolidays] = await db.query(
      `SELECT holiday_id
       FROM holidays
       WHERE holiday_date = ?`,
      [holiday_date]
    );

    if (existingHolidays.length > 0) {
      return res.status(409).json({
        status: 'error',
        message: 'A holiday already exists on this date.'
      });
    }

    // Insert the new holiday
    const [result] = await db.query(
      `INSERT INTO holidays (
        holiday_name,
        holiday_date,
        description,
        is_working_day
      )
      VALUES (?, ?, ?, ?)`,
      [
        holiday_name.trim(),
        holiday_date,
        description || null,
        is_working_day === undefined ? 0 : Number(is_working_day)
      ]
    );

    return res.status(201).json({
      status: 'success',
      message: 'Holiday added successfully.',
      holiday_id: result.insertId
    });

  } catch (error) {
    console.error('Create holiday error:', error.message);

    return res.status(500).json({
      status: 'error',
      message: 'Unable to add holiday.'
    });
  }
});

// Update an existing holiday
router.put('/:id', async (req, res) => {
  try {
    const holidayId = req.params.id;

    const {
      holiday_name,
      holiday_date,
      description,
      is_working_day
    } = req.body;

    // Validate required fields
    if (!holiday_name || !holiday_date) {
      return res.status(400).json({
        status: 'error',
        message: 'Holiday name and date are required.'
      });
    }

    // Validate working day value
    if (
      is_working_day !== undefined &&
      ![0, 1, false, true].includes(is_working_day)
    ) {
      return res.status(400).json({
        status: 'error',
        message: 'Invalid working day value.'
      });
    }

    // Check if the holiday exists
    const [holidays] = await db.query(
      `SELECT holiday_id
       FROM holidays
       WHERE holiday_id = ?`,
      [holidayId]
    );

    if (holidays.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'Holiday not found.'
      });
    }

    // Check if another holiday already uses the selected date
    const [existingHolidays] = await db.query(
      `SELECT holiday_id
       FROM holidays
       WHERE holiday_date = ?
         AND holiday_id != ?`,
      [holiday_date, holidayId]
    );

    if (existingHolidays.length > 0) {
      return res.status(409).json({
        status: 'error',
        message: 'Another holiday already exists on this date.'
      });
    }

    // Update the holiday
    await db.query(
      `UPDATE holidays
       SET
         holiday_name = ?,
         holiday_date = ?,
         description = ?,
         is_working_day = ?
       WHERE holiday_id = ?`,
      [
        holiday_name.trim(),
        holiday_date,
        description || null,
        is_working_day === undefined ? 0 : Number(is_working_day),
        holidayId
      ]
    );

    return res.status(200).json({
      status: 'success',
      message: 'Holiday updated successfully.'
    });

  } catch (error) {
    console.error('Update holiday error:', error.message);

    return res.status(500).json({
      status: 'error',
      message: 'Unable to update holiday.'
    });
  }
});


// Delete an existing holiday
router.delete('/:id', async (req, res) => {
    try {
        const holidayId = req.params.id;

        // Check if the holiday exists
        const [holidays] = await db.query(
            `SELECT holiday_id
             FROM holidays
             WHERE holiday_id = ?`,
            [holidayId]
        );

        if (holidays.length === 0) {
            return res.status(404).json({
                status: 'error',
                message: 'Holiday not found.'
            });
        }

        // Delete the holiday
        await db.query(
            `DELETE FROM holidays
             WHERE holiday_id = ?`,
            [holidayId]
        );

        return res.status(200).json({
            status: 'success',
            message: 'Holiday deleted successfully.'
        });

    } catch (error) {
        console.error('Delete holiday error:', error.message);

        return res.status(500).json({
            status: 'error',
            message: 'Unable to delete holiday.'
        });
    }
});

module.exports = router;