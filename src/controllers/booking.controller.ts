import { Request, Response } from 'express';
import { Op } from 'sequelize';
import { AuthRequest } from '../middleware/auth';
import Booking from '../models/booking.model';
import Property from '../models/property.model';
import User from '../models/user.model';

// Helper: Check if dates overlap existing bookings for a property
async function isBookingOverlap(propertyId: number, startDate: string, endDate: string) {
  const overlappingBooking = await Booking.findOne({
    where: {
      propertyId,
      [Op.or]: [
        {
          startDate: { [Op.between]: [startDate, endDate] },
        },
        {
          endDate: { [Op.between]: [startDate, endDate] },
        },
        {
          startDate: { [Op.lte]: startDate },
          endDate: { [Op.gte]: endDate },
        },
      ],
    },
  });
  return !!overlappingBooking;
}

export async function createBooking(req: AuthRequest, res: Response) {
  try {
    const { propertyId, userName, startDate, endDate } = req.body;
    const userId = req.user?.id;

    if (!propertyId || !userName || !startDate || !endDate) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    if (new Date(startDate) >= new Date(endDate)) {
      return res.status(400).json({ message: 'startDate must be before endDate' });
    }

    const property = await Property.findByPk(propertyId);
    if (!property) {
      return res.status(404).json({ message: 'Property not found' });
    }

    // Check dates within property availability
    if (
      new Date(startDate) < new Date(property.availableFrom) ||
      new Date(endDate) > new Date(property.availableTo)
    ) {
      return res.status(400).json({ message: 'Booking dates outside property availability' });
    }

    // Check for booking overlaps
    const overlap = await isBookingOverlap(propertyId, startDate, endDate);
    if (overlap) {
      return res.status(409).json({ message: 'Booking dates overlap with existing booking' });
    }

    // Create booking
    const booking = await Booking.create({
      propertyId,
      userName,
      startDate,
      endDate,
      bookedBy: userId,
    });

    return res.status(201).json(booking);
  } catch (error) {
    console.error('Create Booking Error:', error);
    return res.status(500).json({ message: 'Internal Server Error' });
  }
}

export async function deleteBooking(req: Request, res: Response) {
  try {
    const bookingId = req.params.id;

    const booking = await Booking.findByPk(bookingId);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    await booking.destroy();

    return res.status(204).send();
  } catch (error) {
    console.error('Delete Booking Error:', error);
    return res.status(500).json({ message: 'Internal Server Error' });
  }
}

export async function listBookings(req: Request, res: Response) {
  try {
    // Optionally, add filters here for user or admin
    const bookings = await Booking.findAll({
      include: [{ model: Property }, { model: User }],
    });

    return res.status(200).json(bookings);
  } catch (error) {
    console.error('List Bookings Error:', error);
    return res.status(500).json({ message: 'Internal Server Error' });
  }
}

export async function getBookingById(req: Request, res: Response) {
  try {
    const bookingId = req.params.id;
    const booking = await Booking.findByPk(bookingId, {
      include: [{ model: Property }, { model: User }],
    });

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    return res.status(200).json(booking);
  } catch (error) {
    console.error('Get Booking Error:', error);
    return res.status(500).json({ message: 'Internal Server Error' });
  }
}
