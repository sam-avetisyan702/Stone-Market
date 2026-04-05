import React, { FC } from "react";
import { useGetDB } from "../hooks/useGetDB";

interface PrdType {
  id?: string;
  img: string;
  text: string;
}

interface Partner {
  id?: string;
  img: string;
  text: string;
}

interface Designer {
  id?: string;
  img: string;
  name: string;
  description: string;
}

const HomeMain: FC = () => {
  const { data: prdTypes } = useGetDB<PrdType>("prdTypes");
  const { data: partners } = useGetDB<Partner>("partners");
  const { data: designers } = useGetDB<Designer>("designers");

  return (
    <main className="bg-[#f5f5f5] w-full">
      <div className="grid grid-cols-1 min-[1200px]:grid-cols-[360px_1fr] gap-6 max-w-[1600px] mx-auto p-[30px]">
        <div className="hidden min-[1200px]:flex flex-col gap-1 bg-white rounded-[40px] shadow-sm overflow-hidden self-start sticky top-6">
          {prdTypes?.map((prd, index) => (
            <div
              key={prd.id || index}
              className="flex items-center p-4 gap-4 hover:bg-gray-50 cursor-pointer border-b border-gray-100 last:border-none"
            >
              <img
                className="w-[52px] h-[52px] object-contain"
                src={prd.img}
                alt={prd.text}
              />
              <p className="text-[15px] font-oswald uppercase">{prd.text}</p>
            </div>
          ))}
        </div>

        <div className="w-full aspect-[16/9] min-[1200px]:aspect-auto min-[1200px]:h-[600px]">
          <img
            className="w-full h-full object-cover rounded-[40px] shadow-md"
            src="./flowers.png"
            alt="Main"
          />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 min-[1200px]:hidden gap-6">
          {prdTypes?.map((prd, index) => (
            <div
              key={prd.id || index}
              className="bg-white rounded-[25px] p-6 flex flex-col items-center justify-center gap-4"
            >
              <img
                className="w-[70px] h-[70px] object-contain"
                src={prd.img}
                alt={prd.text}
              />
              <p className="text-[14px] font-oswald uppercase text-center font-medium leading-tight">
                {prd.text}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-[url(./stones.jpg)] bg-center w-full py-16 mt-10 shadow-inner">
        <div className="max-w-[1400px] mx-auto px-6">
          <h1 className="text-white font-oswald text-[45px] md:text-[60px] text-center mb-6 uppercase tracking-wider">
            Our Partners
          </h1>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {partners?.map((partner, index) => (
              <div
                key={partner.id || index}
                className="bg-white rounded-[15px] p-6 shadow-lg flex flex-col items-center justify-between min-h-[180px] border border-gray-100"
              >
                <img
                  className="max-w-[160px] max-h-[80px] object-contain"
                  src={partner.img}
                  alt={partner.text}
                />
                <p className="font-oswald text-[16px] text-gray-800 text-center mt-4 font-medium uppercase">
                  {partner.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-[1400px] mx-auto pb-10">
        <h1 className="text-[50px] font-oswald text-center mt-[30px] uppercase">
          DESIGNERS
        </h1>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 p-6">
          {designers?.map((item, index) => (
            <div
              key={item.id || index}
              className="bg-white rounded-[20px] p-5 shadow-sm flex flex-col gap-3"
            >
              <div className="w-full h-[160px] bg-gray-100 rounded-[15px] overflow-hidden">
                <img
                  className="w-full h-full object-cover"
                  src={item.img}
                  alt={item.name}
                />
              </div>
              <div className="flex flex-col gap-1">
                <h3 className="font-bold text-[15px] text-gray-900">
                  {item.name}
                </h3>
                <p className="text-[13px] text-gray-500 leading-snug line-clamp-2">
                  {item.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
};

export default HomeMain;