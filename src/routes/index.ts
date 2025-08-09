import { Router } from "express";
import propertyRouter from './property.route';
import userRouter from './user.route';

const router = Router()

router.use('/users', userRouter);
router.use('/properties', propertyRouter);

export default router;