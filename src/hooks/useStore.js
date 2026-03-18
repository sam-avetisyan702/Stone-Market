import { create } from "zustand";
import { persist } from "zustand/middleware";

const useStore = create(
  persist(
    (set) => ({
      favorites: [],
      wishlist: [],
      cart: [],

      toggleFavorite: (product) =>
        set((state) => {
          const isFavorite = state.favorites.some(
            (item) => item.text === product.text,
          );
          return {
            favorites: isFavorite
              ? state.favorites.filter((item) => item.text !== product.text)
              : [...state.favorites, product],
          };
        }),

      toggleWishlist: (product) =>
        set((state) => {
          const isInWishlist = state.wishlist.some(
            (item) => item.text === product.text,
          );
          return {
            wishlist: isInWishlist
              ? state.wishlist.filter((item) => item.text !== product.text)
              : [...state.wishlist, product],
          };
        }),

      addToCart: (product) =>
        set((state) => {
          const cartItem = state.cart.find(
            (item) => item.text === product.text,
          );
          if (cartItem) {
            return {
              cart: state.cart.map((item) =>
                item.text === product.text
                  ? { ...item, quantity: item.quantity + 1 }
                  : item,
              ),
            };
          }
          return { cart: [...state.cart, { ...product, quantity: 1 }] };
        }),

      updateQuantity: (productText, action) =>
        set((state) => {
          const itemToUpdate = state.cart.find(
            (item) => item.text === productText,
          );
          if (
            itemToUpdate &&
            action === "decrement" &&
            itemToUpdate.quantity === 1
          ) {
            return {
              cart: state.cart.filter((item) => item.text !== productText),
              wishlist: state.wishlist.filter(
                (item) => item.text !== productText,
              ),
            };
          }

          return {
            cart: state.cart.map((item) => {
              if (item.text === productText) {
                const newQuantity =
                  action === "increment"
                    ? item.quantity + 1
                    : item.quantity - 1;
                return { ...item, quantity: Math.max(1, newQuantity) };
              }
              return item;
            }),
          };
        }),

      removeFromCart: (productText) =>
        set((state) => ({
          cart: state.cart.filter((item) => item.text !== productText),
          wishlist: state.wishlist.filter((item) => item.text !== productText),
        })),

      clearCart: () => set({ cart: [], wishlist: [] }),
    }),
    { name: "stone-market-storage" },
  ),
  { 
      name: "stone-market-storage",
      partialize: (state) => ({ 
        favorites: state.favorites, 
        wishlist: state.wishlist, 
        cart: state.cart 
      }),
    },
);

export default useStore;
