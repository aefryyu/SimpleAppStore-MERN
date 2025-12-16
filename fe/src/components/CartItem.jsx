import { Minus, Plus, Trash } from "lucide-react";
import { useCartStore } from "../stores/useCartStore";
import { useState } from "react";
import { X } from "lucide-react";

const CartItem = ({ item }) => {
	const { removeFromCart, updateQuantity } = useCartStore();
    const [isOpen, setIsOpen] = useState(false);
	const [zoom, setZoom] = useState(1);

	const toggleZoom = () => {
		setZoom((z) => (z === 1 ? 2 : 1));
	};

	return (
		<div className='rounded-lg border p-4 shadow-sm border-gray-700 bg-gray-800 md:p-6'>
			<div className='space-y-4 md:flex md:items-center md:justify-between md:gap-6 md:space-y-0'>
                {/* IMAGE */}
				<div className='shrink-0 md:order-1'>
					<img
							className='h-20 md:h-32 rounded object-cover cursor-zoom-in'
							src={item.image}
							onClick={() => {
								setIsOpen(true);
								setZoom(1);
							}}
							alt={item.name}
						/>
				</div>
                {/* MODAL IMAGE */}
                {isOpen && (
                    <div
                        className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center"
                        onClick={() => setIsOpen(false)}
                    >
                        <button
                            className="absolute top-5 right-5 text-white"
                            onClick={() => setIsOpen(false)}
                        >
                            <X size={28} />
                        </button>

                        <img
                            src={item.image}
                            alt={item.name}
                            onClick={(e) => {
                                e.stopPropagation();
                                toggleZoom();
                            }}
                            onWheel={(e) => {
                                e.preventDefault();
                                setZoom((z) =>
                                    e.deltaY < 0 ? Math.min(z + 0.2, 3) : Math.max(z - 0.2, 1)
                                );
                            }}
                            style={{
                                transform: `scale(${zoom})`,
                                transition: "transform 0.3s ease",
                            }}
                            className="max-h-[90vh] max-w-[90vw] cursor-zoom-in select-none"
                        />
                    </div>
                )}

				<label className='sr-only'>Choose quantity:</label>

				<div className='flex items-center justify-between md:order-3 md:justify-end'>
					<div className='flex items-center gap-2'>
						<button
							className='inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md border
							 border-gray-600 bg-gray-700 hover:bg-gray-600 focus:outline-none focus:ring-2
							  focus:ring-emerald-500'
							onClick={() => updateQuantity(item._id, item.quantity - 1)}
						>
							<Minus className='text-gray-300' />
						</button>
						<p>{item.quantity}</p>
						<button
							className='inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md border
							 border-gray-600 bg-gray-700 hover:bg-gray-600 focus:outline-none 
						focus:ring-2 focus:ring-emerald-500'
							onClick={() => updateQuantity(item._id, item.quantity + 1)}
						>
							<Plus className='text-gray-300' />
						</button>
					</div>

					<div className='text-end md:order-4 md:w-32'>
						<p className='text-base font-bold text-emerald-400'>${(item.price * item.quantity).toFixed(2)}</p>
					</div>
				</div>

				<div className='w-full min-w-0 flex-1 space-y-4 md:order-2 md:max-w-md'>
					<p className='text-base font-medium text-white hover:text-emerald-400 hover:underline'>
						{item.name}
					</p>
					<p className='text-sm text-gray-400'>{item.description}</p>

					<div className='flex items-center gap-4'>
						<button
							className='inline-flex items-center text-sm font-medium text-red-400
							 hover:text-red-300 hover:underline'
							onClick={() => removeFromCart(item._id)}
						>
							<Trash />
						</button>
					</div>
				</div>
			</div>
		</div>
	);
};
export default CartItem;