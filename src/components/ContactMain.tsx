import { FC } from "react";
import { useGetDB } from "../hooks/useGetDB";

interface Contact {
  id: string;
  icon: string;
  text: string;
}

const ContactMain: FC = () => {
  const { data: contacts } = useGetDB<Contact>("contacts");

  return (
    <>
      <main className="bg-[#f5f5f5]">
        <p className="text-[40px] text-center font-oswald">Contacts</p>
        <div className="bg-white border-t border-gray-200 m-[20px] mb-[20px]">
          <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-5 divide-y md:divide-y-0 md:divide-x divide-gray-200 max-[800px]:grid-cols-2 max-[480px]:grid-cols-1">
            {contacts?.map((contact) => (
              <div
                key={contact.id}
                className="flex flex-col items-center justify-center p-8 gap-4 hover:bg-gray-50 transition-colors"
              >
                <img src={contact.icon} alt="" className="w-8 h-8" />
                <span className="text-sm font-medium text-gray-800 text-center">
                  {contact.text}
                </span>
              </div>
            ))}
          </div>
        </div>
        <div className="bg-[#101920] pt-20 pb-10 px-6 flex justify-center mt-[20px]">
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
    </>
  );
};

export default ContactMain;