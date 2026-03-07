import { useGetDB } from "../hooks/useGetDB";

export default function ContactMain() {
  const { data: contacts } = useGetDB("contacts");

  return (
    <>
      <main className="bg-[#f5f5f5]">
        <p className="text-[40px] text-center font-oswald">Contacts</p>
        <div className="bg-white border-t border-gray-200 m-[20px] mb-[20px]">
          <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-5 divide-y md:divide-y-0 md:divide-x divide-gray-200 max-[800px]:grid-cols-2 max-[480px]:grid-cols-1">
            {contacts.map((contact) => (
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
      </main>
    </>
  );
}
