import jwt from 'jsonwebtoken';
import User from '../models/user.model.js';
import logger from '../lib/logger.js';

export const protectRoute = async (req, res, next) => {
    const accessToken = req.cookies.accessToken;

    if (!accessToken) {
        logger.warn("No access token provided");
        return res.status(401).json({ message: "Unauthorized" });
    }

    try {
        const decoded = jwt.verify(accessToken, process.env.ACCESS_TOKEN_SECRET);

        const user = await User.findById(decoded.userId).select("-password");

        if (!user) {
            logger.warn("User not found for ID: " + decoded.userId);
            return res.status(401).json({ message: "Unauthorized" });
        }

        req.user = user;
        next();

    } catch (err) {
        logger.error("Access token error:", err);
        if (err.name === "TokenExpiredError") {
            return res.status(401).json({ message: "Token expired" });
        }
        return res.status(401).json({ message: "Unauthorized" });
    }
};


export const adminRoute = (req, res, next) => {
    if(req.user && req.user.role === 'admin') {
        next();
    }else{
        res.status(401).json({message: "Unauthorized"});
        logger.warn('Admin route denied');
    }

}