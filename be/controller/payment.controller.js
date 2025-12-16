import Coupon from "../models/coupon.model.js";
import Order from "../models/order.model.js";
import logger from "../lib/logger.js";
import { stripe } from "../lib/stripe.js";

export const createCheckoutSession = async (req, res) => {
  try {
    const { products, couponCode } = req.body;

    if (!Array.isArray(products) || products.length === 0) {
      return res.status(400).json({ message: "Invalid products" });
    }

    let stripeDiscount = [];

    let coupon = null;
    if (couponCode) {
      coupon = await Coupon.findOne({
        code: couponCode,
        userId: req.user._id,
        isActive: true,
      });

      if (coupon) {
        const stripeCouponId = await createStripeCoupon(coupon.discountPercentage);
        stripeDiscount = [{ coupon: stripeCouponId }];
      }
    }

    // Stripe line items
    const lineItems = products.map((p) => ({
      price_data: {
        currency: "usd",
        product_data: {
          name: p.name,
          images: [p.image],
        },
        unit_amount: Math.round(p.price * 100),
      },
      quantity: p.quantity ?? 1,
    }));

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      payment_method_types: ["card"],
      line_items: lineItems,
      discounts: stripeDiscount,
      success_url: `${process.env.CLIENT_URL}/purchase-success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.CLIENT_URL}/purchase-cancel`,
      metadata: {
        userId: req.user._id.toString(),
        couponCode: couponCode || "",
        products: JSON.stringify(
          products.map((p) => ({
            id: p._id,
            quantity: p.quantity,
            price: p.price,
          }))
        ),
      },
    });

    // Rewards: Create new coupon only if user spent >= 200 USD
    const totalSpent = products.reduce(
      (sum, p) => sum + p.price * p.quantity,
      0
    );

    if (totalSpent >= 200) {
      await createNewCoupon(req.user._id);
    }

    return res.status(200).json({
      id: session.id,
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Server error" });
  }
};


export const checkoutSuccess = async (req, res) => {
  try {
    const { sessionId } = req.body;

    const exist = await Order.findOne({ stripeSessionId: sessionId });
    if (exist) {
      return res.status(200).json({ message: "Order already processed" });
    }

    const session = await stripe.checkout.sessions.retrieve(sessionId);

    if (session.payment_status !== "paid") {
      return res.status(400).json({ message: "Payment not completed" });
    }

    // deactivate coupon if used
    if (session.metadata.couponCode) {
      await Coupon.findOneAndUpdate(
        {
          code: session.metadata.couponCode,
          userId: session.metadata.userId,
        },
        { isActive: false }
      );
    }

    const products = JSON.parse(session.metadata.products);

    const order = await Order.create({
      user: session.metadata.userId,
      products: products.map((p) => ({
        product: p.id,
        quantity: p.quantity,
        price: p.price,
      })),
      totalAmount: session.amount_total / 100,
      stripeSessionId: sessionId,
    });

    return res.status(200).json({
      success: true,
      orderId: order._id,
    });
  } catch (err) {
    console.log(err);
    return res.status(500).json({
      message: "Checkout error",
      error: err.message,
    });
  }
};


async function createStripeCoupon(discountPercentage) {
    const coupon = await stripe.coupons.create({
        percent_off: discountPercentage,
        duration: "once"
    });

    return coupon.id;
}

async function createNewCoupon(userId){
    await Coupon.findOneAndDelete({userId});

    const newCoupon = new Coupon({
        code: "GIFT" + Math.random().toString(36).substring(2, 9).toUpperCase(),
        discountPercentage: 10,
        expirationDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
        userId: userId
    });
    
    await newCoupon.save();
    return newCoupon;
}