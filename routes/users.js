var express = require('express');
var router = express.Router();
var userSchema = require('../models/user.model');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { Schema } = require('mongoose');
const tokenMiddleware = require('../middlewares/token.middleware');

router.post('/login', async function (req, res) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({
        status: 400,
        message: "email and password are required",
        data: null
      })
    }

    const user = await userSchema.findOne({ email })
    if (!user) {
      return res.status(400).json({
        status: 400,
        message: "invalid email",
        data: user
      })
    }

    const matched = await bcrypt.compare(password, user.password)
    if (!matched) {
      return res.status(400).json({
        status: 400,
        message: "invalid password",
        data: matched
      })
    }

    if (user.approvalStatus !== 'approved') {
      return res.status(401).json({
        status: 401,
        message: "your account aren't approved yet",
        data: user.approvalStatus
      })
    }

    const token = jwt.sign(
      {
        id: user._id,
        email: user.email,
        name: user.name
      },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRE || '1h' }
    );

    res.status(200).json({
      status: 200,
      message: "login successful",
      data: {
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          approvalStatus: user.approvalStatus
        }
      }
    })

  } catch (error) {
    res.status(500).json({
      status: 500,
      message: error.message,
      data: error
    })
  }
});

router.post('/register', async function (req, res) {
  try {
    const { name, age, password, email, phone } = req.body;
    if (!email || !password) {
      return res.status(400).json({
        status: 400,
        message: "email and password are required",
        data: [email, password]
      })
    }

    const excistAccount = await userSchema.findOne({ email });
    if (excistAccount) {
      return res.status(400).json({
        status: 400,
        message: "this email is already in used",
        data: excistAccount
      })
    }

    const newUser = new userSchema({ name, age, password: await bcrypt.hash(password, 10), email, phone });
    await newUser.save();
    res.status(201).json({
      status: 201,
      message: "user register successfully",
      data: newUser
    })

  } catch (error) {
    res.status(500).json({
      status: 500,
      message: error.message,
      data: error
    })
  }
})

router.put('/users/:id/approve', async function (req, res) {
  try {
    const userId = req.params.id;
    const { approvalStatus } = req.body;

    if (!approvalStatus || approvalStatus.trim() === '') {
      return res.status(400).json({
        status: 400,
        message: "approval status are required",
        data: approvalStatus
      })
    }
    
    const user = await userSchema.findByIdAndUpdate(
      userId,
      { approvalStatus: approvalStatus },
      { new: true }
    );
    res.status(200).json({
      status: 200,
      message: "user is " + user.approvalStatus,
      data: user
    })
  } catch (error) {
    res.status(500).json({
      status: 500,
      message: error.message,
      data: error
    })
  }
});

module.exports = router;