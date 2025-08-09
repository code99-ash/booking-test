import { NextFunction, Response } from 'express';
import Booking from '../models/booking.model';
import { AuthRequest } from './auth';

export async function myBookingRight(req: AuthRequest, res: Response, next: NextFunction) {
  const bookingId = req.params.id;
  const userId = req.user?.id;
  const userRole = req.user?.role;

  if (userRole === 'admin') {
    return next();
  }

  const booking = await Booking.findByPk(bookingId);
  if (!booking) {
    return res.status(404).json({ message: 'Booking not found' });
  }

  // Check ownership by bookedBy field
  if (booking.bookedBy !== userId) {
    return res.status(403).json({ message: 'Forbidden: not owner of booking' });
  }

  next();
}
