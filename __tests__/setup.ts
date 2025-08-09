import sequelize from '../src/config/db';
import Booking from '../src/models/booking.model';
import Property from '../src/models/property.model';
import User from '../src/models/user.model';

beforeAll(async () => {
  // Sync all models in correct order
  await sequelize.sync({ force: true });
});

afterEach(async () => {
  // Clear all tables after each test
  await Booking.destroy({ where: {}, truncate: true, cascade: true });
  await Property.destroy({ where: {}, truncate: true, cascade: true });
  await User.destroy({ where: {}, truncate: true, cascade: true });
});

afterAll(async () => {
  await sequelize.close();
});