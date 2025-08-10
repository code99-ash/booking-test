const propertySchema = {
  Property: {
    type: 'object',
    properties: {
      id: { type: 'integer', example: 1 },
      title: { type: 'string', example: 'Cozy Cottage' },
      description: { type: 'string', example: 'A lovely place to stay' },
      pricePerNight: { 
        type: 'number', 
        format: 'float', 
        example: 120.5,
        description: 'Price per night in the property\'s base currency'
      },
      availableFrom: { 
        type: 'string', 
        format: 'date', 
        example: '2025-08-01',
        description: 'First date the property can be booked (inclusive)'
      },
      availableTo: { 
        type: 'string', 
        format: 'date', 
        example: '2025-12-31',
        description: 'Last date the property can be booked (inclusive)'
      },
      createdBy: { type: 'integer', example: 1 },
      createdAt: { type: 'string', format: 'date-time', example: '2025-07-31T12:00:00Z' },
      updatedAt: { type: 'string', format: 'date-time', example: '2025-07-31T13:00:00Z' }
    }
  },

  PropertyInput: {
    type: 'object',
    required: ['title', 'description', 'pricePerNight', 'availableFrom', 'availableTo', 'createdBy'],
    properties: {
      title: { type: 'string', example: 'Cozy Cottage' },
      description: { type: 'string', example: 'A lovely place to stay' },
      pricePerNight: { type: 'number', format: 'float', example: 120.5 },
      availableFrom: { type: 'string', format: 'date', example: '2025-08-01' },
      availableTo: { type: 'string', format: 'date', example: '2025-12-31' },
      createdBy: { type: 'integer', example: 1 }
    }
  },

  PropertyUpdateInput: {
    type: 'object',
    properties: {
      title: { type: 'string', example: 'Updated Cottage' },
      description: { type: 'string', example: 'Updated description' },
      pricePerNight: { type: 'number', format: 'float', example: 150 },
      availableFrom: { type: 'string', format: 'date', example: '2025-09-01' },
      availableTo: { type: 'string', format: 'date', example: '2025-12-15' }
    }
  },

  // Specific to availability endpoint
  AvailabilityWindow: {
    type: 'object',
    properties: {
      availability: {
        type: 'array',
        items: {
          $ref: '#/components/schemas/DateRange'
        },
        description: 'List of available date ranges'
      }
    }
  },

  DateRange: {
    type: 'object',
    properties: {
      from: { 
        type: 'string', 
        format: 'date', 
        example: '2025-01-01',
        description: 'Start date of availability (inclusive)'
      },
      to: { 
        type: 'string', 
        format: 'date', 
        example: '2025-01-05',
        description: 'End date of availability (inclusive)'
      }
    }
  },

  // For 400 errors on availability endpoint
  AvailabilityError: {
    type: 'object',
    properties: {
      message: { 
        type: 'string', 
        example: 'Requested dates exceed property availability window' 
      },
      validRange: {
        $ref: '#/components/schemas/DateRange',
        description: 'The property\'s configured availability window'
      }
    }
  }
};

export default propertySchema;