import React, { FC, useState, useEffect } from "react";
import { useGetDB } from "../hooks/useGetDB";
import useStore from "../hooks/useStore";
import { useNavigate } from "react-router-dom";

interface Category {
  id: string;
  text: string;
}

interface Product {
  id: string;
  img: string;
  title: string;
  description: string;
  price: number;
}

interface CartItem extends Product {
  quantity: number;
}

const ShopMain: FC = () => {
  const { data: categories } = useGetDB<Category>("categories");
  const { data: products } = useGetDB<Product>("products");

  const {
    favorites,
    toggleFavorite,
    cart,
    addToCart,
    updateQuantity,
    removeFromCart,
  } = useStore();

  const [notification, setNotification] = useState<string>("");
  const navigate = useNavigate();

  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => setNotification(""), 3000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  const handleAddToCart = (item: Product) => {
    addToCart(item);
    setNotification("The product was added to the cart");
  };

  const handleDecrement = (productId: string, currentQuantity: number) => {
    if (currentQuantity <= 1) {
      removeFromCart(productId);
    } else {
      updateQuantity(productId, "decrement");
    }
  };

  return (
    <main className="bg-[#f5f5f5] w-full min-h-screen relative pb-20">
      <div className="flex flex-wrap gap-4 p-6 justify-center">
        <h1 className="text-l font-semibold mt-[10px]">Category:</h1>
        {categories?.map((category: Category, index: number) => (
          <div
            key={category.id || index}
            className="bg-white rounded-lg shadow-md p-2 px-4 cursor-pointer hover:shadow-lg transition-shadow"
          >
            <h2 className="text-l font-semibold">{category.text}</h2>
          </div>
        ))}
      </div>

      <div className="bg-white py-10 px-6">
        <div className="max-w-[1400px] mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {products?.map((item: Product) => {
            const isLiked = (favorites || []).some((fav) => fav.id === item.id);
            const cartItem = (cart as CartItem[] || []).find((c) => c.id === item.id);

            return (
              <div
                key={item.id}
                className="bg-white rounded-[20px] shadow-sm border border-gray-100 overflow-hidden flex flex-col group hover:shadow-md transition-shadow cursor-pointer"
              >
                <div 
                  className="relative aspect-[4/3]"
                  onClick={() => navigate(`/product/${item.id}`)}
                >
                  <img
                    src={item.img}
                    alt={item.title}
                    className="w-full h-full object-cover"
                  />
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleFavorite(item);
                    }}
                    className="absolute top-4 right-4 w-10 h-10 bg-white/80 backdrop-blur-sm rounded-full flex items-center justify-center shadow-sm z-10 transition-transform active:scale-90"
                  >
                    <i
                      className={
                        isLiked
                          ? "fa-solid fa-heart text-red-500"
                          : "fa-regular fa-heart text-gray-600"
                      }
                    ></i>
                  </button>
                </div>

                <div 
                  className="p-5 flex flex-col flex-grow"
                  onClick={() => navigate(`/product/${item.id}`)}
                >
                  <h3 className="font-bold text-[16px] text-[#1a1a1a] mb-2">
                    {item.title}
                  </h3>
                  <p className="text-gray-500 text-[13px] leading-snug mb-4 line-clamp-2">
                    {item.description}
                  </p>
                  <div className="mt-auto flex justify-between items-center">
                    <span className="font-bold text-[18px] text-[#1a1a1a]">
                      {item.price?.toLocaleString()} AMD
                    </span>

                    {cartItem ? (
                      <div
                        className="flex items-center gap-2 border border-[#00c389] rounded-xl p-1"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDecrement(item.id, cartItem.quantity);
                          }}
                          className="w-8 h-8 flex items-center justify-center text-gray-500 hover:bg-gray-100 rounded-lg"
                        >
                          <i className="fa-solid fa-minus text-xs"></i>
                        </button>
                        <span className="font-bold text-sm w-4 text-center">
                          {cartItem.quantity}
                        </span>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            updateQuantity(item.id, "increment");
                          }}
                          className="w-8 h-8 flex items-center justify-center text-gray-500 hover:bg-gray-50 rounded-lg"
                        >
                          <i className="fa-solid fa-plus text-xs"></i>
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleAddToCart(item);
                        }}
                        className="w-10 h-10 border border-[#00c389] rounded-[12px] flex items-center justify-center text-[#00c389] hover:bg-[#00c389] hover:text-white transition-all transform active:scale-95"
                      >
                        <i className="fa-solid fa-cart-shopping"></i>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {notification && (
        <div className="fixed bottom-10 left-10 bg-white p-4 rounded-lg shadow-xl border border-gray-100 z-50">
          <p className="text-gray-800 text-sm font-medium">{notification}</p>
        </div>
      )}
    </main>
  );
};

export default ShopMain;