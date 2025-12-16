import logger from "../lib/logger.js";
import { redis } from "../lib/redis.js";
import User from "../models/user.model.js";
import jwt from "jsonwebtoken";

// =======================================================
// Generate Access & Refresh Token
// =======================================================
const generateTokens = (userId) => {
    const accessToken = jwt.sign(
        { userId },
        process.env.ACCESS_TOKEN_SECRET,
        { expiresIn: "15m" }
    );

    const refreshToken = jwt.sign(
        { userId },
        process.env.REFRESH_TOKEN_SECRET,
        { expiresIn: "7d" }
    );

    return { accessToken, refreshToken };
};

// =======================================================
// Store refresh token in Redis
// =======================================================
const storeRefreshToken = async (userId, refreshToken) => {
    await redis.set(
        `refreshToken:${userId}`,
        refreshToken,
        "EX",
        7 * 24 * 60 * 60 // 7 days
    );
};

// =======================================================
// Set cookies helper
// =======================================================
const setCookies = (res, accessToken, refreshToken) => {
    const secure = process.env.NODE_ENV === "production";

    res.cookie("accessToken", accessToken, {
        httpOnly: true,
        secure,
        sameSite: "strict",
        maxAge: 60 * 60 * 60 * 1000, // 1 hour
    });

    res.cookie("refreshToken", refreshToken, {
        httpOnly: true,
        secure,
        sameSite: "strict",
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });
};

// =======================================================
// SIGNUP
// =======================================================
export const signup = async (req, res) => {
    try {
        const { name, email, password, role } = req.body;

        const existUser = await User.findOne({ email });
        if (existUser) {
            return res.status(400).json({
                success: false,
                message: `${email} already taken`,
            });
        }

        const user = await User.create({ name, email, password, role });

        logger.info(`User created: ${user.email}`);

        const { accessToken, refreshToken } = generateTokens(user._id);
        await storeRefreshToken(user._id, refreshToken);

        setCookies(res, accessToken, refreshToken);

        return res.status(201).json({
            message: "User created successfully",
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            
        });
    } catch (error) {
        logger.error("SignUp error:", error);
        return res.status(500).json({ message: "Server error" });
    }
};

// =======================================================
// SIGNIN
// =======================================================
export const signin = async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(401).json({ message: "Invalid credentials" });
        }

        const isMatch = await user.comparePassword(password);
        if (!isMatch) {
            return res.status(401).json({ message: "Invalid credentials" });
        }

        const { accessToken, refreshToken } = generateTokens(user._id);
        await storeRefreshToken(user._id, refreshToken);

        setCookies(res, accessToken, refreshToken);

        logger.info(`User login: ${email} (role: ${user.role})`);

        return res.status(200).json({
            message: "Login success",
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            token: accessToken,
        });

    } catch (error) {
        logger.error("Signin error:", error);
        return res.status(500).json({ message: "Server error" });
    }
};

// =======================================================
// LOGOUT
// =======================================================
export const logout = async (req, res) => {
    try {
        const refreshToken = req.cookies.refreshToken;

        if (refreshToken) {
            const decoded = jwt.verify(
                refreshToken,
                process.env.REFRESH_TOKEN_SECRET
            );

            await redis.del(`refreshToken:${decoded.userId}`);
        }

        res.clearCookie("accessToken");
        res.clearCookie("refreshToken");

        logger.info("Logout successfully");

        return res.json({
            success: true,
            message: "Logout successfully",
        });

    } catch (error) {
        logger.error("Logout error:", error);
        return res.status(500).json({ message: "Server error" });
    }
};

// =======================================================
// REFRESH TOKEN
// =======================================================
export const refreshToken = async (req, res) => {
    try {
        const refreshToken = req.cookies.refreshToken;

        if (!refreshToken) {
            return res.status(401).json({ message: "No refresh token provided" });
        }

        const decoded = jwt.verify(
            refreshToken,
            process.env.REFRESH_TOKEN_SECRET
        );

        const storedToken = await redis.get(`refreshToken:${decoded.userId}`);
        if (storedToken !== refreshToken) {
            return res.status(401).json({ message: "Invalid refresh token" });
        }

        logger.info(`Refresh token valid for user ${decoded.userId}`);

        const newAccessToken = jwt.sign(
            { userId: decoded.userId },
            process.env.ACCESS_TOKEN_SECRET,
            { expiresIn: "15m" }
        );

        res.cookie("accessToken", newAccessToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "strict",
            maxAge: 15 * 60 * 1000,
        });

        return res.json({ message: "Token refreshed successfully" });

    } catch (error) {
        logger.error("RefreshToken error:", error);
        return res.status(500).json({
            message: "Server error",
            error: error.message,
        });
    }
};

// =======================================================
// GET PROFILE
// =======================================================
export const getProfile = async (req, res) => {
    try {
        console.log("REQ.USER:", req.user); 
        console.log("COOKIES:", req.cookies);

        const userId = req.user._id;

        const user = await User.findById(userId)
            .select("-password")
            .lean();

        return res.json({ user });

    } catch (error) {
        logger.error("Get profile error:", error);
        return res.status(500).json({ message: "Server error" });
    }
};


