import { useGetDB } from "../hooks/useGetDB";

export default function ShopMain() {
  const { data: categories } = useGetDB("categories");
  const { data: products } = useGetDB("products");

  return (
    <main className="bg-[#f5f5f5] w-full">
      <div className="flex flex-wrap gap-4 p-6 justify-center">
        <h1 className="text-l font-semibold mt-[10px]">Category:</h1>
        {categories?.map((category, index) => (
          <div
            key={index}
            className="bg-white rounded-lg shadow-md p-2 cursor-pointer hover:shadow-lg transition-shadow"
          >
            <h2 className="text-l font-semibold mb-2">{category.text}</h2>
          </div>
        ))}
      </div>
    </main>
  );
}
