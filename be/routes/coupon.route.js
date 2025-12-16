import express from 'express';
import { adminRoute, protectRoute } from '../middleware/auth.middleware.js';
import { createCoupon, getCoupon, validateCoupon } from '../controller/coupon.controller.js';

const router = express.Router();

router.get('/', protectRoute, getCoupon);
router.post('/', protectRoute,adminRoute, createCoupon);
router.post('/validate', protectRoute, validateCoupon);

export default router;