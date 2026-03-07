import { useGetDB } from "../hooks/useGetDB";

export default function AboutUsMain() {
  const { data: projects } = useGetDB("projects");

  return (
    <>
      <main className="bg-[#f5f5f5]">
        <div className="bg-[#101920] flex justify-center items-center flex-col gap-5 p-[20px]">
          <img src="./petro-stone-logo.webp" alt="" />
          <h1 className="text-white font-oswald text-[40px]">Petro Stone</h1>
          <p className="text-white text-center">
            Petro Stone Group of Companies is engaged in the extraction,
            processing, and sale of natural stones, providing a full cycle of
            services. It includes several <br /> companies offering quality
            solutions for construction, design, and landscape projects, ensuring
            reliability and long-term cooperation with partners.
          </p>
        </div>
        <div className="">
          <h1 className="text-[40px] font-oswald text-center">STONE MARKET</h1>
          <p className="font-bold text-center text-[18px]">
            The Armenian platform of the global natural stone market
          </p>
          <p className="text-center m-[20px]">
            Stonemarket is the first Armenian online platform that unites
            companies engaged in the extraction, processing, and sale of natural
            stone in one place,
            <br /> providing them with visibility, recognition, and reliable
            business connections. We bring together manufacturers, designers,
            architects, and suppliers to <br />
            create an open, transparent, and progressive environment where every
            business can showcase its products, story, and style.
          </p>
          <p className="text-center font-oswald text-[20px]">Our Mission</p>
          <p className="text-center m-[20px]">
            To provide manufacturers and designers with a genuine platform where
            stone becomes a brand and the product becomes a story. Stonemarket
            is built <br /> around this idea —
          </p>
          <p className="text-center m-[20px] italic">
            “Armenian natural stone should speak for itself — through quality,
            design, and trust.”
          </p>
        </div>

        <div className="flex flex-col gap-20 py-10">
          {projects &&
            projects.map((item) => (
              <div
                key={item.id}
                className={`flex flex-col md:flex-row items-center gap-10 max-w-7xl mx-auto px-6 ${
                  item.isReversed ? "md:flex-row-reverse" : ""
                }`}
              >
                <div className="w-full md:w-1/2">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-full h-auto rounded-lg shadow-lg object-cover"
                  />
                </div>

                <div className="w-full md:w-1/2">
                  <h2 className="text-3xl font-oswald font-bold mb-4 text-[#101920] uppercase">
                    {item.title}
                  </h2>
                  <p className="text-gray-700 leading-relaxed text-[16px]">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
        </div>
      </main>
    </>
  );
}
