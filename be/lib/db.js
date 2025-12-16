import mogoose from 'mongoose';
import logger from "../lib/logger.js";

export const connectDB = async () => {
    try {
        const conn = await mogoose.connect(process.env.MONGO_URI);
        logger.info(`Mongofb connectd: ${conn.connection.host}`);
    } catch (error) {
        logger.error(`Error: ${error}`);
        process.exit(1);
    }
}