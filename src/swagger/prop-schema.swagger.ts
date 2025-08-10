const propertySchema = {
    Property: {
      type: 'object',
      properties: {
        id: {
          type: 'integer',
          example: 1,
        },
        title: {
          type: 'string',
          example: 'Cozy Cottage',
        },
        description: {
          type: 'string',
          example: 'A lovely place to stay',
        },
        pricePerNight: {
          type: 'number',
          format: 'float',
          example: 120.5,
        },
        availableFrom: {
          type: 'string',
          format: 'date',
          example: '2025-08-01',
        },
        availableTo: {
          type: 'string',
          format: 'date',
          example: '2025-12-31',
        },
        createdBy: {
          type: 'integer',
          example: 1,
        },
        createdAt: {
          type: 'string',
          format: 'date-time',
          example: '2025-07-31T12:00:00.000Z',
        },
        updatedAt: {
          type: 'string',
          format: 'date-time',
          example: '2025-07-31T13:00:00.000Z',
        },
      },
    },
  
    PropertyInput: {
      type: 'object',
      required: ['title', 'description', 'pricePerNight', 'availableFrom', 'availableTo', 'createdBy'],
      properties: {
        title: {
          type: 'string',
          example: 'Cozy Cottage',
        },
        description: {
          type: 'string',
          example: 'A lovely place to stay',
        },
        pricePerNight: {
          type: 'number',
          format: 'float',
          example: 120.5,
        },
        availableFrom: {
          type: 'string',
          format: 'date',
          example: '2025-08-01',
        },
        availableTo: {
          type: 'string',
          format: 'date',
          example: '2025-12-31',
        },
        createdBy: {
          type: 'integer',
          example: 1,
        },
      },
    },

    PropertyUpdateInput: {
      type: 'object',
      properties: {
        title: { type: 'string', example: 'Updated Cottage' },
        description: { type: 'string', example: 'Updated description' },
        pricePerNight: { type: 'number', format: 'float', example: 150 },
        range: {
          type: 'object',
          required: ['availableFrom', 'availableTo'],
          properties: {
            availableFrom: { type: 'string', format: 'date', example: '2025-09-01' },
            availableTo: { type: 'string', format: 'date', example: '2025-12-15' }
          }
        }
      }
    },
  
    ErrorResponse: {
      type: 'object',
      properties: {
        message: { type: 'string', example: 'Something went wrong' },
      },
    },
};

export default propertySchema;
  