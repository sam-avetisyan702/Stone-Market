import { useGetDB } from "../hooks/useGetDB";

export default function HomeMain() {
  const { data: prdTypes } = useGetDB("prdTypes");
  const { data: partners } = useGetDB("partners");
  const { data: designers } = useGetDB("designers");

  return (
    <main className="bg-[#f5f5f5] min-h-screen w-full">
      <div className="grid grid-cols-1 min-[1200px]:grid-cols-[360px_1fr] gap-6 max-w-[1600px] mx-auto p-[30px]">
        <div className="hidden min-[1200px]:flex flex-col gap-1 bg-white rounded-[40px] shadow-sm overflow-hidden self-start">
          {prdTypes &&
            prdTypes.map((prd, index) => (
              <div
                key={index}
                className="flex items-center p-4 gap-4 hover:bg-gray-50 cursor-pointer"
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
        <div className="w-full h-[400px] md:h-[500px] lg:h-[600px]">
          <img
            className="w-full h-full object-cover rounded-[40px] shadow-md"
            src="./flowers.png"
            alt="Main"
          />
        </div>
      </div>
      <div className="bg-[url(./stones.jpg)] bg-center w-full py-16 mt-10 shadow-inner">
        <div className="max-w-[1400px] mx-auto px-6">
          <h1 className="text-white font-oswald text-[45px] md:text-[60px] text-center mb-6 uppercase tracking-wider">
            Our Partners
          </h1>
          <p className="text-white font-oswald text-[18px] md:text-[22px] text-center max-w-[900px] mx-auto mb-12 opacity-90 leading-relaxed">
            Stone Market collaborates with leading companies in the stone
            industry to provide high-quality products and services to our
            customers. Our partners are known for their professionalism and
            commitment to excellence.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {partners &&
              partners.map((partner, index) => (
                <div
                  key={index}
                  className="bg-white rounded-[15px] p-6 shadow-lg flex flex-col items-center justify-between min-h-[180px] hover:scale-105 transition-transform duration-300 cursor-pointer border border-gray-100"
                >
                  <div className="flex-1 flex items-center justify-center w-full">
                    <img
                      className="max-w-[160px] max-h-[80px] object-contain"
                      src={partner.img}
                      alt={partner.text}
                    />
                  </div>
                  <p className="font-oswald text-[16px] text-gray-800 text-center mt-4 font-medium uppercase tracking-tight">
                    {partner.text}
                  </p>
                </div>
              ))}
          </div>
        </div>
      </div>
      <div className="">
        <h1 className="text-[50px] font-oswald text-center mt-[30px]">
          DESIGNERS
        </h1>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 p-6">
          {designers &&
            designers.map((item, index) => (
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
                  <p className="text-[13px] text-gray-500 leading-snug">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
        </div>
      </div>
    </main>
  );
}
