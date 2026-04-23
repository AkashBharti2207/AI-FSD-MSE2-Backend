const express = require('express');
const router = express.Router();
const Grievance = require('../models/Grievance');
const { protect } = require('../middleware/authMiddleware');

// @desc    Search grievances by title
// @route   GET /api/grievances/search?title=xyz
// @access  Private
router.get('/search', protect, async (req, res) => {
  try {
    const { title } = req.query;

    if (!title) {
      return res.status(400).json({ message: 'Please provide a search title' });
    }

    const grievances = await Grievance.find({
      student: req.student._id,
      title: { $regex: title, $options: 'i' },
    }).sort({ createdAt: -1 });

    res.json(grievances);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Submit a new grievance
// @route   POST /api/grievances
// @access  Private
router.post('/', protect, async (req, res) => {
  try {
    const { title, description, category } = req.body;

    if (!title || !description || !category) {
      return res.status(400).json({ message: 'Please add all fields' });
    }

    const grievance = await Grievance.create({
      title,
      description,
      category,
      student: req.student._id,
    });

    res.status(201).json(grievance);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get all grievances for logged-in student
// @route   GET /api/grievances
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const grievances = await Grievance.find({ student: req.student._id }).sort({ createdAt: -1 });
    res.json(grievances);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get grievance by ID
// @route   GET /api/grievances/:id
// @access  Private
router.get('/:id', protect, async (req, res) => {
  try {
    const grievance = await Grievance.findById(req.params.id);

    if (!grievance) {
      return res.status(404).json({ message: 'Grievance not found' });
    }

    // Make sure the logged-in student owns the grievance
    if (grievance.student.toString() !== req.student._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    res.json(grievance);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Update grievance
// @route   PUT /api/grievances/:id
// @access  Private
router.put('/:id', protect, async (req, res) => {
  try {
    const grievance = await Grievance.findById(req.params.id);

    if (!grievance) {
      return res.status(404).json({ message: 'Grievance not found' });
    }

    // Make sure the logged-in student owns the grievance
    if (grievance.student.toString() !== req.student._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    const updatedGrievance = await Grievance.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    res.json(updatedGrievance);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Delete grievance
// @route   DELETE /api/grievances/:id
// @access  Private
router.delete('/:id', protect, async (req, res) => {
  try {
    const grievance = await Grievance.findById(req.params.id);

    if (!grievance) {
      return res.status(404).json({ message: 'Grievance not found' });
    }

    // Make sure the logged-in student owns the grievance
    if (grievance.student.toString() !== req.student._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    await Grievance.findByIdAndDelete(req.params.id);

    res.json({ message: 'Grievance removed', id: req.params.id });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
