import cloudinary from "../lib/cloudinary.js";
import {redis} from '../lib/redis.js';
import logger from "../lib/logger.js";
import Product from "../models/product.model.js";


// =======================================================
// GET PRODUCT
// =======================================================
export const getAllProducst = async (req, res, next) => {
    try{

        const product = await Product.find({}).sort({createdAt: -1});
        res.json({products: product});
    }catch(err){
        logger.error("Get all products error: ", err);
        res.staus(500).json({message: "Server error"});
    }
}

// =======================================================
// GET FEATURED PRODUCT
// =======================================================
export const getFeaturedProduct = async (req, res, next) => {
    try{
        let featuredProducts = await redis.get("featured_products");
        if(featuredProducts){
            logger.info("Featured product cache found: ", featuredProducts);
            return res.json(JSON.parse(featuredProducts));
        }

        //if not in redis fetch in mongo database
        featuredProducts = await Product.find({isFeatured: true}).lean();

        if(!featuredProducts){
            logger.warn("No featured products found");
            return res.status(404).json({message: "No featured products found"});
        }

        //setfeatured products to redis cache
        await redis.set(
            "featured_products",
            JSON.stringify(featuredProducts),
            "EX",
            60 * 5 
        );

        logger.info(`Featured product cache updated: ${featuredProducts}`);
        res.json({products: featuredProducts});
    }catch(err){
        logger.error("Get featured products error: ", err);
        res.staus(500).json({message: "Server error"});
    }   
}

// =======================================================
// CREATE PRODUCT
// =======================================================
export const createProduct = async (req, res, next) => {
    try{
        const {name, description, price, category} = req.body;

        if(!name || !description || !price || !category){
            logger.warn("Please add all fields");
            return res.status(400).json({message: "Please add all fields"});
        }

        //check if image is uploaded
        if (!req.file) {
            logger.warn("Image file is required");
            return res.status(400).json({ message: "Image is required" });
        }

        //upload to cloudinary
        const base64Image = `data:${req.file.mimetype};base64,${req.file.buffer.toString("base64")}`;

        const cloudinaryResponse = await cloudinary.uploader.upload(base64Image, {
            folder: "products"
        });

        const imageUrl = cloudinaryResponse.secure_url;

        logger.info(`Product image uploaded with public id: ${cloudinaryResponse.public_id}`);

        const product = await Product.create({
            name, 
            description, 
            price, 
            image: imageUrl, 
            category
        });

        logger.info(`Product created with id: ${product._id} and name: ${product.name}`);
        res.json(product);
    }catch(err){
        logger.error("Create product error: ", err);
        res.status(500).json({message: "Server error"});
    }
}

// =======================================================
// DELETE PRODUCT
// =======================================================
export const deleteProduct = async (req, res, next) => {
    try{
        const {id} = req.params;
        const product = await Product.findByIdAndDelete(id);

        //check if product exist
        if(!product){
            logger.warn(`Product with id: ${id} not found`);
            return res.status(404).json({message: "Product not found"});
        }

        if(product.image){
            const publicId = product.image.split("/").pop().split(".")[0];
            try{
                await cloudinary.uploader.destroy(`products/${publicId}`);
                logger.warn(`Product image deleted with public id: ${publicId}`);
                console.log(`Product image deleted with public id: ${publicId}`);
            }catch(err){
                logger.error("Delete product error: ", err);
                res.staus(500).json({message: "Server error"});
            }
        }

        logger.warn(`Product deleted with id : ${product._id} and name: ${product.name}`);
        await product.deleteOne();
        res.json({
            message: "Product deleted"
        });
    }catch(err){
        logger.error("Delete product error: ", err);
        res.staus(500).json({message: "Server error"});
    }
}

// =======================================================
// GET RECOMENDED PRODUCT
// =======================================================
export const getRecomendedProduct = async (req, res, next) => {
    try{
        const products = await Product.aggregate([
            {
                $sample : {size: 4} 
            },
            {
				$project: {
					_id: 1,
					name: 1,
					description: 1,
					image: 1,
					price: 1,
				},
			}
        ]);

        logger.info("get recomended product work");
        res.json(products);
    }catch(err){
        logger.error("get recomended product error: ", err);
        res.staus(500).json({message: "Server error"});
    }
}

// =======================================================
// GET PRODUCT BY CATEGORY
// =======================================================
export const getProductByCategory = async (req, res, next) => {
    const {category} = req.params;
    try{
        const product = await Product.find({category});
        logger.info(`Product found with category: ${category}`);
        res.json({products: product});
    }catch(err){
        logger.error("Get product by category error: ", err);
        res.staus(500).json({message: "Server error"});
    }   
}

// =======================================================
// UPDATE TOGGLE FEATURED PRODUCT
// =======================================================
export const toggleFeturedProduct = async (req, res, next) => {
    try{
        const product = await Product.findById(req.params.id);
        if(product){
            product.isFeatured = !product.isFeatured;
            logger.info(`Product featured toggle with id: ${product._id}`);
            const updateProduct = await product.save();
            await updateFeatureProductCache();
            res.json(updateProduct);
        }else{
            res.status(404).json({message: "Product not found"});
        }
    }catch(err){
        logger.error("Toggle featured product error: ", err);
        res.staus(500).json({message: "Server error"});
    }
}

async function updateFeatureProductCache(){
    try{
        const featuredProducts = await Product.find({ isFeatured: true }).lean();
        await redis.set("featured_products", JSON.stringify(featuredProducts));
        logger.info("Featured product cache updated");
    }catch(err){
        logger.error("error in update cacahe function")
        console.log(err);
    }
}