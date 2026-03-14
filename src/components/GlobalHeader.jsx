// import React, { useState } from "react";
// import { Link } from "react-router-dom";

// export default function GlobalHeader() {
//   const [isOpen, setIsOpen] = useState(false);

//   let navTexts = ["Home", "Shop", "Designers", "About us", "Contact"];
//   let navLinks = ["/", "/shop", "/design", "/about-us", "/contact"];

//   const icons = [
//     { class: "fa-solid fa-magnifying-glass" },
//     { class: "fa-solid fa-arrow-right-from-bracket", link: "/chat" },
//     { class: "fa-regular fa-heart", link: "/favorites" },
//     { class: "fa-solid fa-cart-shopping" },
//   ];

//   return (
//     <header className="font-oswald flex items-center justify-between py-[20px] px-[50px] bg-[white] max-[1200px]:px-[20px] relative z-50">
//       <div className="logoPart">
//         <img
//           className="w-[176px] h-[44px] max-[545px]:w-[120px] max-[480px]:h-[25px] relative right-[20px]"
//           src="./logo.svg"
//           alt="Logo"
//         />
//       </div>
//       <div className="navPart max-[1200px]:hidden">
//         <nav className="flex gap-[20px]">
//           {navTexts.map((text, index) => (
//             <Link
//               to={navLinks[index]}
//               className="font-oswald text-[20px]"
//               key={text}
//             >
//               {text}
//             </Link>
//           ))}
//         </nav>
//       </div>

//       <div className="gap-[20px] flex items-center max-[480px]:gap-[5px]">
//         {icons.map((icon, index) => (
//           <Link to={icon.link} key={index}>
//             <i
//               className={`${icon.class} text-[15px] text-gray-700 border border-gray-400 rounded-[12px] p-2 w-[33px] h-[33px] cursor-pointer`}
//             ></i>
//           </Link>
//         ))}

//         <i
//           onClick={() => setIsOpen(true)}
//           className="fa-solid fa-bars text-[15px] text-gray-700 border border-gray-400 rounded-[12px] p-2 w-[33px] h-[33px] cursor-pointer min-[1200px]:hidden"
//         ></i>

//         <div className="flex">
//           <img src="./en.svg" alt="" className="w-[20px] h-[20px]" />
//           <i className="fa-solid fa-angle-down"></i>
//         </div>
//       </div>
//       <div
//         className={`fixed inset-0 bg-black/30 transition-opacity duration-300 ${isOpen ? "opacity-100 visible" : "opacity-0 invisible"}`}
//         onClick={() => setIsOpen(false)}
//       ></div>

//       <div
//         className={`fixed top-0 right-0 h-full w-[300px] bg-white shadow-2xl z-[60] transform transition-transform duration-300 ease-in-out ${isOpen ? "translate-x-0" : "translate-x-full"}`}
//       >
//         <div className="p-6 flex justify-end">
//           <i
//             onClick={() => setIsOpen(false)}
//             className="fa-solid fa-xmark text-2xl cursor-pointer text-gray-600 hover:text-black"
//           ></i>
//         </div>

//         <nav className="flex flex-col gap-6 px-10 mt-4">
//           {navTexts.map((text, index) => (
//             <Link
//               to={navLinks[index]}
//               key={text}
//               onClick={() => setIsOpen(false)}
//               className="text-[22px] font-oswald text-gray-800 hover:text-[#00c389] transition-colors"
//             >
//               {text}
//             </Link>
//           ))}
//           <Link to="/privacy" className="text-[18px] text-gray-500 mt-4">
//             Privacy policy
//           </Link>
//         </nav>
//         <div className="absolute bottom-10 left-10 flex gap-4">
//           <img
//             src="./am.svg"
//             className="w-6 h-6 rounded-full cursor-pointer shadow-sm"
//             alt="AM"
//           />
//           <img
//             src="./ru.svg"
//             className="w-6 h-6 rounded-full cursor-pointer shadow-sm"
//             alt="RU"
//           />
//           <img
//             src="./en.svg"
//             className="w-6 h-6 rounded-full cursor-pointer shadow-sm"
//             alt="EN"
//           />
//         </div>
//       </div>
//     </header>
//   );
// }


