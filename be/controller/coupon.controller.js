import Coupon from "../models/coupon.model.js";
import logger from "../lib/logger.js";

// =======================================================
// CREATE COUPON
// =======================================================
export const createCoupon = async (req, res) => {
    try {
        const { code, discountPercentage, expirationDate } = req.body;
        const userId = req.user._id;

        // 1. Validate field
        if (!code || !discountPercentage || !expirationDate) {
            return res.status(400).json({ message: "All fields are required" });
        }

        // 2. Validate date and time
        const expDate = new Date(expirationDate);
        if (isNaN(expDate)) {
            return res.status(400).json({ message: "Invalid expiration date" });
        }

        // 3. Check if user already has a coupon
        const oldCoupon = await Coupon.findOne({ userId });

        if (oldCoupon) {
            // Disable old coupon
            oldCoupon.isActive = false;
            await oldCoupon.save();
            logger.warn(`Old coupon disabled for user ${userId}`);
        }

        // 4. Create new coupon
        const coupon = await Coupon.create({
            code,
            discountPercentage,
            expirationDate: expDate,
            userId
        });

        logger.info(`Coupon created for user ${userId}: ${code}`);

        return res.status(201).json({
            message: "Coupon created successfully",
            coupon
        });

    } catch (error) {
        logger.error("createCoupon error: ", error);

        if (error.code === 11000) {
            return res.status(400).json({ 
                message: "Code or user already has a coupon (unique conflict)" 
            });
        }

        return res.status(500).json({ message: "Server error" });
    }
};

// =======================================================
// GET COUPON
// =======================================================
export const getCoupon = async (req, res) => {
    try {
        const coupon = await Coupon.findOne({
            userId: req.user._id,
            isActive: true
        }).lean();

        logger.info("Coupon found:", coupon);
        return res.json(coupon || null);

    } catch (error) {
        logger.error("Get coupon error:", error);
        return res.status(500).json({ message: "Server error" });
    }
};

// =======================================================
// VALIDATE COUPON
// =======================================================
export const validateCoupon = async (req, res) => {
    try {
        const { code } = req.body;

        const coupon = await Coupon.findOne({
            code: code,
            userId: req.user._id,
            isActive: true
        });

        if (!coupon) {
            logger.warn(`Coupon not found for code: ${code}`);
            return res.status(404).json({ message: "Coupon not found" });
        }

        // Check expiration
        if (coupon.expirationDate.getTime() < Date.now()) {
            coupon.isActive = false;
            await coupon.save();

            logger.warn(`Coupon expired: ${code}`);
            return res.status(410).json({ message: "Coupon expired" });
        }

        logger.info(`Coupon is valid: ${coupon.code}`);

        return res.json({
            message: "Coupon is valid",
            code: coupon.code,
            discountPercentage: coupon.discountPercentage
        });

    } catch (error) {
        logger.error("Validate coupon error:", error);
        return res.status(500).json({ message: "Server error" });
    }
};
