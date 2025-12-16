import { motion } from "framer-motion";
import { Trash, Star } from "lucide-react";
import { useProductStore } from "../stores/useProductStore";
import { useState } from "react";

const ProductLists = () => {
    const { products, deleteProduct, toggleFeaturedProduct } = useProductStore();
    const [isOpen, setIsOpen] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState(null);

    // Handlers
    const openDeleteModal = (product) => {
        setSelectedProduct(product);
        setIsOpen(true);
    }

    const closeDeleteModal = ()=>{
        setIsOpen(false);
        setSelectedProduct(null);
    }

    const handleDelete = async() =>{
        if(!selectedProduct) return;
        await deleteProduct(selectedProduct._id);
        closeDeleteModal();
    }

    console.log("product list: ", products);
    return (
        <motion.div className='bg-gray-800 shadow-lg rounded-lg overflow-hidden max-w-4xl mx-auto'
			initial={{ opacity: 0, y: 20 }}
			animate={{ opacity: 1, y: 0 }}
			transition={{ duration: 0.8 }}>
            
            <table className="min-w-full divide-y divide-gray-700">

                {/* Table Header */}
                <thead className="bg-gray-700">
                    <tr>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gary-300 uppercase tracking-wider tracking-wider">
                            Product
                        </th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gary-300 uppercase tracking-wider tracking-wider">
                            Price
                        </th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gary-300 uppercase tracking-wider tracking-wider">
                            Category
                        </th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gary-300 uppercase tracking-wider tracking-wider">
                            Featured
                        </th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gary-300 uppercase tracking-wider tracking-wider">
                            Actions
                        </th>
                    </tr>
                </thead>

                {/* Table Body */}
                <tbody className="bg-gray-700 divide-y divide-gray-700">
                    {
                        products?.map((product) =>(
                            <tr key={product._id} className="hover:bg-gray-700">
                                {/* Image */}
                                <td className="px-6 py-4 whitespace-nowarp">
                                    <div className="flex items-center">
                                        <div className="flex-shrink-0 h-10 w-10">
                                            <img src={product.image} alt={product.name} className="h-10 w-10 rounded-cover object-cover"/>
                                        </div>
                                        <div className="ml-4">{product.name}</div>
                                    </div>
                                </td>

                                {/* Price */}
                                <td className='px-6 py-4 whitespace-nowrap'>
                                    <div className='text-sm text-gray-300'>${product.price.toFixed(2)}</div>
                                </td>

                                {/* Category */}
                                <td className='px-6 py-4 whitespace-nowrap'>
                                    <div className='text-sm text-gray-300'>${product.category}</div>
                                </td>

                                {/* Featured */}
                                <td className='px-6 py-4 whitespace-nowrap'>
                                    <button
                                        onClick={()=> toggleFeaturedProduct(product._id)}
                                        className={`p-1 rounded-full ${
                                            product.isFeatured ? "bg-yellow-400 text-gray-900" : "bg-gray-600 text-gray-900"
                                        } hover:bg-yellow-500 transition-colors duration-200`}
                                    >
                                        <Star className="h-5 w-5" />
                                    </button>
                                </td>

                                {/* Action */}
                                <td className='px-6 py-4 whitespace-nowrap text-sm font-medium'>
                                    <button
                                        onClick={()=>openDeleteModal(product)}
                                        className="text-red-400 hover:text-red-300"
                                    >
                                        <Trash className="h-5 w-5" />
                                    </button>
                                </td>
                            </tr>
                        ))
                    }
                </tbody>
            </table>
            {isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
                    <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className="bg-gray-800 rounded-lg shadow-xl w-full max-w-md p-6"
                    >
                    <h3 className="text-lg font-semibold text-white mb-4">
                        Delete Product
                    </h3>

                    <p className="text-gray-300 mb-6">
                        Are you sure you want to delete{" "}
                        <span className="font-semibold text-white">
                        {selectedProduct?.name}
                        </span>
                        ?  
                        This action cannot be undone.
                    </p>

                    <div className="flex justify-end gap-3">
                        <button
                        onClick={closeDeleteModal}
                        className="px-4 py-2 rounded-md bg-gray-600 hover:bg-gray-500 text-white"
                        >
                        Cancel
                        </button>

                        <button
                        onClick={handleDelete}
                        className="px-4 py-2 rounded-md bg-red-600 hover:bg-red-500 text-white"
                        >
                        Delete
                        </button>
                    </div>
                    </motion.div>
                </div>
            )}

        </motion.div>
    );
}

export default ProductLists;