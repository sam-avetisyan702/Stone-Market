// import useStore from "../hooks/useStore";

// export default function FavoritesMain() {
//   const { toggleFavorite, favorites } = useStore();

//   return (
//     <>
//       <div className="container mx-auto p-4">
//         <h1 className="text-2xl font-bold mb-4 text-white">Favorite products</h1>
        
//         {favorites.length === 0 ? (
//           <p className="text-[white]">Ձեր նախընտրածների ցուցակը դատարկ է:</p>
//         ) : (
//           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
//            {products?.map((item) => {
//             // Ստուգում ենք ըստ տեքստի, քանի որ id դաշտը բացակայում է
//             const isLiked = favorites.some((fav) => fav.text === item.text);

//             return (
//               <div
//                 key={item.text} // index-ի փոխարեն օգտագործում ենք ունիկալ տեքստը
//                 className="bg-white rounded-[20px] shadow-sm border border-gray-100 overflow-hidden flex flex-col group hover:shadow-md transition-shadow"
//               >
//                 <div className="relative aspect-[4/3]">
//                   <img
//                     src={item.img}
//                     alt={item.text}
//                     className="w-full h-full object-cover"
//                   />
//                   <button 
//                     onClick={() => toggleFavorite(item)}
//                     className="absolute top-4 right-4 w-10 h-10 bg-white/80 backdrop-blur-sm rounded-full flex items-center justify-center transition-colors shadow-sm"
//                   >
//                     <i 
//                       className={`${isLiked ? 'fa-solid fa-heart text-red-500' : 'fa-regular fa-heart text-gray-600'}`}
//                     ></i>
//                   </button>
//                 </div>

//                 <div className="p-5 flex flex-col flex-grow">
//                   <h3 className="font-bold text-[16px] text-[#1a1a1a] mb-2">
//                     {item.text}
//                   </h3>
//                   <p className="text-gray-500 text-[13px] leading-snug mb-4 line-clamp-2">
//                     {item.description}
//                   </p>

//                   <div className="mt-auto flex justify-between items-center">
//                     <span className="font-bold text-[18px] text-[#1a1a1a]">
//                       {item.price}
//                     </span>
//                     <button className="w-10 h-10 border border-[#00c389] rounded-[12px] flex items-center justify-center text-[#00c389] hover:bg-[#00c389] hover:text-white transition-all">
//                       <i className="fa-solid fa-cart-plus"></i>
//                     </button>
//                   </div>
//                 </div>
//               </div>
//             )
//           })}
//       </div>
//     </>
//   );
// }

import useStore from "../hooks/useStore";

export default function FavoritesMain() {
  const { toggleFavorite, favorites } = useStore();

  return (
    <>
      <div className="container mx-auto p-4">
        <h1 className="text-2xl font-bold mb-4 text-white">Favorite products</h1>
        
        {favorites.length === 0 ? (
          <p className="text-white">Ձեր նախընտրածների ցուցակը դատարկ է:</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {favorites.map((item) => (
              <div
                key={item.text}
                className="bg-white rounded-[20px] shadow-sm border border-gray-100 overflow-hidden flex flex-col group hover:shadow-md transition-shadow"
              >
                <div className="relative aspect-[4/3]">
                  <img
                    src={item.img}
                    alt={item.text}
                    className="w-full h-full object-cover"
                  />
                  <button 
                    onClick={() => toggleFavorite(item)}
                    className="absolute top-4 right-4 w-10 h-10 bg-white/80 backdrop-blur-sm rounded-full flex items-center justify-center transition-colors shadow-sm"
                  >
                    <i className="fa-solid fa-heart text-red-500"></i>
                  </button>
                </div>

                <div className="p-5 flex flex-col flex-grow">
                  <h3 className="font-bold text-[16px] text-[#1a1a1a] mb-2">
                    {item.text}
                  </h3>
                  <p className="text-gray-500 text-[13px] leading-snug mb-4 line-clamp-2">
                    {item.description}
                  </p>

                  <div className="mt-auto flex justify-between items-center">
                    <span className="font-bold text-[18px] text-[#1a1a1a]">
                      {item.price}
                    </span>
                    <button className="w-10 h-10 border border-[#00c389] rounded-[12px] flex items-center justify-center text-[#00c389] hover:bg-[#00c389] hover:text-white transition-all">
                      <i className="fa-solid fa-cart-plus"></i>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}