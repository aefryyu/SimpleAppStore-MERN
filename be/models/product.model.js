import mongoose from 'mongoose';

const productSchema = new mongoose.Schema({
    name:{
        type: String,
        required: [true, "Please add a name"]
    },
    description:{
        type: String,
        required: [true, "Please add a description" ]
    },
    price:{
        type: Number,
        required: [true, "Please add a price"]
    },
    image:{
        type: String,
        requird: [true, "Please add an image"]
    },
    category:{
        type: String,
        required: [true, "Please add a category"]
    },
    isFeatured:{
        type: Boolean,
        default: false
    }
}, {timestamps: true});

const product = mongoose.model("Product", productSchema);
export default product;