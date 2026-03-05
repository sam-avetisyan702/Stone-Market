import { useGetDB } from "../hooks/useGetDB";

export default function HomeMain() {
  const { data: prdTypes } = useGetDB("prdTypes");

  return (
    <main className="bg-[#f5f5f5] min-h-screen w-full p-4 md:p-10">
      <div className="grid grid-cols-1 min-[1200px]:grid-cols-[360px_1fr] gap-6 max-w-[1600px] mx-auto">
        <div className="hidden min-[1200px]:flex flex-col gap-1 bg-white rounded-[40px] shadow-sm overflow-hidden self-start">
          {prdTypes && prdTypes.map((prd, index) => (
            <div key={index} className="flex items-center p-4 gap-4 hover:bg-gray-50 cursor-pointer">
              <img className="w-[52px] h-[52px] object-contain" src={prd.img} alt={prd.text} />
              <p className="text-[15px] font-oswald uppercase">{prd.text}</p>
            </div>
          ))}
        </div>
        <div className="w-full h-[400px] md:h-[500px] lg:h-[600px]">
          <img
            className="w-full h-full object-cover rounded-[40px] shadow-md"
            src="./flowers.png"
            alt="Main"
          />
        </div>
      </div>

      <div className="min-[1200px]:hidden mt-10 flex flex-wrap justify-center gap-4">
        {prdTypes && prdTypes.map((prd, index) => (
          <div 
            key={index} 
            className="bg-white rounded-[30px] shadow-sm flex flex-col items-center justify-center text-center gap-2 w-[151px] h-[151px] p-4 hover:shadow-md transition-shadow "
          >
            <div className="w-[50px] h-[50px] flex items-center justify-center">
              <img className="w-full h-full object-contain" src={prd.img} alt={prd.text} />
            </div>
            <p className="text-[11px] font-oswald uppercase leading-tight overflow-hidden">
              {prd.text}
            </p>
          </div>
        ))}
      </div>
    </main>
  );
}