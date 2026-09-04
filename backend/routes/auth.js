const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { check, validationResult } = require('express-validator');
const auth = require('../middleware/auth');

// ============================
// @route   POST /api/auth/register
// @desc    Register user
// @access  Public
// ============================
router.post(
  '/register',
  [
    check('username', 'Username is required').not().isEmpty(),
    check('email', 'Please include a valid email').isEmail(),
    check('password', 'Password must be at least 6 characters').isLength({ min: 6 }),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const { username, email, password, dietaryRestrictions } = req.body;

      // Check if user exists (email or username)
      let user = await User.findOne({ $or: [{ email }, { username }] });
      if (user) {
        return res.status(400).json({ message: 'User already exists with that email or username' });
      }

      // ✅ DO NOT HASH HERE (model handles it)
      user = new User({
        username,
        email,
        password,
        dietaryRestrictions: dietaryRestrictions || [],
      });

      await user.save();

      const token = jwt.sign(
        { userId: user._id },
        process.env.JWT_SECRET,
        { expiresIn: '7d' }
      );

      res.status(201).json({
        token,
        user: {
          id: user._id,
          username: user.username,
          email: user.email,
          dietaryRestrictions: user.dietaryRestrictions,
        },
      });
    } catch (error) {
      console.error('REGISTER ERROR:', error);
      res.status(500).json({ message: 'Server error' });
    }
  }
);

// ============================
// @route   POST /api/auth/login
// @desc    Login user
// @access  Public
// ============================
router.post(
  '/login',
  [
    check('email', 'Please include a valid email').isEmail(),
    check('password', 'Password is required').exists(),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const { email, password } = req.body;

      const user = await User.findOne({ email });
      if (!user) {
        return res.status(400).json({ message: 'Invalid credentials' });
      }

      const isMatch = await user.comparePassword(password);
      if (!isMatch) {
        return res.status(400).json({ message: 'Invalid credentials' });
      }

      const token = jwt.sign(
        { userId: user._id },
        process.env.JWT_SECRET,
        { expiresIn: '7d' }
      );

      res.json({
        token,
        user: {
          id: user._id,
          username: user.username,
          email: user.email,
          dietaryRestrictions: user.dietaryRestrictions,
          savedRecipes: user.savedRecipes,
        },
      });
    } catch (error) {
      console.error('LOGIN ERROR:', error);
      res.status(500).json({ message: 'Server error' });
    }
  }
);

// ============================
// @route   GET /api/auth/me
// @desc    Get current user
// @access  Private
// ============================
router.get('/me', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select('-password');
    res.json(user);
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
