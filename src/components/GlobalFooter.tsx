import { FC } from "react";
import { Link } from "react-router-dom";

const GlobalFooter: FC = () => {
  return (
    <footer className="bg-[#101920] py-10 px-6 text-white">
      <div className="flex justify-around flex-wrap flex-col md:flex-row gap-8">
        <div>
          <img src="./logo-light.svg" alt="Logo" className="mb-4" />
          <p className="text-white font-oswald hover:text-[#ffffffcc] cursor-pointer">
            +374 (33) 76 - 73 - 77 <br />
            sstonemarket@yandex.ru
          </p>
        </div>

        <div>
          <nav className="flex flex-col gap-1">
            <Link to="/" className="text-white font-oswald hover:text-[#ffffffcc]">Home</Link>
            <Link to="/shop" className="text-white font-oswald hover:text-[#ffffffcc]">Shop</Link>
            <Link to="/design" className="text-white font-oswald hover:text-[#ffffffcc]">Designers</Link>
            <Link to="/about-us" className="text-white font-oswald hover:text-[#ffffffcc]">About us</Link>
            <Link to="/contact" className="text-white font-oswald hover:text-[#ffffffcc]">Contact</Link>
            <Link to="/privacy" className="text-white font-oswald hover:text-[#ffffffcc]">Privacy policy</Link>
            <span className="text-white font-oswald cursor-pointer hover:text-[#ffffffcc]">General terms and conditions</span>
            <span className="text-white font-oswald cursor-pointer hover:text-[#ffffffcc]">Account deletion</span>
          </nav>
        </div>

        <div>
          <p className="text-white font-oswald font-bold mb-2">Services</p>
          <ul className="text-white font-oswald flex flex-col gap-1">
            <li>Production Cycle Audit</li>
            <li>Ore Mining Service</li>
            <li>Photo/Video Brand Packaging</li>
            <li>Export Organization</li>
            <li>Cargo Transportation</li>
          </ul>
        </div>

        <div>
          <p className="text-white font-oswald mb-2">Follow us on social media</p>
          <div className="flex items-center gap-2 hover:text-[#ffffffcc] cursor-pointer text-[20px] mb-2">
            <i className="fa-brands fa-square-instagram text-white"></i>
            <p className="text-white font-oswald text-[15px]">stonemarket.am</p>
          </div>
          <div className="flex items-center gap-2 hover:text-[#ffffffcc] cursor-pointer text-[20px]">
            <i className="fa-brands fa-facebook text-white"></i>
            <p className="text-white font-oswald text-[15px]">Stone Market</p>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-center mt-10 gap-4 border-[#ffffffcc] border-t-2 pt-4 flex-wrap">
        <p className="text-white font-oswald text-[15px]">Download our app</p>
        <img src="./app-store.svg" alt="App Store" className="cursor-pointer" />
        <img src="./google-play.svg" alt="Google Play" className="cursor-pointer" />
      </div>
    </footer>
  );
};

export default GlobalFooter;