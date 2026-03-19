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
          // Ստուգում ենք միայն ըստ ID-ի, որպեսզի սաղ չնշվեն
          const isFavorite = state.favorites.some(
            (item) => item.id === product.id
          );
          return {
            favorites: isFavorite
              ? state.favorites.filter((item) => item.id !== product.id)
              : [...state.favorites, product],
          };
        }),

      toggleWishlist: (product) =>
        set((state) => {
          const isInWishlist = state.wishlist.some(
            (item) => item.id === product.id
          );
          return {
            wishlist: isInWishlist
              ? state.wishlist.filter((item) => item.id !== product.id)
              : [...state.wishlist, product],
          };
        }),

      addToCart: (product) =>
        set((state) => {
          const cartItem = state.cart.find(
            (item) => item.id === product.id
          );
          if (cartItem) {
            return {
              cart: state.cart.map((item) =>
                item.id === product.id
                  ? { ...item, quantity: item.quantity + 1 }
                  : item
              ),
            };
          }
          return { cart: [...state.cart, { ...product, quantity: 1 }] };
        }),

      updateQuantity: (productId, action) =>
        set((state) => {
          const itemToUpdate = state.cart.find(
            (item) => item.id === productId
          );
          
          if (
            itemToUpdate &&
            action === "decrement" &&
            itemToUpdate.quantity === 1
          ) {
            return {
              cart: state.cart.filter((item) => item.id !== productId),
              wishlist: state.wishlist.filter((item) => item.id !== productId),
            };
          }

          return {
            cart: state.cart.map((item) => {
              if (item.id === productId) {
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

      removeFromCart: (productId) =>
        set((state) => ({
          cart: state.cart.filter((item) => item.id !== productId),
          wishlist: state.wishlist.filter((item) => item.id !== productId),
        })),

      clearCart: () => set({ cart: [], wishlist: [] }),
    }),
    {
      name: "stone-market-storage",
      partialize: (state) => ({
        favorites: state.favorites,
        wishlist: state.wishlist,
        cart: state.cart,
      }),
    }
  )
);

export default useStore;