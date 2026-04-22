const express = require("express");
const router = express.Router();
const pool = require("../config/db");
const authMiddleware = require("../middleware/auth");

// Apply auth middleware to ALL timetable routes
router.use(authMiddleware);

// GET /api/timetable
// Returns all subjects for the logged-in user, grouped by day

router.get("/", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, day, subject_name, start_time, end_time, room, teacher_name
       FROM timetable
       WHERE user_id = $1
       ORDER BY 
         CASE day
           WHEN 'Monday'    THEN 1
           WHEN 'Tuesday'   THEN 2
           WHEN 'Wednesday' THEN 3
           WHEN 'Thursday'  THEN 4
           WHEN 'Friday'    THEN 5
           WHEN 'Saturday'  THEN 6
           WHEN 'Sunday'    THEN 7
         END,
         start_time ASC`,
      [req.user.id]
    );

    // Group subjects by day for easier use in the frontend
    const grouped = {};
    const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

    days.forEach((day) => {
      grouped[day] = result.rows.filter((row) => row.day === day);
    });

    res.json({ timetable: grouped });
  } catch (err) {
    console.error("Get timetable error:", err);
    res.status(500).json({ error: "Failed to fetch timetable." });
  }
});

// GET /api/timetable/:day
// Returns subjects for a specific day
// Example: GET /api/timetable/Monday

router.get("/:day", async (req, res) => {
  const { day } = req.params;

  const validDays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
  if (!validDays.includes(day)) {
    return res.status(400).json({ error: "Invalid day. Use Monday, Tuesday, etc." });
  }

  try {
    const result = await pool.query(
      `SELECT id, day, subject_name, start_time, end_time, room, teacher_name
       FROM timetable
       WHERE user_id = $1 AND day = $2
       ORDER BY start_time ASC`,
      [req.user.id, day]
    );

    res.json({ day, subjects: result.rows });
  } catch (err) {
    console.error("Get day error:", err);
    res.status(500).json({ error: "Failed to fetch subjects for this day." });
  }
});

// POST /api/timetable
// Add a new subject to the timetable
// Body: { day, subject_name, start_time, end_time, room, teacher_name }

router.post("/", async (req, res) => {
  const { day, subject_name, start_time, end_time, room, teacher_name } = req.body;

  if (!day || !subject_name || !start_time || !end_time) {
    return res.status(400).json({ error: "day, subject_name, start_time, and end_time are required." });
  }

  const validDays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
  if (!validDays.includes(day)) {
    return res.status(400).json({ error: "Invalid day." });
  }

  try {
    const result = await pool.query(
      `INSERT INTO timetable (user_id, day, subject_name, start_time, end_time, room, teacher_name)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [req.user.id, day, subject_name, start_time, end_time, room || null, teacher_name || null]
    );

    res.status(201).json({
      message: "Subject added successfully!",
      subject: result.rows[0],
    });
  } catch (err) {
    console.error("Add subject error:", err);
    res.status(500).json({ error: "Failed to add subject." });
  }
});


// DELETE /api/timetable/:id
// Remove a subject by its ID
// Only the owner of that subject can delete it

router.delete("/:id", async (req, res) => {
  const { id } = req.params;

  try {
    // Make sure the subject belongs to the logged-in user
    const result = await pool.query(
      "DELETE FROM timetable WHERE id = $1 AND user_id = $2 RETURNING *",
      [id, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Subject not found or you don't have permission to delete it." });
    }

    res.json({ message: "Subject removed successfully!", deleted: result.rows[0] });
  } catch (err) {
    console.error("Delete error:", err);
    res.status(500).json({ error: "Failed to delete subject." });
  }
});


// PUT /api/timetable/:id
// Update a subject's details

router.put("/:id", async (req, res) => {
  const { id } = req.params;
  const { day, subject_name, start_time, end_time, room, teacher_name } = req.body;

  try {
    const result = await pool.query(
      `UPDATE timetable 
       SET day = COALESCE($1, day),
           subject_name = COALESCE($2, subject_name),
           start_time = COALESCE($3, start_time),
           end_time = COALESCE($4, end_time),
           room = COALESCE($5, room),
           teacher_name = COALESCE($6, teacher_name)
       WHERE id = $7 AND user_id = $8
       RETURNING *`,
      [day, subject_name, start_time, end_time, room, teacher_name, id, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Subject not found." });
    }

    res.json({ message: "Subject updated!", subject: result.rows[0] });
  } catch (err) {
    console.error("Update error:", err);
    res.status(500).json({ error: "Failed to update subject." });
  }
});

module.exports = router;