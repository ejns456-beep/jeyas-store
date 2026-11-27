import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface CartItem {
  productId: string;
  variantId: string;
  name: string;
  variantLabel: string;
  price: number;
  image: string;
  quantity: number;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email?: string;
  whatsappNumber?: string;
  address?: string;
  city?: string;
  pincode?: string;
  latitude?: number;
  longitude?: number;
}

export interface BannerSlide {
  id: string;
  mediaUrl: string;
  mediaType: 'image' | 'video';
  title?: string;
  subtitle?: string;
  productId?: string;
  linkUrl?: string;
}

export interface SiteSettings {
  siteName: string;
  siteNameTa?: string;
  tagline: string;
  logo?: string;
  bannerImage?: string;
  bannerTitle?: string;
  bannerSubtitle?: string;
  aboutText?: string;
  phone?: string;
  whatsappNumber?: string;
  email?: string;
  address?: string;
  deliveryCharge: number;
  freeDeliveryMin: number;
  minOrderAmount: number;
  deliveryPerKm?: number;
  storeLatitude?: number | null;
  storeLongitude?: number | null;
  razorpayKeyId?: string;
  primaryColor?: string;
  announcement?: string;
  instagram?: string;
  facebook?: string;
  youtube?: string;
  heroImages?: BannerSlide[];
}

interface AppState {
  // Cart
  cart: CartItem[];
  isCartOpen: boolean;
  addToCart: (item: CartItem) => void;
  removeFromCart: (variantId: string) => void;
  updateQuantity: (variantId: string, quantity: number) => void;
  clearCart: () => void;
  openCart: () => void;
  closeCart: () => void;
  getCartTotal: () => number;
  getCartCount: () => number;

  // Favorites
  favorites: string[]; // product IDs
  toggleFavorite: (productId: string) => void;
  isFavorite: (productId: string) => boolean;

  // Customer
  customer: Customer | null;
  setCustomer: (customer: Customer | null) => void;

  // Settings
  settings: SiteSettings;
  setSettings: (settings: Partial<SiteSettings>) => void;
}

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      // Cart
      cart: [],
      isCartOpen: false,
      addToCart: (item) => {
        const { cart } = get();
        const existingIndex = cart.findIndex((i) => i.variantId === item.variantId);
        if (existingIndex > -1) {
          const newCart = [...cart];
          newCart[existingIndex].quantity += item.quantity;
          set({ cart: newCart, isCartOpen: true });
        } else {
          set({ cart: [...cart, item], isCartOpen: true });
        }
      },
      removeFromCart: (variantId) => {
        set({ cart: get().cart.filter((i) => i.variantId !== variantId) });
      },
      updateQuantity: (variantId, quantity) => {
        if (quantity <= 0) {
          get().removeFromCart(variantId);
          return;
        }
        set({
          cart: get().cart.map((i) =>
            i.variantId === variantId ? { ...i, quantity } : i
          ),
        });
      },
      clearCart: () => set({ cart: [] }),
      openCart: () => set({ isCartOpen: true }),
      closeCart: () => set({ isCartOpen: false }),
      getCartTotal: () => {
        return get().cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
      },
      getCartCount: () => {
        return get().cart.reduce((sum, item) => sum + item.quantity, 0);
      },

      // Favorites
      favorites: [],
      toggleFavorite: (productId) => {
        const { favorites } = get();
        if (favorites.includes(productId)) {
          set({ favorites: favorites.filter((id) => id !== productId) });
        } else {
          set({ favorites: [...favorites, productId] });
        }
      },
      isFavorite: (productId) => {
        return get().favorites.includes(productId);
      },

      // Customer
      customer: null,
      setCustomer: (customer) => set({ customer }),

      // Settings default
      settings: {
        siteName: "Jaya's Homemade Food and Masalas",
        siteNameTa: "ஜெயாவின் கைவண்ண உணவுகள் மற்றும் மசாலாக்கள்",
        tagline: "Pure Homemade Goodness ❤️",
        deliveryCharge: 40,
        freeDeliveryMin: 500,
        minOrderAmount: 100,
        deliveryPerKm: 10,
        storeLatitude: null,
        storeLongitude: null,
        primaryColor: '#D97706',
        announcement: '🌿 100% தூய கைமுறை தயாரிப்பு! புதிய ஆர்டர்களுக்கு உடனே டெலிவரி!',
      },
      setSettings: (newSettings) =>
        set({ settings: { ...get().settings, ...newSettings } }),
    }),
    {
      name: 'jayas-store-storage',
      partialize: (state) => ({
        cart: state.cart,
        favorites: state.favorites,
        customer: state.customer,
      }),
    }
  )
);
