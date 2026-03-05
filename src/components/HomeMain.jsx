import { useGetDB } from "../hooks/useGetDB";

export default function HomeMain() {
  const { data: prdTypes } = useGetDB("prdTypes");
  const { data: partners } = useGetDB("partners");
  const { data: designers } = useGetDB("designers");

  return (
    <main className="bg-[#f5f5f5] min-h-screen w-full">
      <div className="grid grid-cols-1 min-[1200px]:grid-cols-[360px_1fr] gap-6 max-w-[1600px] mx-auto p-[30px]">
        <div className="hidden min-[1200px]:flex flex-col gap-1 bg-white rounded-[40px] shadow-sm overflow-hidden self-start sticky top-6">
          {prdTypes &&
            prdTypes.map((prd, index) => (
              <div
                key={index}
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
          {prdTypes &&
            prdTypes.map((prd, index) => (
              <div
                key={index}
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

      <div className="bg-[url(./stones.jpg)] bg-cover bg-center w-full py-16 mt-10 shadow-inner">
        <div className="max-w-[1400px] mx-auto px-6">
          <h1 className="text-white font-oswald text-[45px] md:text-[60px] text-center mb-6 uppercase tracking-wider">
            Our Partners
          </h1>
          <p className="text-white font-oswald text-[18px] md:text-[22px] text-center max-w-[900px] mx-auto mb-12 opacity-90 leading-relaxed">
            Stone Market collaborates with leading companies in the stone
            industry to provide high-quality products and services.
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
                  <p className="font-oswald text-[16px] text-gray-800 text-center mt-4 font-medium uppercase">
                    {partner.text}
                  </p>
                </div>
              ))}
          </div>
        </div>
      </div>

      <div className="max-w-[1400px] mx-auto pb-16">
        <h1 className="text-[50px] font-oswald text-center mt-[30px] uppercase">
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
                  <p className="text-[13px] text-gray-500 leading-snug line-clamp-2">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
        </div>
        <div className="flex justify-center mt-6">
          <button className="bg-gradient-to-r from-[#00c389] to-[#00e7a2] text-white font-bold uppercase py-3 px-10 rounded-[10px] hover:opacity-90 transition-opacity duration-300 shadow-md">
            More
          </button>
        </div>
      </div>

      <div className="bg-[#101920] py-20 px-6 flex justify-center">
        <div className="max-w-[1400px] w-full flex flex-col lg:flex-row items-stretch justify-between gap-12">
          <div className="border h-[500px] border-gray-700 w-full lg:max-w-[520px] rounded-[20px] p-8 bg-[#16212a]">
            <h2 className="text-white font-oswald text-[35px] mb-4 uppercase tracking-wider">
              FEEDBACK
            </h2>
            <div className="flex flex-col gap-4">
              <input
                type="text"
                placeholder="Name"
                className="w-full bg-transparent rounded-[10px] text-white placeholder:text-gray-500 border border-gray-600 focus:outline-none focus:border-[#00c389] p-3 transition-colors"
              />
              <input
                type="email"
                placeholder="Email"
                className="w-full bg-transparent rounded-[10px] text-white placeholder:text-gray-500 border border-gray-600 focus:outline-none focus:border-[#00c389] p-3 transition-colors"
              />
              <input
                type="number"
                placeholder="Phone"
                className="w-full bg-transparent rounded-[10px] text-white placeholder:text-gray-500 border border-gray-600 focus:outline-none focus:border-[#00c389] p-3 transition-colors"
              />
              <input
                type="text"
                placeholder="Company"
                className="w-full bg-transparent rounded-[10px] text-white placeholder:text-gray-500 border border-gray-600 focus:outline-none focus:border-[#00c389] p-3 transition-colors"
              />
              <label className="flex items-center gap-3 cursor-pointer group mt-2">
                <div className="relative flex items-center justify-center">
                  <input type="checkbox" className="peer sr-only" />
                  <div className="w-5 h-5 border-2 border-gray-500 rounded-[5px] peer-checked:bg-[#00c389] peer-checked:border-[#00c389] transition-all duration-200"></div>
                  <svg
                    className="absolute w-3.5 h-3.5 text-white opacity-0 peer-checked:opacity-100 transition-opacity duration-200"
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                </div>
                <span className="text-gray-300 text-[14px] font-oswald select-none group-hover:text-white transition-colors">
                  I agree to the website's terms
                </span>
              </label>
              <button className="w-full bg-gradient-to-r from-[#00c389] to-[#00e7a2] text-white font-bold uppercase py-3 rounded-[10px] mt-4 hover:shadow-[0_0_20px_rgba(0,195,137,0.4)] transition-all">
                Send Message
              </button>
            </div>
          </div>
          <div className="w-full lg:flex-1">
            <img
              className="w-full h-[500px] min-h-[400px] object-cover rounded-[20px] shadow-2xl"
              src="feedback.webp"
              alt="Feedback"
            />
          </div>
        </div>
      </div>
    </main>
  );
}
