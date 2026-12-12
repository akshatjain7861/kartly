import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import User from '../models/User.js';
import { protect, signToken } from '../middleware/auth.js';
import { asyncHandler, HttpError } from '../utils/http.js';

const router = Router();

// Slow down password guessing
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 20, standardHeaders: 'draft-7', legacyHeaders: false });

router.post(
  '/register',
  authLimiter,
  asyncHandler(async (req, res) => {
    const { name, email, password } = req.body || {};
    if (!name || !email || !password) throw new HttpError(400, 'Name, email and password are required');
    if (String(password).length < 8) throw new HttpError(400, 'Password must be at least 8 characters');

    const exists = await User.exists({ email: String(email).toLowerCase() });
    if (exists) throw new HttpError(409, 'An account with this email already exists');

    const user = await User.create({ name, email, password });
    res.status(201).json({ user: user.toPublic(), token: signToken(user._id) });
  })
);

router.post(
  '/login',
  authLimiter,
  asyncHandler(async (req, res) => {
    const { email, password } = req.body || {};
    if (!email || !password) throw new HttpError(400, 'Email and password are required');

    const user = await User.findOne({ email: String(email).toLowerCase() }).select('+password');
    if (!user || !(await user.matchPassword(String(password)))) {
      throw new HttpError(401, 'Invalid email or password');
    }
    res.json({ user: user.toPublic(), token: signToken(user._id) });
  })
);

router.get('/me', protect, (req, res) => {
  res.json({ user: req.user.toPublic() });
});

export default router;
