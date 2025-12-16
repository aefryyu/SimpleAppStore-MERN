import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema({
    name:{
        type: String,
        required: [true, "Please add a name"],
    },
    email:{
        type: String,
        required: [true, "Please add an email"],
        unique: true,
        lowercase: true,
        trim: true
    },
    password: {
        type: String,
        required: [true, "Please add a password"],
        minLength: [6, "Password must be up to 6 characters"],
    },
    cartItems:[{
        quantity:{
            type: Number,
            default:1
        },
        product:{
            type: mongoose.Schema.Types.ObjectId,
            ref: "Product"
        }
    }],
    role:{
        type: String,
        enum:["customer", "admin"],
        default: "customer"
    }
}, {
    timestamps: true
});

//Pre-save hook to hash password before saving to database
userSchema.pre("save", async function () {
    if(!this.isModified("password")) return;

    try{
        const salt = await bcrypt.genSalt(10);
        const hash = await bcrypt.hash(this.password, salt);
        this.password = hash;
        
    }catch(error){
        console.log(error);
    }
});

userSchema.methods.comparePassword = async function (password) {
    return await bcrypt.compare(password, this.password);
}

const User = mongoose.model("User", userSchema);

export default User;