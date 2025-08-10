import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { isEmail } from 'validator';
import User from '../models/user.model';

export async function register(req: Request, res: Response) {
  try {
    const { email, password, role } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    if (!isEmail(email)) {
      return res.status(400).json({ error: 'Please provide a valid email address' });
    }

    const existing = await User.findOne({ where: { email } });
    if (existing) {
      return res.status(409).json({ error: 'Email already exists' });
    }

    const user = await User.create({ email, password, role });
    return res.status(201).json({ id: user.id, email: user.email, role: user.role });
  } catch (err) {
    return res.status(500).json({ error: 'Server error', details: (err as Error).message });
  }
}

export async function login(req: Request, res: Response) {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ where: { email } });
    if (!user || !(await user.validatePassword(password))) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET!, { expiresIn: '1d' });
    return res.json({ token, user: { id: user.id, email: user.email, role: user.role } });
  } catch (err) {
    return res.status(500).json({ error: 'Server error', details: (err as Error).message });
  }
}

export async function me(req: Request, res: Response) {
  const user = (req as any).user as User;
  return res.json({ id: user.id, email: user.email, role: user.role });
}
