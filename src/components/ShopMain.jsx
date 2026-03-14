// // import { useGetDB } from "../hooks/useGetDB";
// // import useStore from "../hooks/useStore";

// // export default function ShopMain() {
// //   const { data: categories } = useGetDB("categories");
// //   const { data: products } = useGetDB("products");

// //   const toggleFavorite = useStore((state) => state.toggleFavorite);
// //   const favorites = useStore((state) => state.favorites);

// //   return (
// //     <main className="bg-[#f5f5f5] w-full">
// //       <div className="flex flex-wrap gap-4 p-6 justify-center">
// //         <h1 className="text-l font-semibold mt-[10px]">Category:</h1>
// //         {categories?.map((category, index) => (
// //           <div
// //             key={index}
// //             className="bg-white rounded-lg shadow-md p-2 cursor-pointer hover:shadow-lg transition-shadow"
// //           >
// //             <h2 className="text-l font-semibold mb-2">{category.text}</h2>
// //           </div>
// //         ))}
// //       </div>

// //       <div className="bg-white py-10 px-6">
// //         <div className="max-w-[1400px] mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
// //           {products?.map((item) => {
// //             // Ստուգում ենք ըստ տեքստի, քանի որ id դաշտը բացակայում է
// //             const isLiked = favorites.some((fav) => fav.text === item.text);

// //             return (
// //               <div
// //                 key={item.text} // index-ի փոխարեն օգտագործում ենք ունիկալ տեքստը
// //                 className="bg-white rounded-[20px] shadow-sm border border-gray-100 overflow-hidden flex flex-col group hover:shadow-md transition-shadow"
// //               >
// //                 <div className="relative aspect-[4/3]">
// //                   <img
// //                     src={item.img}
// //                     alt={item.text}
// //                     className="w-full h-full object-cover"
// //                   />
// //                   <button
// //                     onClick={() => toggleFavorite(item)}
// //                     className="absolute top-4 right-4 w-10 h-10 bg-white/80 backdrop-blur-sm rounded-full flex items-center justify-center transition-colors shadow-sm"
// //                   >
// //                     <i
// //                       className={`${isLiked ? 'fa-solid fa-heart text-red-500' : 'fa-regular fa-heart text-gray-600'}`}
// //                     ></i>
// //                   </button>
// //                 </div>

// //                 <div className="p-5 flex flex-col flex-grow">
// //                   <h3 className="font-bold text-[16px] text-[#1a1a1a] mb-2">
// //                     {item.text}
// //                   </h3>
// //                   <p className="text-gray-500 text-[13px] leading-snug mb-4 line-clamp-2">
// //                     {item.description}
// //                   </p>

// //                   <div className="mt-auto flex justify-between items-center">
// //                     <span className="font-bold text-[18px] text-[#1a1a1a]">
// //                       {item.price}
// //                     </span>
// //                     <button className="w-10 h-10 border border-[#00c389] rounded-[12px] flex items-center justify-center text-[#00c389] hover:bg-[#00c389] hover:text-white transition-all">
// //                       <i className="fa-solid fa-cart-plus"></i>
// //                     </button>
// //                   </div>
// //                 </div>
// //               </div>
// //             );
// //           })}
// //         </div>
// //       </div>
// //     </main>
// //   );
// // }
import React, { useState } from "react";
import { useGetDB } from "../hooks/useGetDB";
import useStore from "../hooks/useStore";

export default function ShopMain() {
  const { data: categories } = useGetDB("categories");
  const { data: products } = useGetDB("products");

  const { favorites, toggleFavorite, cart, addToCart, updateQuantity, removeFromCart, wishlist, toggleWishlist } = useStore();
  const [notification, setNotification] = useState("");

  const handleAddToCart = (item) => {
    addToCart(item);
    if (!wishlist.some((w) => w.text === item.text)) {
      toggleWishlist(item);
    }
    setNotification("The product was added to the cart");
    setTimeout(() => setNotification(""), 3000);
  };

  const handleDecrement = (item, currentQuantity) => {
    if (currentQuantity === 1) {
      removeFromCart(item.text);
    } else {
      updateQuantity(item.text, "decrement");
    }
  };

  return (
    <main className="bg-[#f5f5f5] w-full min-h-screen relative pb-20">
      <div className="flex flex-wrap gap-4 p-6 justify-center">
        <h1 className="text-l font-semibold mt-[10px]">Category:</h1>
        {categories?.map((category, index) => (
          <div key={index} className="bg-white rounded-lg shadow-md p-2 cursor-pointer hover:shadow-lg transition-shadow">
            <h2 className="text-l font-semibold mb-2">{category.text}</h2>
          </div>
        ))}
      </div>

      <div className="bg-white py-10 px-6">
        <div className="max-w-[1400px] mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {products?.map((item) => {
            const isLiked = favorites.some((fav) => fav.text === item.text);
            const cartItem = cart.find((c) => c.text === item.text);

            return (
              <div key={item.text} className="bg-white rounded-[20px] shadow-sm border border-gray-100 overflow-hidden flex flex-col group hover:shadow-md transition-shadow">
                <div className="relative aspect-[4/3]">
                  <img src={item.img} alt={item.text} className="w-full h-full object-cover" />
                  <button
                    onClick={() => toggleFavorite(item)}
                    className="absolute top-4 right-4 w-10 h-10 bg-white/80 backdrop-blur-sm rounded-full flex items-center justify-center shadow-sm"
                  >
                    <i className={isLiked ? "fa-solid fa-heart text-red-500" : "fa-regular fa-heart text-gray-600"}></i>
                  </button>
                </div>

                <div className="p-5 flex flex-col flex-grow">
                  <h3 className="font-bold text-[16px] text-[#1a1a1a] mb-2">{item.text}</h3>
                  <p className="text-gray-500 text-[13px] leading-snug mb-4 line-clamp-2">{item.description}</p>
                  <div className="mt-auto flex justify-between items-center">
                    <span className="font-bold text-[18px] text-[#1a1a1a]">{item.price}</span>
                    {cartItem ? (
                      <div className="flex items-center gap-2 border border-[#00c389] rounded-xl p-1">
                        <button onClick={() => handleDecrement(item, cartItem.quantity)} className="w-8 h-8 flex items-center justify-center text-gray-500">
                          <i className="fa-solid fa-minus text-xs"></i>
                        </button>
                        <span className="font-bold text-sm w-4 text-center">{cartItem.quantity}</span>
                        <button onClick={() => updateQuantity(item.text, "increment")} className="w-8 h-8 flex items-center justify-center text-gray-500">
                          <i className="fa-solid fa-plus text-xs"></i>
                        </button>
                      </div>
                    ) : (
                      <button onClick={() => handleAddToCart(item)} className="w-10 h-10 border border-[#00c389] rounded-[12px] flex items-center justify-center text-[#00c389] hover:bg-[#00c389] hover:text-white transition-all">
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
}