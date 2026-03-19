// import useStore from "../hooks/useStore";

// export default function FavoritesMain() {
//   const { toggleFavorite, favorites } = useStore();

//   return (
//     <>
//       <main className="bg-[#f5f5f5]">
//         <div className="container mx-auto p-4">
//           <h1 className="text-2xl font-bold mb-4 text-gray-500">
//             Favorite products
//           </h1>

//           {favorites.length === 0 ? (
//             <p className="text-gray-500">There are no favorite products added at the moment.</p>
//           ) : (
//             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
//               {favorites.map((item) => (
//                 <div
//                   key={item.text}
//                   className="bg-white rounded-[20px] shadow-sm border border-gray-100 overflow-hidden flex flex-col group hover:shadow-md transition-shadow"
//                 >
//                   <div className="relative aspect-[4/3]">
//                     <img
//                       src={item.img}
//                       alt={item.text}
//                       className="w-full h-full object-cover"
//                     />
//                     <button
//                       onClick={() => toggleFavorite(item)}
//                       className="absolute top-4 right-4 w-10 h-10 bg-white/80 backdrop-blur-sm rounded-full flex items-center justify-center transition-colors shadow-sm"
//                     >
//                       <i className="fa-solid fa-heart text-red-500"></i>
//                     </button>
//                   </div>

//                   <div className="p-5 flex flex-col flex-grow">
//                     <h3 className="font-bold text-[16px] text-[#1a1a1a] mb-2">
//                       {item.text}
//                     </h3>
//                     <p className="text-gray-500 text-[13px] leading-snug mb-4 line-clamp-2">
//                       {item.description}
//                     </p>

//                     <div className="mt-auto flex justify-between items-center">
//                       <span className="font-bold text-[18px] text-[#1a1a1a]">
//                         {item.price}
//                       </span>
//                       <button className="w-10 h-10 border border-[#00c389] rounded-[12px] flex items-center justify-center text-[#00c389] hover:bg-[#00c389] hover:text-white transition-all">
//                         <i className="fa-solid fa-cart-plus"></i>
//                       </button>
//                     </div>
//                   </div>
//                 </div>
//               ))}
//             </div>
//           )}
//         </div>
//       </main>
//     </>
//   );
// }


import useStore from "../hooks/useStore";

export default function FavoritesMain() {
  const { toggleFavorite, favorites, addToCart, cart, updateQuantity, removeFromCart } = useStore();

  const handleDecrement = (item, currentQuantity) => {
    if (currentQuantity <= 1) {
      removeFromCart(item.id);
    } else {
      updateQuantity(item.id, "decrement");
    }
  };

  return (
    <>
      <main className="bg-[#f5f5f5] min-h-screen pb-10">
        <div className="container mx-auto p-4">
          <h1 className="text-2xl font-bold mb-6 text-gray-500">
            Favorite products
          </h1>

          {favorites.length === 0 ? (
            <p className="text-gray-500">There are no favorite products added at the moment.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {favorites.map((item) => {
                const cartItem = cart?.find((c) => c.id === item.id);

                return (
                  <div
                    key={item.id}
                    className="bg-white rounded-[20px] shadow-sm border border-gray-100 overflow-hidden flex flex-col group hover:shadow-md transition-shadow"
                  >
                    <div className="relative aspect-[4/3]">
                      <img
                        src={item.img}
                        alt={item.title}
                        className="w-full h-full object-cover"
                      />
                      <button
                        onClick={() => toggleFavorite(item)}
                        className="absolute top-4 right-4 w-10 h-10 bg-white/80 backdrop-blur-sm rounded-full flex items-center justify-center transition-colors shadow-sm z-10"
                      >
                        <i className="fa-solid fa-heart text-red-500"></i>
                      </button>
                    </div>

                    <div className="p-5 flex flex-col flex-grow">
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
                          <div className="flex items-center gap-2 border border-[#00c389] rounded-xl p-1">
                            <button
                              onClick={() => handleDecrement(item, cartItem.quantity)}
                              className="w-8 h-8 flex items-center justify-center text-gray-500 hover:bg-gray-50 rounded-lg"
                            >
                              <i className="fa-solid fa-minus text-xs"></i>
                            </button>
                            <span className="font-bold text-sm w-4 text-center">
                              {cartItem.quantity}
                            </span>
                            <button
                              onClick={() => updateQuantity(item.id, "increment")}
                              className="w-8 h-8 flex items-center justify-center text-gray-500 hover:bg-gray-50 rounded-lg"
                            >
                              <i className="fa-solid fa-plus text-xs"></i>
                            </button>
                          </div>
                        ) : (
                          <button 
                            onClick={() => addToCart(item)}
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
          )}
        </div>
      </main>
    </>
  );
}