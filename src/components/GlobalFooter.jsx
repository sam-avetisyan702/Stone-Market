export default function GlobalFooter() {
  return (
    <footer className="bg-[#101920] py-10 px-6 text-white">
      <div className="flex justify-around flex-wrap flex-col md:flex-row gap-8">
        <div className="">
          <img src="./logo-light.svg" alt="" />
          <p className="text-white font-oswald hover:text-[#ffffffcc] cursor-pointer">
            +374 (33) 76 - 73 - 77 <br />
            sstonemarket@yandex.ru
          </p>
        </div>
        <div className="">
          <p className="text-white font-oswald">
            Home <br />
            Shop <br />
            Designers <br />
            About us <br />
            Contact <br />
            Privacy policy <br />
            General terms and conditions <br />
            Account deletion <br />
          </p>
        </div>
        <div className="">
          <p className="text-white font-oswald">
            Services <br />
            Production Cycle Audit <br />
            Ore Mining Service <br />
            Photo/Video Brand Packaging <br />
            Export Organization <br />
            Cargo Transportation <br />
          </p>
        </div>
        <div className="">
          <p className="text-white font-oswald">Follow us on social media</p>
          <div className="flex hover:text-[#ffffffcc] cursor-pointer text-[20px]">
            <i className="fa-brands fa-square-instagram text-white mt-[8px]"></i>
            <p className="text-white font-oswald">stonemarket.am</p>
          </div>
          <div className="flex hover:text-[#ffffffcc] cursor-pointer text-[20px]">
            <i className="fa-brands fa-facebook text-white mt-[8px]"></i>
            <p className="text-white font-oswald text-[15px] mt-[5px]">
              Stone Market
            </p>
          </div>
        </div>
      </div>
      <div className="flex items-center justify-center mt-10 gap-4 border-[#ffffffcc] border-t-2 pt-4">
        <p className="text-white font-oswald text-[15px]">Download our app</p>
        <img src="./app-store.svg" alt="" />
        <img src="./google-play.svg" alt="" />
      </div>
    </footer>
  );
}
