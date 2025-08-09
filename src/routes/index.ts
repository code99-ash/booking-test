import { Router } from "express";
import bookingRouter from './booking.route';
import propertyRouter from './property.route';
import userRouter from './user.route';

const router = Router()

router.use('/users', userRouter);
router.use('/properties', propertyRouter);
router.use('/bookings', bookingRouter);

export default router;