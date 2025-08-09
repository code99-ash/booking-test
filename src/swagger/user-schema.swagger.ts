const userSchema = {
    User: {
      type: 'object',
      properties: {
        id: {
          type: 'string',
          format: 'uuid',
          example: '8b52d5d6-8a2d-4d6d-b7d4-9f55a2c88e71',
        },
        email: {
          type: 'string',
          example: 'johndoe@example.com',
        },
        role: {
          type: 'string',
          enum: ['admin', 'regular'],
          example: 'regular',
        },
        createdAt: {
          type: 'string',
          format: 'date-time',
          example: '2025-08-09T10:00:00.000Z',
        },
        updatedAt: {
          type: 'string',
          format: 'date-time',
          example: '2025-08-09T10:05:00.000Z',
        },
      },
    },

    LoginInput: {
        type: 'object',
        required: ['email', 'password'],
        properties: {
          email: { type: 'string', format: 'email', example: 'johndoe@example.com' },
          password: { type: 'string', example: 'secret123' },
        },
    },      
  
    RegisterUserInput: {
      type: 'object',
      required: ['email', 'password', 'role'],
      properties: {
        email: { type: 'string', example: 'johndoe@example.com' },
        password: { type: 'string', example: 'secret123' },
        role: { type: 'string', enum: ['admin', 'regular'], example: 'regular' },
      },
    },
  
    ErrorResponse: {
      type: 'object',
      properties: {
        message: { type: 'string', example: 'Something went wrong' },
      },
    },
};
  
export default userSchema