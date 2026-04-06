import { FC } from "react";
import { useParams, useNavigate } from "react-router-dom";
import useStore from "../hooks/useStore";
import { useGetDB } from "../hooks/useGetDB";

interface Product {
  id: string;
  img: string;
  title: string;
  description: string;
  price: number;
  category?: string;
  type?: string;
  material?: string;
  dimensions?: string;
  weight?: string;
  color?: string;
  quantity?: number;
}

const PrdDetailsMain: FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const { data: products } = useGetDB<Product>("products");

  const {
    favorites,
    toggleFavorite,
    cart,
    addToCart,
    updateQuantity,
    removeFromCart,
  } = useStore();

  const product = products?.find((item) => item.id === id);

  if (!products) {
    return (
      <div className="p-20 text-center text-xl font-medium text-gray-400">
        Loading...
      </div>
    );
  }

  if (!product) {
    return (
      <div className="p-20 text-center text-xl font-medium text-gray-400">
        Product not found
      </div>
    );
  }

  const isLiked = favorites?.some((fav) => fav.id === product.id);
  const cartItem = cart?.find((c) => c.id === product.id);

  const handleDecrement = () => {
    if (cartItem && cartItem.quantity! > 1) {
      updateQuantity(product.id, "decrement");
    } else {
      removeFromCart(product.id);
    }
  };

  return (
    <main className="bg-[#f5f5f5]">
      <section className="container mx-auto px-4 py-10 min-h-[70vh]">
        <div className="flex flex-col md:flex-row gap-12">
          <div className="w-full md:w-1/2 relative">
            <img
              src={`/${product.img}`}
              alt={product.title}
              className="w-full rounded-[32px] shadow-sm object-cover object-center aspect-[4/3]"
            />
            <button
              onClick={() => toggleFavorite(product)}
              className="absolute top-6 right-6 w-12 h-12 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-md z-10 transition-transform active:scale-90"
            >
              <i
                className={
                  isLiked
                    ? "fa-solid fa-heart text-red-500 text-xl"
                    : "fa-regular fa-heart text-gray-600 text-xl"
                }
              ></i>
            </button>
          </div>

          <div className="w-full md:w-1/2 flex flex-col justify-center">
            <h1 className="text-4xl font-bold text-slate-800 uppercase italic mb-4">
              {product.title}
            </h1>
            <p className="text-gray-600 leading-relaxed text-lg mb-4">
              {product.description}
            </p>

            <div className="flex flex-col gap-2 mb-6 text-gray-500 text-sm">
              {product.category && (
                <span>
                  <span className="font-semibold text-gray-700">Category:</span> {product.category}
                </span>
              )}
              {product.type && (
                <span>
                  <span className="font-semibold text-gray-700">Type:</span> {product.type}
                </span>
              )}
              {product.material && (
                <span>
                  <span className="font-semibold text-gray-700">Material:</span> {product.material}
                </span>
              )}
              {product.dimensions && (
                <span>
                  <span className="font-semibold text-gray-700">Dimensions:</span> {product.dimensions}
                </span>
              )}
              {product.weight && (
                <span>
                  <span className="font-semibold text-gray-700">Weight:</span> {product.weight}
                </span>
              )}
              {product.color && (
                <span>
                  <span className="font-semibold text-gray-700">Color:</span> {product.color}
                </span>
              )}
            </div>

            <div className="mb-8">
              <span className="text-4xl font-black text-slate-900">
                {product.price?.toLocaleString()} AMD
              </span>
            </div>

            <div className="max-w-md">
              {cartItem ? (
                <div className="flex items-center justify-between border-2 border-[#00c389] rounded-2xl p-2">
                  <button
                    onClick={handleDecrement}
                    className="w-12 h-12 flex items-center justify-center text-gray-500 hover:bg-gray-50 rounded-xl"
                  >
                    <i className="fa-solid fa-minus"></i>
                  </button>
                  <span className="font-bold text-xl">
                    {cartItem.quantity}
                  </span>
                  <button
                    onClick={() => updateQuantity(product.id, "increment")}
                    className="w-12 h-12 flex items-center justify-center text-gray-500 hover:bg-gray-50 rounded-xl"
                  >
                    <i className="fa-solid fa-plus"></i>
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => addToCart(product)}
                  className="w-full bg-[#00c5a1] text-white py-5 rounded-2xl font-bold text-lg hover:bg-[#00b392] transition-all transform active:scale-95 shadow-lg shadow-green-100"
                >
                  ADD TO CART
                </button>
              )}
            </div>

            <button
              onClick={() => navigate(-1)}
              className="mt-6 text-left text-gray-400 hover:text-gray-600 text-sm font-medium transition-colors"
            >
              ← Back
            </button>
          </div>
        </div>
      </section>
    </main>
  );
};

export default PrdDetailsMain;