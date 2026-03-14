import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const useStore = create(
  persist(
    (set) => ({
      favorites: [],
      cart: [],

      toggleFavorite: (product) => set((state) => {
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

      addToCart: (product) => set((state) => {
        const cartItem = state.cart.find((item) => item.text === product.text);

        if (cartItem) {
          return {
            cart: state.cart.map((item) =>
              item.text === product.text 
                ? { ...item, quantity: item.quantity + 1 } 
                : item
            ),
          };
        } else {
          return { 
            cart: [...state.cart, { ...product, quantity: 1 }] 
          };
        }
      }),

      updateQuantity: (productText, action) => set((state) => ({
        cart: state.cart.map((item) => {
          if (item.text === productText) {
            const newQuantity = action === 'increment' ? item.quantity + 1 : item.quantity - 1;
            return { ...item, quantity: Math.max(1, newQuantity) };
          }
          return item;
        }),
      })),

      removeFromCart: (productText) => set((state) => ({
        cart: state.cart.filter((item) => item.text !== productText),
      })),

      clearCart: () => set({ cart: [] }),
    }),
    {
      name: 'stone-market-storage',
    }
  )
);

export default useStore;