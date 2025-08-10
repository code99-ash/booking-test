import { Request, Response } from 'express';
import Booking from '../models/booking.model';
import Property from '../models/property.model';

// [GET] /properties - list all properties
export async function listProperties(req: Request, res: Response) {
  try {
    const properties = await Property.findAll();
    res.json(properties);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch properties' });
  }
}

// [GET] /properties/:id - get one property by id
export async function getPropertyById(req: Request, res: Response) {
  try {
    const property = await Property.findByPk(req.params.id);
    if (!property) return res.status(404).json({ message: 'Property not found' });
    res.json(property);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch property' });
  }
}

// [POST] /properties - create a new property
export async function createProperty(req: Request, res: Response) {
  try {
    const createdBy = req.user?.id as number; // Ascertained by middleware
    const { title, description, pricePerNight, availableFrom, availableTo } = req.body;
    const property = await Property.create({
      title,
      description,
      pricePerNight,
      availableFrom,
      availableTo,
      createdBy,
    });
    res.status(201).json(property);
  } catch (error) {
    res.status(500).json({ message: 'Failed to create property' });
  }
}

// [PUT] /properties/:id - update property by id
export async function updateProperty(req: Request, res: Response) {
  try {
    const property = await Property.findByPk(req.params.id);
    if (!property) return res.status(404).json({ message: 'Property not found' });
    
    const { range, ...rest } = req.body;
    await property.update({ ...rest, ...range });
    
    // Reload the instance to get fresh data from database
    await property.reload();
    
    res.json(property);
  } catch (error) {
    res.status(500).json({ 
      message: 'Failed to update property',
      error: error instanceof Error ? error.message : 'Unknown error' 
    });
  }
}

// [DELETE] /properties/:id - delete property by id
export const deleteProperty = async (req: Request, res: Response) => {
  try {
    const propertyId = parseInt(req.params.id);
    if (isNaN(propertyId)) {
      return res.status(400).json({ message: 'Invalid property ID' });
    }

    const property = await Property.findByPk(propertyId);
    if (!property) {
      return res.status(404).json({ message: 'Property not found' });
    }

    await property.destroy();
    return res.status(204).end();
  } catch (error) {
    console.error('Delete property error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

// [GET] /properties/:id/availability - get available date ranges excluding bookings
export async function getAvailability(req: Request, res: Response) {
  try {
    const propertyId = Number(req.params.id);
    const property = await Property.findByPk(propertyId);
    if (!property) return res.status(404).json({ message: 'Property not found' });

    const bookings = await Booking.findAll({
      where: { propertyId },
      order: [['startDate', 'ASC']],
    });

    const availableFrom = new Date(property.availableFrom);
    const availableTo = new Date(property.availableTo);

    let freeRanges = [];
    let cursor = availableFrom;

    for (const booking of bookings) {
      const bookingStart = new Date(booking.startDate);
      const bookingEnd = new Date(booking.endDate);

      if (bookingStart > cursor) {
        freeRanges.push({
          from: cursor.toISOString().slice(0, 10),
          to: bookingStart.toISOString().slice(0, 10),
        });
      }
      if (bookingEnd > cursor) cursor = new Date(bookingEnd.getTime() + 86400000);
    }

    if (cursor <= availableTo) {
      freeRanges.push({
        from: cursor.toISOString().slice(0, 10),
        to: availableTo.toISOString().slice(0, 10),
      });
    }

    res.json({ availability: freeRanges });
  } catch (error) {
    res.status(500).json({ message: 'Failed to get availability' });
  }
}
