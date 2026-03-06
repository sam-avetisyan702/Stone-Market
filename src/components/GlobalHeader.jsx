import React from "react";
import { Link } from "react-router-dom";

export default function GlobalHeader() {
  let navTexts = ["Home", "Shop", "About us", "Contact"];
  let navLinks = ["/", "/shop", "/about", "/contact"];
  let icons = [
    "fa-solid fa-magnifying-glass",
    "fa-solid fa-arrow-right-from-bracket",
    "fa-regular fa-heart",
    "fa-solid fa-cart-shopping",
  ];
  return (
    <header className="font-oswald flex items-center justify-between py-[20px] px-[50px] bg-[white] max-[1200px]:px-[20px]">
      <div className="logoPart">
        <img
          className="w-[176px] h-[44px] max-[545px]:w-[120px] max-[480px]:h-[25px] relative right-[20px]"
          src="./logo.svg"
          alt=""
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
        {icons.map((icon) => (
          <i
            className={`${icon} text-[15px] text-gray-700 border border-gray-400 rounded-[12px] p-2 w-[33px] h-[33px] cursor-pointer`}
            key={icon}
          ></i>
        ))}
        <i className="fa-solid fa-bars text-[15px] text-gray-700 border border-gray-400 rounded-[12px] p-2 w-[33px] h-[33px] cursor-pointer min-[1200px]:hidden"></i>
        <div className="flex">
          <img src="./en.svg" alt="" className="w-[20px] h-[20px]" />
          <i className="fa-solid fa-angle-down"></i>
        </div>
      </div>
    </header>
  );
}
