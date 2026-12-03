import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Heart, Plus } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export default function ProductCard({ product }) {
  const { addToCart, cart } = useStore();
  const [liked, setLiked] = useState(false);
  const [showAdded, setShowAdded] = useState(false);
  const quantityInCart = cart.find((item) => item.id === product.id)?.quantity || 0;

  useEffect(() => {
    if (!showAdded) return undefined;
    const timeout = window.setTimeout(() => setShowAdded(false), 1800);
    return () => window.clearTimeout(timeout);
  }, [showAdded, quantityInCart]);

  const handleAdd = () => {
    addToCart(product);
    setShowAdded(true);
  };

  return (
    <article className="product-card">
      <div className="product-image-wrap">
        <Link to={`/product/${product.id}`}>
          <img src={product.image} alt={product.name} loading="lazy" />
        </Link>
        {product.badge && <span className="product-badge">{product.badge}</span>}
        <button
          className={`wishlist ${liked ? 'liked' : ''}`}
          onClick={() => setLiked((value) => !value)}
          aria-label={liked ? 'Remove from saved products' : 'Save product'}
          aria-pressed={liked}
        >
          <Heart size={17} fill={liked ? 'currentColor' : 'none'} />
        </button>
        <button
          className={`quick-add ${showAdded ? 'quick-add-confirmed' : ''}`}
          onClick={handleAdd}
          aria-label={`Add ${product.name} to bag${quantityInCart ? `, ${quantityInCart} in bag` : ''}`}
        >
          {showAdded ? <Check size={18} /> : <Plus size={18} />}
        </button>
        {showAdded && (
          <div className="product-added-toast" role="status" aria-live="polite">
            Added to bag <span>·</span> {quantityInCart || 1} in bag
          </div>
        )}
      </div>
      <div className="product-info">
        <p className="product-category">{product.category}</p>
        <Link to={`/product/${product.id}`} className="product-name">{product.name}</Link>
        <div className="price-row">
          <b>₹{product.price.toLocaleString('en-IN')}</b>
          {product.compareAtPrice > product.price && <>
            <s>₹{product.compareAtPrice.toLocaleString('en-IN')}</s>
            <span>{Math.round((1 - product.price / product.compareAtPrice) * 100)}% off</span>
          </>}
        </div>
      </div>
    </article>
  );
}
