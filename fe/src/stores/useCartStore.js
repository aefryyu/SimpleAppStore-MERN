import { create } from "zustand";
import axios from "../lib/axios";
import { toast } from "react-hot-toast";

export const useCartStore = create((set, get) => ({
    /* ================= STATE ================= */
    cart: [],
    coupon: null,
    subtotal: 0,
    total: 0,
    isCouponApplied: false,

    /* ================= GET CART ================= */
    getCartItems: async () => {
        try {
            const response = await axios.get("/cart");
            set({ cart: response.data });
            get().calculateTotals();
        } catch (error) {
            console.error(error);
            set({ cart: [] });
        }
    },

    /* ================= ADD TO CART ================= */
    addToCart: async (productId) => {
        try {
            const response = await axios.post("/cart", { productId });
            set({ cart: response.data });
            get().calculateTotals();
            toast.success("Product added to cart");
        } catch (error) {
            console.error(error);
            toast.error("Failed to add product");
        }
    },

    /* ================= REMOVE FROM CART ================= */
    removeFromCart: async (productId) => {
        try {
            const response = await axios.delete("/cart", {
                data: { productId },
            });
            set({ cart: response.data });
            get().calculateTotals();
            toast.success("Product removed");
        } catch (error) {
            console.error(error);
            toast.error("Failed to remove product");
        }
    },

    /* ================= CLEAR CART ================= */
    clearCart: async () => {
        try {
            const response = await axios.delete("/cart");
            set({
                cart: response.data,
                coupon: null,
                isCouponApplied: false,
            });
            get().calculateTotals();
        } catch (error) {
            console.error(error);
        }
    },

    /* ================= UPDATE QUANTITY ================= */
    updateQuantity: async (productId, quantity) => {
        try {
            const response = await axios.put(`/cart/${productId}`, {
                quantity,
            });
            set({ cart: response.data });
            get().calculateTotals();
        } catch (error) {
            console.error(error);
            toast.error("Failed to update quantity");
        }
    },

    /* ================= GET COUPON ================= */
    getMyCoupon: async () => {
        try {
            const response = await axios.get("/coupon");
            set({ coupon: response.data });
            get().calculateTotals();
        } catch (error) {
            console.error(error);
        }
    },

    /* ================= APPLY COUPON ================= */
    applyCoupon: async (code) => {
        try {
            const response = await axios.post("/coupon/validate", { code });
            set({
                coupon: response.data,
                isCouponApplied: true,
            });
            get().calculateTotals();
            toast.success("Coupon applied");
        } catch (error) {
            console.error(error);
            toast.error("Invalid coupon");
        }
    },

    /* ================= REMOVE COUPON ================= */
    removeCoupon: () => {
        set({
            coupon: null,
            isCouponApplied: false,
        });
        get().calculateTotals();
        toast.success("Coupon removed");
    },

    /* ================= CALCULATE TOTALS ================= */
    calculateTotals: () => {
        const { cart, coupon } = get();

        const subtotal = cart.reduce(
            (sum, item) => sum + item.price * item.quantity,
            0
        );

        let total = subtotal;

        if (coupon) {
            const discount = subtotal * (coupon.discount / 100);
            total -= discount;
        }

        set({ subtotal, total });
    },
}));
