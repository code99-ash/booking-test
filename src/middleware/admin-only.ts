import { NextFunction, Response } from 'express';
import { AuthRequest } from './auth';

export function adminOnly(req: AuthRequest, res: Response, next: NextFunction) {
  // Assuming req.user is set by earlier auth middleware
  if (!req.user) {
    return res.status(401).json({ message: 'Unauthorized: no user info' });
  }

  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Forbidden: admin access required' });
  }

  next();
}
