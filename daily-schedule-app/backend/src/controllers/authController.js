const jwt = require('jsonwebtoken');
const User = require('../models/User');
const memoryStore = require('../config/memoryStore');
const bcrypt = require('bcryptjs');

// Generate JWT Token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE
  });
};

// @desc    Register user
// @route   POST /api/auth/register
// @access  Public
exports.register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    // Check if user exists
    let userExists;
    if (process.env.USE_MEMORY_STORE === 'true') {
      userExists = await memoryStore.findUserByEmail(email);
    } else {
      userExists = await User.findOne({ email });
    }
    
    if (userExists) {
      return res.status(400).json({
        success: false,
        error: 'User already exists'
      });
    }

    let user;
    if (process.env.USE_MEMORY_STORE === 'true') {
      // Hash password manually for memory store
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);
      
      user = await memoryStore.createUser({
        name,
        email,
        password: hashedPassword,
        avatar: '',
        preferences: {
          theme: 'light',
          notifications: { email: true, push: true },
          timezone: 'UTC'
        },
        role: 'user'
      });
    } else {
      user = await User.create({
        name,
        email,
        password
      });
    }

    const token = generateToken(user._id || user.id);

    res.status(201).json({
      success: true,
      data: {
        user: {
          id: user._id || user.id,
          name: user.name,
          email: user.email,
          avatar: user.avatar,
          preferences: user.preferences,
          role: user.role
        },
        token
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Validate email & password
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        error: 'Please provide email and password'
      });
    }

    // Check for user
    let user;
    if (process.env.USE_MEMORY_STORE === 'true') {
      user = await memoryStore.findUserByEmail(email);
    } else {
      user = await User.findOne({ email }).select('+password');
    }

    if (!user) {
      return res.status(401).json({
        success: false,
        error: 'Invalid credentials'
      });
    }

    // Check if password matches
    let isMatch;
    if (process.env.USE_MEMORY_STORE === 'true') {
      isMatch = await bcrypt.compare(password, user.password);
    } else {
      isMatch = await user.matchPassword(password);
    }

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        error: 'Invalid credentials'
      });
    }

    const token = generateToken(user._id || user.id);

    res.status(200).json({
      success: true,
      data: {
        user: {
          id: user._id || user.id,
          name: user.name,
          email: user.email,
          avatar: user.avatar,
          preferences: user.preferences,
          role: user.role
        },
        token
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get current logged in user
// @route   GET /api/auth/me
// @access  Private
exports.getMe = async (req, res, next) => {
  try {
    res.status(200).json({
      success: true,
      data: req.user
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update user profile
// @route   PUT /api/auth/updateprofile
// @access  Private
exports.updateProfile = async (req, res, next) => {
  try {
    const fieldsToUpdate = {
      name: req.body.name,
      avatar: req.body.avatar,
      preferences: req.body.preferences
    };

    let user;
    const userId = req.user._id || req.user.id;
    
    if (process.env.USE_MEMORY_STORE === 'true') {
      user = await memoryStore.updateUser(userId, fieldsToUpdate);
    } else {
      user = await User.findByIdAndUpdate(userId, fieldsToUpdate, {
        new: true,
        runValidators: true
      });
    }

    res.status(200).json({
      success: true,
      data: user
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update password
// @route   PUT /api/auth/updatepassword
// @access  Private
exports.updatePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        error: 'Please provide current and new password'
      });
    }

    let user;
    const userId = req.user._id || req.user.id;
    
    if (process.env.USE_MEMORY_STORE === 'true') {
      user = await memoryStore.findUserById(userId);
    } else {
      user = await User.findById(userId).select('+password');
    }

    let isMatch;
    if (process.env.USE_MEMORY_STORE === 'true') {
      isMatch = await bcrypt.compare(currentPassword, user.password);
    } else {
      isMatch = await user.matchPassword(currentPassword);
    }

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        error: 'Current password is incorrect'
      });
    }

    if (process.env.USE_MEMORY_STORE === 'true') {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(newPassword, salt);
      user = await memoryStore.updateUser(userId, { password: hashedPassword });
    } else {
      user.password = newPassword;
      await user.save();
    }

    const token = generateToken(user._id || user.id);

    res.status(200).json({
      success: true,
      data: { token }
    });
  } catch (error) {
    next(error);
  }
};
