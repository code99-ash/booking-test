const bookingSchema = {
    Booking: {
      type: 'object',
      properties: {
        id: { type: 'integer', example: 1 },
        propertyId: { type: 'integer', example: 123 },
        userName: { type: 'string', example: 'John Doe' },
        startDate: { type: 'string', format: 'date', example: '2025-09-01' },
        endDate: { type: 'string', format: 'date', example: '2025-09-05' },
        bookedBy: { type: 'integer', example: 45 },
        createdAt: { type: 'string', format: 'date-time', example: '2025-08-09T10:00:00.000Z' },
        updatedAt: { type: 'string', format: 'date-time', example: '2025-08-09T10:05:00.000Z' },
      },
    },
  
    CreateBookingInput: {
      type: 'object',
      required: ['propertyId', 'userName', 'startDate', 'endDate'],
      properties: {
        propertyId: { type: 'integer', example: 123 },
        userName: { type: 'string', example: 'John Doe' },
        startDate: { type: 'string', format: 'date', example: '2025-09-01' },
        endDate: { type: 'string', format: 'date', example: '2025-09-05' },
      },
    },
  };
  
  export default bookingSchema;
  