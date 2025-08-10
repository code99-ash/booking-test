import { Request, Response } from 'express';
import { Op } from 'sequelize';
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
    return res.status(500).json({ message: 'Internal server error' });
  }
};

// [GET] /properties/:id/availability - get available date ranges excluding bookings
export const getAvailability = async (req: Request, res: Response) => {
  try {
    // 1. Validate input
    const { from, to } = req.query;
    
    if (!from || !to) {
      return res.status(400).json({ message: 'Missing date range parameters' });
    }

    const fromDate = new Date(from as string);
    const toDate = new Date(to as string);
    
    if (fromDate >= toDate) {
      return res.status(400).json({ message: 'End date must be after start date' });
    }

    // 2. Check property exists
    const property = await Property.findByPk(req.params.id);
    if (!property) {
      return res.status(404).json({ message: 'Property not found' });
    }

    // 3. Check against property's availability window
    const propertyAvailableFrom = new Date(property.availableFrom);
    const propertyAvailableTo = new Date(property.availableTo);
    
    if (fromDate < propertyAvailableFrom || toDate > propertyAvailableTo) {
      return res.status(400).json({
        message: 'Requested dates outside property availability',
        propertyAvailability: {
          from: property.availableFrom,
          to: property.availableTo
        }
      });
    }

    // // STILL CONSIDERABLE 
    // 4. Find conflicting bookings
    const bookings = await Booking.findAll({
      where: {
        propertyId: property.id,
        [Op.and]: [
          { startDate: { [Op.lt]: toDate } },
          { endDate: { [Op.gt]: fromDate } }
        ]
      },
      order: [['startDate', 'ASC']]
    });

    // 5. Calculate available slots
    const availability = [];
    let lastAvailable = fromDate;

    for (const booking of bookings) {
      const bookingStart = new Date(booking.startDate);
      const bookingEnd = new Date(booking.endDate);

      if (bookingStart > lastAvailable) {
        availability.push({
          from: lastAvailable.toISOString().split('T')[0],
          to: bookingStart.toISOString().split('T')[0]
        });
      }
      
      // Target the future tense
      lastAvailable = new Date(Math.max(lastAvailable.getTime(), bookingEnd.getTime()));
    }

    // Add remaining slot
    if (lastAvailable < toDate) {
      availability.push({
        from: lastAvailable.toISOString().split('T')[0],
        to: toDate.toISOString().split('T')[0]
      });
    }

    return res.status(200).json({ availability });

  } catch (error) {
    return res.status(500).json({ message: 'Internal server error' });
  }
};