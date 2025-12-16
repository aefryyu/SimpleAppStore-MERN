import mongoose from 'mongoose';

const orderSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    products:{
        type: [
            {
                product: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: "Product",
                    min: 1,
                    required: true
                },
                quantity: {
                    type: Number,
                    min: 1,
                    required: true
                },
                price: {
                    type: Number,
                    min: 1,
                    required: true
                }
            }
        ],
        required: true
    },
    totalAmount: {
        type: Number,
        min: 0,
        required: true
    },
    stripeSessionId:{
        type: String,
        unique: true
    }
},{timestamps: true});

const order = mongoose.model("Order", orderSchema);
export default order