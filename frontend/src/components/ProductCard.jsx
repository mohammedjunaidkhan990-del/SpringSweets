import { motion } from 'framer-motion';
import { ShoppingCart, ImageOff } from 'lucide-react';

export default function ProductCard({ product, onAddToCart, isAdmin = false, onEdit, onDelete }) {
  const { productName, productDescription, productPrice, productCategory, productImageUrl, productAvailable } = product;

  return (
    <motion.div
      whileHover={{ y: -4, boxShadow: '0 20px 40px rgba(11,19,43,0.12)' }}
      transition={{ duration: 0.2 }}
      className="bg-white rounded-2xl overflow-hidden flex flex-col"
      style={{ boxShadow: '0 4px 16px rgba(11,19,43,0.07)', border: '1px solid #EAE2D6' }}>

      {/* Image */}
      <div className="relative h-44 overflow-hidden" style={{ background: '#F8F5F0' }}>
        {productImageUrl ? (
          <img src={productImageUrl} alt={productName}
            className="w-full h-full object-cover transition-transform duration-300 hover:scale-105" />
        ) : (
          <div className="w-full h-full flex items-center justify-center" style={{ color: '#EAE2D6' }}>
            <ImageOff size={40} />
          </div>
        )}
        {productCategory && (
          <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg text-xs font-semibold text-white"
            style={{ background: 'rgba(11,19,43,0.75)', backdropFilter: 'blur(4px)' }}>
            {productCategory}
          </span>
        )}
        {!productAvailable && (
          <div className="absolute inset-0 flex items-center justify-center"
            style={{ background: 'rgba(0,0,0,0.45)' }}>
            <span className="text-white font-semibold text-sm px-3 py-1 rounded-lg bg-red-500/80">Out of Stock</span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4 flex flex-col flex-1">
        <h3 className="font-semibold text-sm mb-1 line-clamp-1" style={{ color: '#111827' }}>{productName}</h3>
        <p className="text-xs mb-3 line-clamp-2 flex-1" style={{ color: '#6B7280' }}>{productDescription}</p>

        <div className="flex items-center justify-between mt-auto">
          <span className="font-bold text-base" style={{ color: '#D4A373' }}>₹{productPrice}</span>

          {isAdmin ? (
            <div className="flex gap-2">
              <button onClick={() => onEdit(product)}
                className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all hover:opacity-80"
                style={{ background: '#F8F5F0', color: '#0B132B', border: '1px solid #EAE2D6' }}>
                Edit
              </button>
              <button onClick={() => onDelete(product.productId)}
                className="px-3 py-1.5 rounded-lg text-xs font-medium text-white transition-all hover:opacity-80"
                style={{ background: '#ef4444' }}>
                Delete
              </button>
            </div>
          ) : (
            <motion.button
              whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
              onClick={() => onAddToCart(product)}
              disabled={!productAvailable}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-white transition-all disabled:opacity-50"
              style={{ background: 'linear-gradient(135deg, #0B132B, #1C2541)' }}>
              <ShoppingCart size={14} />
              Add to Cart
            </motion.button>
          )}
        </div>
      </div>
    </motion.div>
  );
}