import React, { useState } from "react";
import { Link } from "react-router-dom";
import useStore from "../hooks/useStore";

export default function GlobalHeader() {
  const [isOpen, setIsOpen] = useState(false);
  const favorites = useStore((state) => state.favorites);

  let navTexts = ["Home", "Shop", "Designers", "About us", "Contact"];
  let navLinks = ["/", "/shop", "/design", "/about-us", "/contact"];

  const icons = [
    { class: "fa-solid fa-magnifying-glass" },
    { class: "fa-solid fa-arrow-right-from-bracket", link: "/chat" },
    { class: "fa-regular fa-heart", link: "/favorites", isFav: true },
    { class: "fa-solid fa-cart-shopping" },
  ];

  return (
    <header className="font-oswald flex items-center justify-between py-[20px] px-[50px] bg-[white] max-[1200px]:px-[20px] relative z-50">
      <div className="logoPart">
        <img
          className="w-[176px] h-[44px] max-[545px]:w-[120px] max-[480px]:h-[25px] relative right-[20px]"
          src="./logo.svg"
          alt="Logo"
        />
      </div>
      <div className="navPart max-[1200px]:hidden">
        <nav className="flex gap-[20px]">
          {navTexts.map((text, index) => (
            <Link
              to={navLinks[index]}
              className="font-oswald text-[20px]"
              key={text}
            >
              {text}
            </Link>
          ))}
        </nav>
      </div>

      <div className="gap-[20px] flex items-center max-[480px]:gap-[5px]">
        {icons.map((icon, index) => (
          <Link to={icon.link} key={index} className="relative">
            <i
              className={`${icon.class} text-[15px] text-gray-700 border border-gray-400 rounded-[12px] p-2 w-[33px] h-[33px] cursor-pointer flex items-center justify-center`}
            ></i>
            {icon.isFav && favorites.length > 0 && (
              <span className="absolute -top-1 -right-1 bg-[#00c389] text-white text-[10px] w-4 h-4 flex items-center justify-center rounded-full font-bold">
                {favorites.length}
              </span>
            )}
          </Link>
        ))}

        <i
          onClick={() => setIsOpen(true)}
          className="fa-solid fa-bars text-[15px] text-gray-700 border border-gray-400 rounded-[12px] p-2 w-[33px] h-[33px] cursor-pointer min-[1200px]:hidden"
        ></i>

        <div className="flex items-center gap-1">
          <img src="./en.svg" alt="" className="w-[20px] h-[20px]" />
          <i className="fa-solid fa-angle-down text-[12px]"></i>
        </div>
      </div>

      <div
        className={`fixed inset-0 bg-black/30 transition-opacity duration-300 ${isOpen ? "opacity-100 visible" : "opacity-0 invisible"}`}
        onClick={() => setIsOpen(false)}
      ></div>

      <div
        className={`fixed top-0 right-0 h-full w-[300px] bg-white shadow-2xl z-[60] transform transition-transform duration-300 ease-in-out ${isOpen ? "translate-x-0" : "translate-x-full"}`}
      >
        <div className="p-6 flex justify-end">
          <i
            onClick={() => setIsOpen(false)}
            className="fa-solid fa-xmark text-2xl cursor-pointer text-gray-600 hover:text-black"
          ></i>
        </div>

        <nav className="flex flex-col gap-6 px-10 mt-4">
          {navTexts.map((text, index) => (
            <Link
              to={navLinks[index]}
              key={text}
              onClick={() => setIsOpen(false)}
              className="text-[22px] font-oswald text-gray-800 hover:text-[#00c389] transition-colors"
            >
              {text}
            </Link>
          ))}
          <Link to="/privacy" className="text-[18px] text-gray-500 mt-4">
            Privacy policy
          </Link>
        </nav>
        <div className="absolute bottom-10 left-10 flex gap-4">
          <img src="./am.svg" className="w-6 h-6 rounded-full cursor-pointer shadow-sm" alt="AM" />
          <img src="./ru.svg" className="w-6 h-6 rounded-full cursor-pointer shadow-sm" alt="RU" />
          <img src="./en.svg" className="w-6 h-6 rounded-full cursor-pointer shadow-sm" alt="EN" />
        </div>
      </div>
    </header>
  );
}