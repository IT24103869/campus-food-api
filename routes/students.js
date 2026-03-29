const express = require('express');
const Student = require('../models/Student');
const router = express.Router();


// ✅ CREATE student
// POST /students
router.post('/', async (req, res) => {
  try {
    const student = new Student(req.body);
    const saved = await student.save();
    res.status(201).json(saved);
  } catch (err) {
    console.error('Error creating student:', err.message);
    res.status(400).json({ error: err.message });
  }
});


// ✅ READ all students
// GET /students
router.get('/', async (req, res) => {
  try {
    const students = await Student.find();
    res.json(students);
  } catch (err) {
    console.error('Error fetching students:', err.message);
    res.status(500).json({ error: 'Server error' });
  }
});


// ✅ READ single student
// GET /students/:id
router.get('/:id', async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ error: 'Student not found' });
    }
    res.json(student);
  } catch (err) {
    console.error('Error fetching student:', err.message);
    res.status(400).json({ error: 'Invalid student ID' });
  }
});


// ✅ UPDATE student
// PUT /students/:id
router.put('/:id', async (req, res) => {
  try {
    const updatedStudent = await Student.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    if (!updatedStudent) {
      return res.status(404).json({ error: 'Student not found' });
    }

    res.json(updatedStudent);
  } catch (err) {
    console.error('Error updating student:', err.message);
    res.status(500).json({ error: 'Server error' });
  }
});


// ✅ DELETE student
// DELETE /students/:id
router.delete('/:id', async (req, res) => {
  try {
    const deleted = await Student.findByIdAndDelete(req.params.id);

    if (!deleted) {
      return res.status(404).json({ error: 'Student not found' });
    }

    res.json({ message: 'Student deleted successfully' });
  } catch (err) {
    console.error('Error deleting student:', err.message);
    res.status(500).json({ error: 'Server error' });
  }
});


module.exports = router;