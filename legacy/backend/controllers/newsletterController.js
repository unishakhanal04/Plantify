import Newsletter from '../models/Newsletter.js';

export async function subscribe(request, response, next) {
  try {
    const email = String(request.body.email || '').trim().toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      return response.status(400).json({ success: false, message: 'Enter a valid email address.' });
    }
    const existing = await Newsletter.findOne({ email });
    if (existing) return response.status(409).json({ success: false, message: 'This email is already subscribed.' });
    await Newsletter.create({ email });
    response.status(201).json({ success: true, message: 'Thank you — you are on the list.' });
  } catch (error) { next(error); }
}
