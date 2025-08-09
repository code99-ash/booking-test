const commonSchema = {
    ErrorResponse: {
      type: 'object',
      properties: {
        message: { type: 'string', example: 'Something went wrong' },
      },
    },
};

export default commonSchema;
  