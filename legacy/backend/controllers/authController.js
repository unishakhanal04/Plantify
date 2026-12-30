import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const createToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET || 'development-only-change-this-secret', { expiresIn: '7d' });
const userResponse = (user) => ({ id: user._id, fullName: user.fullName, email: user.email, careNotes: user.careNotes });

export async function signUp(request, response, next) {
  try {
    const { fullName, email, password, dateOfBirth, careNotes = false } = request.body;
    if (!fullName?.trim() || !email || !password || !dateOfBirth) return response.status(400).json({ success: false, message: 'Please complete all required fields.' });
    if (String(password).length < 8) return response.status(400).json({ success: false, message: 'Password must be at least 8 characters.' });
    if (Number.isNaN(new Date(dateOfBirth).getTime())) return response.status(400).json({ success: false, message: 'Enter a valid date of birth.' });
    if (await User.exists({ email: String(email).toLowerCase().trim() })) return response.status(409).json({ success: false, message: 'An account already exists for this email.' });
    const user = await User.create({ fullName, email, password, dateOfBirth, careNotes: Boolean(careNotes) });
    response.status(201).json({ success: true, message: 'Your Plantify account is ready.', data: { user: userResponse(user), token: createToken(user._id.toString()) } });
  } catch (error) { next(error); }
}

export async function login(request, response, next) {
  try {
    const email = String(request.body.email || '').toLowerCase().trim();
    const password = String(request.body.password || '');
    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.matchesPassword(password))) return response.status(401).json({ success: false, message: 'Email or password is incorrect.' });
    response.json({ success: true, message: `Welcome back, ${user.fullName.split(' ')[0]}.`, data: { user: userResponse(user), token: createToken(user._id.toString()) } });
  } catch (error) { next(error); }
}
