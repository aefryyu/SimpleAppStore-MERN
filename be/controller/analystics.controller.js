import Order from "../models/order.model.js";
import Product from "../models/product.model.js";
import User from "../models/user.model.js";
import logger from "../lib/logger.js";

// =======================================================
// ANALYTICS DATA
// =======================================================
export const getAnalyticsData = async () => {
    const totalUsers = await User.countDocuments();
    const totalProducts = await Product.countDocuments();

    const salesData = await Order.aggregate([
        {
            $group: {
                _id: null,
                totalSales: { $sum: 1 },
                totalRevenue: { $sum: "$totalAmount" }
            }
        }
    ]);

    const { totalSales, totalRevenue } = salesData[0] || {
        totalSales: 0,
        totalRevenue: 0,
    };

    return {
        users: totalUsers,
        products: totalProducts,
        totalSales,
        totalRevenue,
    };
};

// =======================================================
// SALES DATA
// =======================================================
export const getDailySalesData = async (startDate, endDate) => {
    const dailySalesData = await Order.aggregate([
        {
            $match: {
                createdAt: {
                    $gte: startDate,
                    $lte: endDate
                }
            }
        },
        {
            $group: {
                _id: {
                    $dateToString: {
                        format: "%Y-%m-%d",
                        date: "$createdAt"
                    }
                },
                totalSales: { $sum: 1 },
                totalRevenue: { $sum: "$totalAmount" }
            }
        },
        { $sort: { _id: 1 } }
    ]);

    const dates = getDatesInRange(startDate, endDate);

    return dates.map(date => {
        const dateStr = date.toISOString().split("T")[0];
        const found = dailySalesData.find(d => d._id === dateStr);

        return {
            name: dateStr, // ⬅️ penting untuk recharts
            sales: found?.totalSales || 0,
            revenue: found?.totalRevenue || 0,
        };
    });
};

function getDatesInRange(startDate, endDate) {
    const dates = [];
    let current = new Date(startDate);
    const last = new Date(endDate);

    while (current <= last) {
        dates.push(new Date(current));
        current.setDate(current.getDate() + 1);
    }
    return dates;
}
