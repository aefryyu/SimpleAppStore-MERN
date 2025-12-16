import Product from "../models/product.model.js";
import logger from "../lib/logger.js";

// =======================================================
// GET CART
// =======================================================
export const getCartProduct = async (req, res) => {
    try {
        const cart = await buildCartResponse(req.user.cartItems);
        logger.info("Get cart user: " + req.user._id);
        return res.json(cart);
    } catch (err) {
        logger.error(err);
        return res.status(500).json({ message: "Internal error" });
    }
};

// =======================================================
// ADD TO CART
// =======================================================
export const addToCart = async (req, res) => {
    try {
        const { productId } = req.body;
        const user = req.user;

        const existingItem = user.cartItems.find(
            item => item.product?.toString() === productId
        );

        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            user.cartItems.push({
                product: productId,
                quantity: 1
            });
        }

        await user.save();

        const cart = await buildCartResponse(user.cartItems);
        logger.info("Add to cart user: " + user._id);
        return res.json(cart);

    } catch (err) {
        logger.error(err);
        return res.status(500).json({ message: "Internal error" });
    }
};

// =======================================================
// REMOVE FROM CART
// =======================================================
export const removeAllFromCart = async (req, res) => {
    try {
        const { productId } = req.body;
        const user = req.user;

        if (!productId) {
            user.cartItems = [];
        } else {
            user.cartItems = user.cartItems.filter(
                item => item.product.toString() !== productId
            );
        }

        await user.save();

        const cart = await buildCartResponse(user.cartItems);
        logger.warn("Remove from cart user: " + user._id);
        return res.json(cart);

    } catch (err) {
        logger.error("failed to remove cart", err);
        return res.status(500).json({ message: "Internal error" });
    }
};

// =======================================================
// UPDATE QUANTITY
// =======================================================
export const updateQuantity = async (req, res) => {
    try {
        const { id: productId } = req.params;
        const { quantity } = req.body;
        const user = req.user;

        const item = user.cartItems.find(
            ci => ci.product.toString() === productId
        );

        if (!item) {
            return res.status(404).json({ message: "Item not found" });
        }

        if (quantity <= 0) {
            user.cartItems = user.cartItems.filter(
                ci => ci.product.toString() !== productId
            );
        } else {
            item.quantity = quantity;
        }

        await user.save();

        const cart = await buildCartResponse(user.cartItems);
        return res.json(cart);

    } catch (err) {
        logger.error("failed to update quantity", err);
        return res.status(500).json({ message: "Internal error" });
    }
};

// =======================================================
// HELPER
// =======================================================
const buildCartResponse = async (cartItems) => {
    const productIds = cartItems
        .filter(item => item.product)
        .map(item => item.product.toString());

    const products = await Product.find({
        _id: { $in: productIds }
    }).lean();

    return products.map(product => {
        const item = cartItems.find(
            ci => ci.product.toString() === product._id.toString()
        );

        return {
            ...product,
            quantity: item.quantity
        };
    });
};
