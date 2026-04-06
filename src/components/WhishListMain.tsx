import { FC, useState } from "react";
import useStore from "../hooks/useStore";

interface WishlistItem {
  id: string;
  img: string;
  title: string;
  description: string;
  price: number;
  quantity?: number;
}

const WhishListMain: FC = () => {
  const wishlist = useStore((state) => state.wishlist);
  const toggleWishlist = useStore((state) => state.toggleWishlist);
  const cart = useStore((state) => state.cart);
  const addToCart = useStore((state) => state.addToCart);
  const updateQuantity = useStore((state) => state.updateQuantity);
  const removeFromCart = useStore((state) => state.removeFromCart);
  
  const [notification, setNotification] = useState<string>("");

  const handleAddToCart = (item: WishlistItem) => {
    addToCart({
      id: item.id,
      title: item.title,
      img: item.img,
      description: item.description,
      price: Number(item.price),
    });
    setNotification("The product was added to the cart");
    setTimeout(() => setNotification(""), 3000);
  };

  const handleDecrement = (item: WishlistItem, currentQuantity: number) => {
    if (currentQuantity === 1) {
      removeFromCart(item.id);
    } else {
      updateQuantity(item.id, "decrement");
    }
  };

  return (
    <main className="bg-[#f5f5f5] min-h-screen w-full py-12 px-6 relative">
      <div className="max-w-[1400px] mx-auto">
        <h1 className="text-gray-700 text-3xl font-bold font-oswald mb-10 uppercase tracking-wider">
          Shopping Cart
        </h1>

        {wishlist.length === 0 ? (
          <div className="text-gray-400 text-center py-20 bg-[#bfbfbf] rounded-3xl border border-gray-700">
            <p className="text-xl font-oswald text-white">
              Your cart is currently empty.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {wishlist.map((item: WishlistItem) => {
              const cartItem = cart.find((c: any) => c.id === item.id);

              return (
                <div
                  key={item.id}
                  className="bg-[white] rounded-3xl overflow-hidden shadow-2xl flex flex-col relative group border border-gray-700/50"
                >
                  <div className="relative aspect-[4/3] overflow-hidden">
                    <img
                      src={item.img}
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <button
                      onClick={() => toggleWishlist(item)}
                      className="absolute top-4 right-4 text-red-500 text-xl"
                    >
                      <i className="fa-solid fa-heart"></i>
                    </button>
                  </div>

                  <div className="p-6 flex flex-col flex-grow">
                    <h3 className="font-oswald text-lg mb-2">
                      {item.title}
                    </h3>
                    <p className="text-xs mb-6 line-clamp-2 text-gray-500">
                      {item.description}
                    </p>

                    <div className="mt-auto flex justify-between items-center">
                      <span className="font-bold font-oswald text-gray-800">
                        {item.price}
                      </span>

                      {cartItem ? (
                        <div className="flex items-center gap-2 border border-[#00c389] rounded-xl p-1 bg-white/5">
                          <button
                            onClick={() =>
                              handleDecrement(item, cartItem.quantity)
                            }
                            className="w-8 h-8 flex items-center justify-center text-gray-500"
                          >
                            <i className="fa-solid fa-minus text-xs"></i>
                          </button>
                          <span className="font-bold text-sm w-4 text-center">
                            {cartItem.quantity}
                          </span>
                          <button
                            onClick={() =>
                              updateQuantity(item.id, "increment")
                            }
                            className="w-8 h-8 flex items-center justify-center text-gray-500"
                          >
                            <i className="fa-solid fa-plus text-xs"></i>
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => handleAddToCart(item)}
                          className="w-10 h-10 border border-[#00c389] rounded-xl flex items-center justify-center text-[#00c389] hover:bg-[#00c389] hover:text-white transition-all"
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
        )}
      </div>
      
      {notification && (
        <div className="fixed bottom-10 left-10 bg-white p-4 rounded-lg shadow-xl z-50 animate-bounce border border-gray-100">
          <p className="text-gray-800 text-sm font-medium">{notification}</p>
        </div>
      )}
    </main>
  );
};

export default WhishListMain;