import sequelize from '../src/config/db';

beforeAll(async () => {
  // Sync all models in correct order
  await sequelize.sync({ force: true });
});

afterAll(async () => {
  // await Booking.destroy({ where: {}, truncate: true, cascade: true });
  // await Property.destroy({ where: {}, truncate: true, cascade: true });
  // await User.destroy({ where: {}, truncate: true, cascade: true });
  await sequelize.close();
});