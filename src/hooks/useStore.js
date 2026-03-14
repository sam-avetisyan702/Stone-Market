import { create } from 'zustand';
import { persist } from 'zustand/middleware'; // Ներմուծում ենք persist-ը

const useStore = create(
  persist(
    (set) => ({
      favorites: [],

      toggleFavorite: (product) => set((state) => {
        // Օգտագործում ենք product.text, քանի որ ID-ներ չկան
        const isFavorite = state.favorites.some((item) => item.text === product.text);

        if (isFavorite) {
          return { 
            favorites: state.favorites.filter((item) => item.text !== product.text) 
          };
        } else {
          return { 
            favorites: [...state.favorites, product] 
          };
        }
      }),
    }),
    {
      name: 'stone-market-favorites', // LocalStorage-ի բանալին (key)
    }
  )
);

export default useStore;