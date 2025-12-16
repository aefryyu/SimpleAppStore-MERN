import express from 'express';
import { adminRoute, protectRoute } from '../middleware/auth.middleware.js';
import { 
    createProduct, 
    deleteProduct, 
    getAllProducst, 
    getFeaturedProduct, 
    getProductByCategory, 
    getRecomendedProduct, 
    toggleFeturedProduct
} from '../controller/product.controller.js';
import { upload } from '../middleware/upload.middleware.js';

const router = express.Router();

router.get('/', protectRoute, getAllProducst);
router.get('/featured', getFeaturedProduct);
router.get('/category/:category', getProductByCategory);
router.get('/recomendation', getRecomendedProduct);
router.post('/', protectRoute, adminRoute, upload.single('image'),createProduct);
router.patch('/:id', protectRoute, adminRoute, toggleFeturedProduct);
router.delete('/:id', protectRoute, adminRoute, deleteProduct);

export default router;