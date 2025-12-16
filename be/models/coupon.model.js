import mongoose from 'mongoose';

const couponSchema = new mongoose.Schema({
    code: {
        type: String,
        unique: true,
        required: [true, "Please add a code"]
    },
    discountPercentage: {
        type: Number,
        min: 0,
        max: 100,
        required: [true, "Please add a discount"]
    },
    expirationDate: {
        type: Date,
        required: true
    },
    isActive: {
        type: Boolean,
        default: true
    },
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
        unique: true
    }
}, {timestamps: true});

const coupon = mongoose.model("Coupon", couponSchema);

export default coupon;