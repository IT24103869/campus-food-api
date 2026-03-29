const express = require('express');
const Order = require('../models/Order');
const MenuItem = require('../models/MenuItem');
const Student = require('../models/Student');
const router = express.Router();

//  Helper function
async function calculateTotalPrice(items) {
  const ids = items.map(i => i.menuItem);

  const menuItems = await MenuItem.find({ _id: { $in: ids } });

  const priceMap = {};
  menuItems.forEach(item => {
    priceMap[item._id] = item.price;
  });

  let total = 0;

  for (let i of items) {
    if (!priceMap[i.menuItem]) {
      throw new Error('Invalid menu item ID');
    }
    total += priceMap[i.menuItem] * i.quantity;
  }

  return total;
}

// POST /orders – place order
router.post('/', async (req, res) => {
  try {
    const { student, items } = req.body;

    if (!student || !items || items.length === 0) {
      return res.status(400).json({ error: 'Invalid data' });
    }

    const studentExists = await Student.findById(student);
    if (!studentExists) {
      return res.status(404).json({ error: 'Student not found' });
    }

    const totalPrice = await calculateTotalPrice(items);

    const order = new Order({
      student,
      items,
      totalPrice
    });

    const saved = await order.save();

    const populated = await Order.findById(saved._id)
      .populate('student')
      .populate('items.menuItem');

    res.status(201).json(populated);

  } catch (err) {
    console.error(err.message);
    res.status(400).json({ error: err.message });
  }
});

// GET /orders (pagination)
router.get('/', async (req, res) => {
  try {
    let { page = 1, limit = 5 } = req.query;

    page = parseInt(page);
    limit = parseInt(limit);

    const skip = (page - 1) * limit;

    const orders = await Order.find()
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('student')
      .populate('items.menuItem');

    const total = await Order.countDocuments();

    res.json({
      total,
      page,
      pages: Math.ceil(total / limit),
      data: orders
    });

  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /orders/:id
router.get('/:id', async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('student')
      .populate('items.menuItem');

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    res.json(order);

  } catch (err) {
    console.error(err.message);
    res.status(400).json({ error: 'Invalid ID' });
  }
});

// PATCH update status
router.patch('/:id/status', async (req, res) => {
  try {
    const { status } = req.body;

    const allowed = ['PLACED', 'PREPARING', 'DELIVERED', 'CANCELLED'];

    if (!allowed.includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    )
      .populate('student')
      .populate('items.menuItem');

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    res.json(order);

  } catch (err) {
    console.error(err.message);
    res.status(400).json({ error: err.message });
  }
});

// DELETE order
router.delete('/:id', async (req, res) => {
  try {
    const deleted = await Order.findByIdAndDelete(req.params.id);

    if (!deleted) {
      return res.status(404).json({ error: 'Order not found' });
    }

    res.json({ message: 'Order deleted successfully' });

  } catch (err) {
    console.error(err.message);
    res.status(400).json({ error: 'Invalid ID' });
  }
});

module.exports = router;