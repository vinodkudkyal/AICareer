import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import bodyParser from 'body-parser';
import nodemailer from 'nodemailer';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
import crypto from 'crypto';

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(bodyParser.json());

// MongoDB Connection
mongoose.connect('mongodb+srv://vinodkudkyal05:YbVpSmZ3c4lTg1Eo@miniproject.xqkwzvf.mongodb.net/CareerAI?retryWrites=true&w=majority', {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => console.log('MongoDB connected'))
.catch(err => console.log(err));

// User Model
const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, default: 'user' },
  createdAt: { type: Date, default: Date.now }
});

const User = mongoose.model('User', UserSchema);

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: 'vinodkudkyal05@gmail.com',
      pass: 'jsnu zngf uudy hsge' // Use the generated app password here
    }
  });

// Routes
app.post('/api/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists' });
    }

    // Create new user
    const user = new User({ name, email, password });
    await user.save();

    // Send welcome email
    const mailOptions = {
        from: '"CareerAI Support" <vinodkudkyal05@gmail.com>',
        to: email,
        subject: 'Welcome to CareerAI - Start Your Journey!',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h1 style="color: #2563eb;">Welcome to CareerAI, ${name}!</h1>
            <p>Thank you for registering with us. We're excited to help you with your career journey.</p>
            
            <div style="background-color: #f3f4f6; padding: 20px; margin: 20px 0; border-radius: 8px;">
              <h2 style="color: #2563eb;">Get Started</h2>
              <p>Here are some ways to begin:</p>
              <ul>
                <li>Complete your profile</li>
                <li>Explore career recommendations</li>
                <li>Connect with mentors</li>
              </ul>
            </div>
            
            <p>If you have any questions, reply to this email.</p>
            
            <div style="margin-top: 30px; font-size: 12px; color: #6b7280;">
              <p>CareerAI Team</p>
              <p>© ${new Date().getFullYear()} CareerAI. All rights reserved.</p>
            </div>
          </div>
        `,
        text: `Welcome to CareerAI, ${name}!\n\nThank you for registering with us. We're excited to help you with your career journey.\n\nGet started by completing your profile and exploring career recommendations.\n\nIf you have any questions, reply to this email.\n\nBest regards,\nCareerAI Team`
      };

    transporter.sendMail(mailOptions, (error, info) => {
      if (error) {
        console.log('Error sending email:', error);
      } else {
        console.log('Email sent:', info.response);
      }
    });

    // Create token
    const token = jwt.sign({ userId: user._id }, 'your-secret-key', { expiresIn: '1h' });

    res.status(201).json({ token, user: { id: user._id, name: user.name, email: user.email } });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Add this model after your User model
// Change the OTP schema to use expires with TTL index
const OTPSchema = new mongoose.Schema({
    email: { type: String, required: true },
    otp: { type: String, required: true },
    createdAt: { type: Date, default: Date.now, expires: '10m' } // Automatically deletes after 10 minutes
  });
  const OTP = mongoose.model('OTP', OTPSchema);
  
  // Add these new routes after your existing routes
  app.post('/api/forgot-password', async (req, res) => {
    try {
      const { email } = req.body;
      
      // Check if user exists
      const user = await User.findOne({ email });
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }
  
      // Delete any existing OTPs for this email first
      await OTP.deleteMany({ email });
  
      // Generate and save new OTP
      const otp = crypto.randomInt(100000, 999999).toString();
      await OTP.create({ email, otp });
  
      // Send OTP email
      const mailOptions = {
        from: '"CareerAI Support" <vinodkudkyal05@gmail.com>',
        to: email,
        subject: 'Password Reset OTP',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h1 style="color: #2563eb;">Password Reset Request</h1>
            <p>Your OTP for password reset is:</p>
            <h2 style="font-size: 24px; letter-spacing: 2px;">${otp}</h2>
            <p>This OTP is valid for 10 minutes.</p>
            <div style="margin-top: 30px; font-size: 12px; color: #6b7280;">
              <p>If you didn't request this, please ignore this email.</p>
            </div>
          </div>
        `
      };
  
      await transporter.sendMail(mailOptions);
      res.json({ message: 'OTP sent to your email' });
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: 'Server error' });
    }
  });
  
  app.post('/api/verify-otp', async (req, res) => {
    try {
      const { email, otp } = req.body;
      
      // Find and delete the OTP record in one operation
      const otpRecord = await OTP.findOneAndDelete({ email, otp });
      
      if (!otpRecord) {
        return res.status(400).json({ message: 'Invalid OTP' });
      }
  
      // Check if OTP is expired (should be handled by TTL but double-check)
      const now = new Date();
      const createdAt = new Date(otpRecord.createdAt);
      const diffInMinutes = (now - createdAt) / (1000 * 60);
      
      if (diffInMinutes > 10) {
        return res.status(400).json({ message: 'OTP expired' });
      }
  
      res.json({ message: 'OTP verified successfully' });
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: 'Server error' });
    }
  });
  
  app.post('/api/reset-password', async (req, res) => {
    try {
      const { email, newPassword } = req.body;
      
      // Find user and update password
      const user = await User.findOne({ email });
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }
  
      user.password = newPassword;
      await user.save();
  
      res.json({ message: 'Password updated successfully' });
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: 'Server error' });
    }
  });


app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    // In a real app, you would compare hashed passwords
    if (user.password !== password) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    // Create token
    const token = jwt.sign({ userId: user._id }, 'your-secret-key', { expiresIn: '1h' });

    res.json({ token, user: { id: user._id, name: user.name, email: user.email } });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Protected route example
app.get('/api/dashboard', async (req, res) => {
  try {
    // Verify token
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    const decoded = jwt.verify(token, 'your-secret-key');
    const user = await User.findById(decoded.userId).select('-password');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json(user);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

const PORT = process.env.PORT || 5001;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));