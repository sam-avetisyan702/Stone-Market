import { FC } from "react";
import { useGetDB } from "../hooks/useGetDB";

interface Designer {
  img: string;
  name: string;
  description: string;
}

interface Designer2 {
  image: string;
  title: string;
  description: string;
}

const DesignMain: FC = () => {
  const { data: designers2 } = useGetDB<Designer2>("designers2");
  const { data: designers } = useGetDB<Designer>("designers");

  return (
    <main className="bg-[#f5f5f5] min-h-screen">
      <h1 className="font-oswald text-[50px] text-center pt-10">Designers</h1>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 p-6">
        {designers?.map((item, index) => (
          <div
            key={index}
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

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 p-6">
        {designers2?.map((item, index) => (
          <div
            key={index}
            className="bg-white rounded-[20px] p-5 shadow-sm flex flex-col gap-3"
          >
            <div className="w-full h-[160px] bg-gray-100 rounded-[15px] overflow-hidden">
              <img
                className="w-full h-full object-cover"
                src={item.image}
                alt={item.title}
              />
            </div>
            <div className="flex flex-col gap-1">
              <h3 className="font-bold text-[15px] text-gray-900">
                {item.title}
              </h3>
              <p className="text-[13px] text-gray-500 leading-snug line-clamp-2">
                {item.description}
              </p>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
};

export default DesignMain;