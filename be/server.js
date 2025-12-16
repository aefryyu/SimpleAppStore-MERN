import express from 'express';
import dotenv from 'dotenv';
import authRoute from './routes/auth.route.js';
import productRoute from './routes/product.route.js';
import cartRoute from './routes/cart.route.js';
import couponRoute from './routes/coupon.route.js';
import analysticRoute from './routes/analystic.route.js';
import paymentRouter from './routes/payment.route.js';
import { connectDB } from './lib/db.js';
import cookieParser from 'cookie-parser';
import cors from "cors";
import path from 'path';

dotenv.config();
const app = express();

const PORT = process.env.PORT;
const __dirname = path.resolve();

// Body Parser
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// CORS
app.use(cors({
    origin: "http://localhost:5173",
    credentials: true,
}));

// Handle preflight OPTIONS safely
app.use((req, res, next) => {
	res.header("Access-Control-Allow-Origin", "http://localhost:5173");
	res.header("Access-Control-Allow-Credentials", "true");
	res.header("Access-Control-Allow-Headers", "Content-Type, Authorization");
	res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, PATCH, OPTIONS");

	if (req.method === "OPTIONS") {
		return res.sendStatus(200);
	}

	next();
});

// ROUTES
app.use("/api/auth", authRoute);
app.use("/api/product", productRoute);
app.use("/api/cart", cartRoute);
app.use("/api/coupon", couponRoute);
app.use("/api/analystics", analysticRoute);
app.use("/api/payment", paymentRouter);

app.get('/', (req, res) => {
    res.json({
        code: 200,
        success: true,
        message: 'Server Running'
    })
});

// Production
if (process.env.NODE_ENV === "production") {
	app.use(express.static(path.join(__dirname, "/frontend/dist")));

	app.get("*", (req, res) => {
		res.sendFile(path.resolve(__dirname, "frontend", "dist", "index.html"));
	});
}

app.listen(PORT, () => {
	console.log(`Server is running on port ${PORT}`);
	connectDB();
});
