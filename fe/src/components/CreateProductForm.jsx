
import { motion } from 'framer-motion';
import { useState } from 'react';
import { useProductStore } from '../stores/useProductStore';
import { PlusCircle, Upload, Loader } from "lucide-react";

const categories = ["jeans", "t-shirts", "shoes", "glasses", "jackets", "suits", "bags", "whores", "books"];
const CreateProductForm = () => {
    const [newProduct, setNewProduct] = useState({
        name: '',
        description: '',
        price: "",
        category: '',
        image: null,
    });

    const {createProduct, loading} = useProductStore();
    
    const handleSubmit = async (e) => {
        e.preventDefault();

        const formData = new FormData();
        formData.append("name", newProduct.name);
        formData.append("description", newProduct.description);
        formData.append("price", newProduct.price);
        formData.append("category", newProduct.category);
        formData.append("image", newProduct.image);

        await createProduct(formData);

        setNewProduct({
            name: '',
            description: '',
            price: '',
            category: '',
            image: null,
        });
    };


    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setNewProduct({ ...newProduct, image: file });
        }
    };


    return (
        <motion.div
            className='bg-gray-800 shadow-lg rounded-lg p-8 mb-8 max-w-xl mx-auto'
			initial={{ opacity: 0, y: 20 }}
			animate={{ opacity: 1, y: 0 }}
			transition={{ duration: 0.8 }}
        >
            
            <h2 className="text-2xl font-semibold mb-6 text-emerald-300">Create a New Product</h2>
            {/* <img src="/lala.jpg" alt="" /> */}

            <form onSubmit={handleSubmit} className="space-y-4">

                {/* Product Name */}
                <div className="">
                    <label htmlFor="name" className="block text-sm font-medium text-gray-300">
                        Product Name
                    </label>
                    <input 
                        id='name'
                        type="text"
                        name="name"
                        value={newProduct.name}
                        onChange={(e)=> setNewProduct({...newProduct, name:e.target.value})}
                        className='mt-1 block w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2
						 px-3 text-white focus:outline-none focus:ring-2
						focus:ring-emerald-500 focus:border-emerald-500'
						required
                    />
                </div>

                {/* Description */}
                <div className="">
                    <label htmlFor="description" className="block text-sm font-medium text-gray-300">
                        Product Description
                    </label>
                    <input 
                        id='description'
                        type="text"
                        name="description"
                        value={newProduct.description}
                        onChange={(e)=> setNewProduct({...newProduct, description:e.target.value})}
                        className='mt-1 block w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2
						 px-3 text-white focus:outline-none focus:ring-2
						focus:ring-emerald-500 focus:border-emerald-500'
						required
                    />
                </div>

                {/* Price */}
                <div className="">
                    <label htmlFor="price" className="block text-sm font-medium text-gray-300">
                        Product Price
                    </label>
                    <input 
                        id='price'
                        type="number"
                        name="price"
                        value={newProduct.price}
                        onChange={(e)=> setNewProduct({...newProduct, price:e.target.value})}
                        className='mt-1 block w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2
						 px-3 text-white focus:outline-none focus:ring-2
						focus:ring-emerald-500 focus:border-emerald-500'
						required
                    />
                </div>

                {/* Category */}
                <div className="">
                    <label htmlFor="category" className="block text-sm font-medium text-gray-300">
                        Product Category
                    </label>
                    <select 
                        id='category'
                        type="text"
                        name='category'
                        value={newProduct.category}
                        onChange={(e)=> setNewProduct({...newProduct, category:e.target.value})}
                        className='mt-1 block w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2
						 px-3 text-white focus:outline-none focus:ring-2
						focus:ring-emerald-500 focus:border-emerald-500'
						required
                    >
                        <option value=''>Select a category</option>
						{categories.map((category) => (
							<option key={category} value={category}>
								{category}
							</option>
						))}
                    </select>
                </div>

                {/* Image */}
                <div className="mt-1 flex items-center">
                    <input type="file" id="image" onChange={handleImageChange} accept="image/*" className="sr-only" />
                    <label
						htmlFor='image'
						className='cursor-pointer bg-gray-700 py-2 px-3 border border-gray-600 rounded-md shadow-sm text-sm leading-4 font-medium text-gray-300 hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500'
					>
						<Upload className='h-5 w-5 inline-block mr-2' />
						Upload Image
					</label>
                    {/* IMAGE PREVIEW */}
                    {newProduct.image && (
                        <div className="mt-4 ml-6 relative w-full h-48 rounded-lg overflow-hidden border border-gray-600">
                            <img
                            src={URL.createObjectURL(newProduct.image)}
                            alt="Preview"
                            className="w-full h-full object-cover"
                            />

                            <button
                            type="button"
                            onClick={() => setNewProduct({ ...newProduct, image: null })}
                            className="absolute top-2 right-2 bg-black/60 text-white
                            rounded-full px-2 py-1 text-xs hover:bg-black">
                                ✕
                            </button>
                        </div>
                    )}
                </div>

                <button
					type='submit'
					className='w-full flex justify-center py-2 px-4 border border-transparent rounded-md 
					shadow-sm text-sm font-medium text-white bg-emerald-600 hover:bg-emerald-700 
					focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500 disabled:opacity-50'
					disabled={loading}
				>
					{loading ? (
						<>
							<Loader className='mr-2 h-5 w-5 animate-spin' aria-hidden='true' />
							Loading...
						</>
					) : (
						<>
							<PlusCircle className='mr-2 h-5 w-5' />
							Create Product
						</>
					)}
				</button>
            </form>
        </motion.div>
    );
}

export default CreateProductForm;
