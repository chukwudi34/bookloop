"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  INITIAL_BOOKS,
  INITIAL_CONVERSATIONS,
  INITIAL_DONATIONS,
  INITIAL_EXCHANGES,
  INITIAL_MY_BOOKS,
  INITIAL_NOTIFICATIONS,
  INITIAL_ORDERS,
  INITIAL_SELLERS,
  INITIAL_USER,
} from "@/data/mock/bookloop-data";
import {
  API_CONFIGURED,
  ApiError,
  DEMO_DATA_ENABLED,
  api,
  baseAmount,
  getToken,
  mapConversation,
  mapDonation,
  mapExchange,
  mapListing,
  mapNotification,
  mapOrder,
  mapUser,
  setToken,
  toKobo,
  type ApiListing,
} from "@/lib/api";
import { avatarUrl, coverUrl } from "@/lib/images";
import type {
  AppNotification,
  BookListing,
  CartItem,
  ChildProfile,
  ClassLevel,
  Conversation,
  DonationRecord,
  ExchangeOffer,
  NigerianCity,
  OrderRecord,
  Seller,
  UserProfile,
} from "@/types";

export interface ToastItem {
  id: string;
  message: string;
  type?: "success" | "error" | "info";
}

export type ApiStatus = "connecting" | "live" | "demo" | "offline";

interface BookLoopState {
  books: BookListing[];
  myBooks: BookListing[];
  sellers: Seller[];
  user: UserProfile;
  isAuthenticated: boolean;
  cart: CartItem[];
  wishlistIds: string[];
  recentSearches: string[];
  conversations: Conversation[];
  notifications: AppNotification[];
  exchanges: ExchangeOffer[];
  donations: DonationRecord[];
  orders: OrderRecord[];
  lastOrderId: string | null;
  notificationPrefs: {
    messages: boolean;
    offers: boolean;
    orders: boolean;
    wishlistMatches: boolean;
    reuseReminders: boolean;
  };
}

const GUEST_USER: UserProfile = {
  ...INITIAL_USER,
  id: "guest",
  fullName: "Guest",
  handle: "@guest",
  email: "",
  phone: "",
  avatar: avatarUrl(),
  children: [],
  walletBalance: 0,
};

const EMPTY_STATE: BookLoopState = {
  books: [],
  myBooks: [],
  sellers: [],
  user: GUEST_USER,
  isAuthenticated: false,
  cart: [],
  wishlistIds: [],
  recentSearches: [],
  conversations: [],
  notifications: [],
  exchanges: [],
  donations: [],
  orders: [],
  lastOrderId: null,
  notificationPrefs: {
    messages: true,
    offers: true,
    orders: true,
    wishlistMatches: true,
    reuseReminders: true,
  },
};

const DEFAULT_STATE: BookLoopState = {
  books: INITIAL_BOOKS,
  myBooks: INITIAL_MY_BOOKS,
  sellers: INITIAL_SELLERS,
  user: INITIAL_USER,
  isAuthenticated: true,
  cart: [
    { bookId: "book-math-p5", quantity: 1 },
    { bookId: "book-eng-p5", quantity: 1 },
  ],
  wishlistIds: ["book-math-p5", "book-sci-p5"],
  recentSearches: ["Mathematics Primary 5", "Greenwood Primary School", "JSS 1 English"],
  conversations: INITIAL_CONVERSATIONS,
  notifications: INITIAL_NOTIFICATIONS,
  exchanges: INITIAL_EXCHANGES,
  donations: INITIAL_DONATIONS,
  orders: INITIAL_ORDERS,
  lastOrderId: "ord-001",
  notificationPrefs: {
    messages: true,
    offers: true,
    orders: true,
    wishlistMatches: true,
    reuseReminders: true,
  },
};

const STORAGE_KEY = "bookloop_pwa_state_v1";
const RECENT_SEARCH_KEY = "bookloop_recent_searches";
const USE_DEMO = DEMO_DATA_ENABLED || !API_CONFIGURED;

interface BookLoopContextValue extends BookLoopState {
  hydrated: boolean;
  toasts: ToastItem[];
  apiStatus: ApiStatus;
  loadError: string | null;
  reload: () => void;
  showToast: (message: string, type?: ToastItem["type"]) => void;
  dismissToast: (id: string) => void;
  getSeller: (sellerId: string) => Seller;
  getBookById: (bookId: string) => BookListing | undefined;
  toggleWishlist: (bookId: string) => void;
  addToCart: (bookId: string, qty?: number) => void;
  updateCartQuantity: (bookId: string, quantity: number) => void;
  removeFromCart: (bookId: string) => void;
  clearCart: () => void;
  addRecentSearch: (query: string) => void;
  clearRecentSearches: () => void;
  publishListing: (
    listing: Omit<BookListing, "id" | "createdAt" | "sellerId" | "rating" | "reviewCount">
  ) => Promise<BookListing | null>;
  updateMyBookStatus: (bookId: string, status: BookListing["status"]) => void;
  relistMyBook: (bookId: string) => void;
  reserveBook: (bookId: string) => void;
  sendMessage: (conversationId: string, text: string, offerAmount?: number) => void;
  startConversation: (sellerId: string, bookId: string) => Promise<string | null>;
  markConversationRead: (conversationId: string) => void;
  markNotificationRead: (notifId: string) => void;
  markAllNotificationsRead: () => void;
  placeOrder: (params: {
    deliveryOption: OrderRecord["deliveryOption"];
    deliveryAddress: string;
    paymentMethod: OrderRecord["paymentMethod"];
    discount: number;
  }) => Promise<OrderRecord | null>;
  payForOrder: (orderId: string) => Promise<string | null>;
  confirmPayment: (reference: string) => Promise<boolean>;
  sendExchangeOffer: (
    offer: Omit<ExchangeOffer, "id" | "createdAt" | "status" | "direction">
  ) => void;
  respondExchangeOffer: (offerId: string, status: ExchangeOffer["status"]) => void;
  requestDonation: (book: BookListing) => void;
  updateUserProfile: (patch: Partial<UserProfile>) => void;
  addChildProfile: (child: Omit<ChildProfile, "id">) => void;
  removeChildProfile: (childId: string) => void;
  updateNotificationPrefs: (patch: Partial<BookLoopState["notificationPrefs"]>) => void;
  setAuthenticated: (value: boolean) => void;
  signIn: (email: string, password: string) => Promise<boolean>;
  signUp: (payload: {
    name: string;
    email: string;
    phone?: string;
    password: string;
    passwordConfirmation: string;
  }) => Promise<boolean>;
  verifyEmailCode: (code: string) => Promise<boolean>;
  resendVerificationEmail: () => Promise<boolean>;
  requestPasswordReset: (email: string) => Promise<boolean>;
  resetPassword: (payload: {
    token: string;
    email: string;
    password: string;
    passwordConfirmation: string;
  }) => Promise<boolean>;
  confirmBookReceived: (orderId: string, code: string) => Promise<boolean>;
  signOut: () => Promise<void>;
  resetDemoState: () => void;
}

const BookLoopContext = createContext<BookLoopContextValue | null>(null);

function uniqueSellers(listings: BookListing[]): Seller[] {
  const map = new Map<string, Seller>();
  listings.forEach((listing) => {
    const seller = INITIAL_SELLERS.find((s) => s.id === listing.sellerId);
    if (seller && !map.has(seller.id)) map.set(seller.id, seller);
  });
  return [...map.values()];
}

export function BookLoopProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<BookLoopState>(
    USE_DEMO ? DEFAULT_STATE : EMPTY_STATE
  );
  const [hydrated, setHydrated] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [apiStatus, setApiStatus] = useState<ApiStatus>(
    USE_DEMO ? "demo" : "connecting"
  );
  const [loadError, setLoadError] = useState<string | null>(null);
  const bootstrapping = useRef(false);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (message: string, type: ToastItem["type"] = "success") => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-2), { id, message, type }]);
      setTimeout(() => {
        dismissToast(id);
      }, 3200);
    },
    [dismissToast]
  );

  const notifyError = useCallback(
    (error: unknown, fallback = "Something went wrong") => {
      if (error instanceof ApiError) {
        const firstError = Object.values(error.errors)[0]?.[0];
        showToast(firstError ?? error.message, "error");
        if (error.status === 0) setApiStatus("offline");
      } else {
        showToast(fallback, "error");
      }
    },
    [showToast]
  );

  const hydrateDemo = useCallback(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      const recent = window.localStorage.getItem(RECENT_SEARCH_KEY);

      if (raw) {
        const parsed = JSON.parse(raw) as Partial<BookLoopState>;
        setState((prev) => ({
          ...prev,
          ...parsed,
          user: parsed.user ? { ...prev.user, ...parsed.user } : prev.user,
        }));
      }

      if (recent) {
        setState((prev) => ({ ...prev, recentSearches: JSON.parse(recent) }));
      }
    } catch {
      // ignore invalid storage
    } finally {
      setApiStatus("demo");
      setHydrated(true);
    }
  }, []);

  const bootstrap = useCallback(async () => {
    if (USE_DEMO) {
      hydrateDemo();
      return;
    }

    if (bootstrapping.current) return;
    bootstrapping.current = true;

    try {
      const listingsResponse = await api.listings.index();
      const books = listingsResponse.data.map(mapListing);

      const publicState: Partial<BookLoopState> = {
        books,
        sellers: uniqueSellers(books),
      };

      const recent = window.localStorage.getItem(RECENT_SEARCH_KEY);
      const recentSearches = recent ? (JSON.parse(recent) as string[]) : [];

      const token = getToken();

      if (!token) {
        setState({
          ...EMPTY_STATE,
          ...publicState,
          recentSearches,
        });
        setApiStatus("live");
        setHydrated(true);
        return;
      }

      const [
        me,
        cart,
        wishlist,
        convos,
        notifications,
        exchanges,
        donations,
        orders,
        myBooks,
        myListings,
        prefs,
      ] = await Promise.all([
        api.auth.me(),
        api.cart.index(),
        api.wishlist.index(),
        api.conversations.index(),
        api.notifications.index(),
        api.exchanges.index(),
        api.donations.index(),
        api.orders.index(),
        api.myBooks.index(),
        api.listings.mine(),
        api.notifications.preferences(),
      ]);

      const cartBooks = cart.data.items.map((item) => mapListing(item.listing));
      const wishlistBooks = wishlist.data.map(mapListing);

      const detailedConversations = await Promise.all(
        convos.data.map(async (conversation) => {
          try {
            const detail = await api.conversations.show(String(conversation.id));
            return mapConversation(detail.data);
          } catch {
            return mapConversation(conversation);
          }
        })
      );

      const ownId = String(me.data.id);

      // The marketplace must never show the signed-in seller their own listings;
      // those stay in myBooks (Library) where they can be managed instead.
      const allBooks = dedupe([
        ...books,
        ...cartBooks,
        ...wishlistBooks,
        ...myBooks.data
          .map((book) => (book.listing ? mapListing(book.listing) : null))
          .filter((b): b is BookListing => b !== null),
      ]).filter((book) => book.sellerId !== ownId);

      const ownListings = myListings.data.map(mapListing);

      const myOwnedBooks = myBooks.data.map((book) =>
          book.listing
            ? mapListing(book.listing)
            : ({
                id: String(book.id),
                title: book.title,
                author: "",
                publisher: "",
                edition: "",
                isbn: "",
                classLevel: (book.class_level as ClassLevel) ?? "Primary 5",
                subject: "Mathematics",
                school: "",
                location: (me.data.city as NigerianCity) ?? "Ijebu Ode",
                condition: "Used",
                conditionDetail: "Good Condition",
                listingMode: "Sale",
                price: 0,
                originalPrice: 0,
                rating: 0,
                reviewCount: 0,
                coverImage: coverUrl(book.cover_image_url),
                gallery: book.cover_image_url ? [book.cover_image_url] : [coverUrl()],
                description: "",
                sellerId: String(me.data.id),
                status: "Ready to Reuse",
                createdAt: (book.acquired_at ?? "").slice(0, 10),
              } satisfies BookListing)
        );

      setState({
        ...EMPTY_STATE,
        books: allBooks,
        // Sellers of own listings are kept so seller cards still resolve on
        // listings opened from the Library.
        sellers: uniqueSellers(dedupe([...allBooks, ...ownListings])),
        myBooks: dedupe([...ownListings, ...myOwnedBooks]),
        user: mapUser(me.data),
        isAuthenticated: true,
        cart: cart.data.items.map((item) => ({
          bookId: item.listing_id,
          quantity: item.quantity,
        })),
        wishlistIds: wishlistBooks.map((book) => book.id),
        recentSearches,
        conversations: detailedConversations,
        notifications: notifications.data.items.map(mapNotification),
        exchanges: exchanges.data.map(mapExchange),
        donations: donations.data.map(mapDonation),
        orders: orders.data.map(mapOrder),
        lastOrderId: orders.data[0] ? String(orders.data[0].id) : null,
        notificationPrefs: {
          messages: prefs.data.messages ?? true,
          offers: prefs.data.offers ?? true,
          orders: prefs.data.orders ?? true,
          wishlistMatches: prefs.data.wishlist_matches ?? true,
          reuseReminders: prefs.data.reuse_reminders ?? true,
        },
      });

      setApiStatus("live");
    } catch (error) {
      if (error instanceof ApiError && error.status === 0) {
        setApiStatus("offline");
        setLoadError(error.message);
      } else if (error instanceof ApiError && error.status === 401) {
        setToken(null);
        setApiStatus("live");
        const listingsResponse = await api.listings.index().catch(() => null);
        setState({
          ...EMPTY_STATE,
          books: listingsResponse?.data.map(mapListing) ?? [],
        });
      } else {
        setLoadError(
          error instanceof Error ? error.message : "Unable to load BookLoop data."
        );
        setApiStatus("offline");
      }
    } finally {
      bootstrapping.current = false;
      setHydrated(true);
    }
  }, [hydrateDemo]);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      void bootstrap();
    }, 0);

    return () => window.clearTimeout(timeout);
  }, [bootstrap]);

  const reload = useCallback(() => {
    setLoadError(null);
    setHydrated(false);
    void bootstrap();
  }, [bootstrap]);

  useEffect(() => {
    if (!USE_DEMO || !hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }, [state, hydrated]);

  const requireAuth = useCallback((): boolean => {
    if (!state.isAuthenticated) {
      showToast("Please sign in to continue", "error");
      return false;
    }
    return true;
  }, [state.isAuthenticated, showToast]);

  const getSeller = useCallback(
    (sellerId: string) =>
      state.sellers.find((s) => s.id === sellerId) ??
      state.sellers[0] ??
      {
        id: sellerId,
        name: "BookLoop Seller",
        handle: "@bookloop",
        avatar: avatarUrl(),
        memberSince: "2026",
        verified: false,
        rating: 0,
        reviewCount: 0,
        location: "Ijebu Ode",
        school: "",
        responseTime: "Active today",
      },
    [state.sellers]
  );

  const getBookById = useCallback(
    (bookId: string) =>
      state.books.find((b) => b.id === bookId) ??
      state.myBooks.find((b) => b.id === bookId),
    [state.books, state.myBooks]
  );

  const toggleWishlist = useCallback(
    (bookId: string) => {
      if (!requireAuth()) return;
      const exists = state.wishlistIds.includes(bookId);

      setState((prev) => ({
        ...prev,
        wishlistIds: exists
          ? prev.wishlistIds.filter((id) => id !== bookId)
          : [bookId, ...prev.wishlistIds],
      }));

      if (USE_DEMO) {
        showToast(exists ? "Removed from saved books" : "Saved to wishlist");
        return;
      }

      const call = exists ? api.wishlist.remove(bookId) : api.wishlist.add(bookId);
      call
        .then(() => showToast(exists ? "Removed from saved books" : "Saved to wishlist"))
        .catch((error) => {
          setState((prev) => ({
            ...prev,
            wishlistIds: exists
              ? [bookId, ...prev.wishlistIds]
              : prev.wishlistIds.filter((id) => id !== bookId),
          }));
          notifyError(error, "Could not update your wishlist");
        });
    },
    [notifyError, requireAuth, showToast, state.wishlistIds]
  );

  const addToCart = useCallback(
    (bookId: string, qty = 1) => {
      if (!requireAuth()) return;

      setState((prev) => {
        const existing = prev.cart.find((item) => item.bookId === bookId);
        return {
          ...prev,
          cart: existing
            ? prev.cart.map((item) =>
                item.bookId === bookId
                  ? { ...item, quantity: item.quantity + qty }
                  : item
              )
            : [...prev.cart, { bookId, quantity: qty }],
        };
      });

      if (USE_DEMO) {
        showToast("Added to My Cart");
        return;
      }

      api.cart
        .add(bookId, qty)
        .then((response) => {
          setState((prev) => ({
            ...prev,
            cart: response.data.items.map((item) => ({
              bookId: item.listing_id,
              quantity: item.quantity,
            })),
          }));
          showToast("Added to My Cart");
        })
        .catch((error) => {
          setState((prev) => ({ ...prev, cart: prev.cart }));
          notifyError(error, "Could not add this book to your cart");
        });
    },
    [notifyError, requireAuth, showToast]
  );

  const updateCartQuantity = useCallback(
    (bookId: string, quantity: number) => {
      setState((prev) => ({
        ...prev,
        cart:
          quantity <= 0
            ? prev.cart.filter((i) => i.bookId !== bookId)
            : prev.cart.map((i) => (i.bookId === bookId ? { ...i, quantity } : i)),
      }));

      if (USE_DEMO) return;

      api.cart
        .update(bookId, Math.max(0, quantity))
        .then((response) => {
          setState((prev) => ({
            ...prev,
            cart: response.data.items.map((item) => ({
              bookId: item.listing_id,
              quantity: item.quantity,
            })),
          }));
        })
        .catch((error) => notifyError(error, "Could not update the quantity"));
    },
    [notifyError]
  );

  const removeFromCart = useCallback(
    (bookId: string) => {
      setState((prev) => ({
        ...prev,
        cart: prev.cart.filter((i) => i.bookId !== bookId),
      }));

      if (USE_DEMO) {
        showToast("Removed item from cart", "info");
        return;
      }

      api.cart
        .remove(bookId)
        .then((response) => {
          setState((prev) => ({
            ...prev,
            cart: response.data.items.map((item) => ({
              bookId: item.listing_id,
              quantity: item.quantity,
            })),
          }));
          showToast("Removed item from cart", "info");
        })
        .catch((error) => notifyError(error, "Could not remove the item"));
    },
    [notifyError, showToast]
  );

  const clearCart = useCallback(() => {
    setState((prev) => ({ ...prev, cart: [] }));
    if (!USE_DEMO) void api.cart.clear().catch(() => undefined);
  }, []);

  const addRecentSearch = useCallback((query: string) => {
    const clean = query.trim();
    if (!clean) return;

    setState((prev) => {
      const recentSearches = [
        clean,
        ...prev.recentSearches.filter((q) => q.toLowerCase() !== clean.toLowerCase()),
      ].slice(0, 6);
      try {
        window.localStorage.setItem(RECENT_SEARCH_KEY, JSON.stringify(recentSearches));
      } catch {
        // ignore
      }
      return { ...prev, recentSearches };
    });
  }, []);

  const clearRecentSearches = useCallback(() => {
    setState((prev) => ({ ...prev, recentSearches: [] }));
    try {
      window.localStorage.removeItem(RECENT_SEARCH_KEY);
    } catch {
      // ignore
    }
  }, []);

  const publishListing = useCallback(
    async (
      listing: Omit<BookListing, "id" | "createdAt" | "sellerId" | "rating" | "reviewCount">
    ): Promise<BookListing | null> => {
      if (!requireAuth()) return null;

      if (USE_DEMO) {
        const created: BookListing = {
          ...listing,
          id: `book-${Date.now()}`,
          sellerId: state.user.id,
          rating: 5,
          reviewCount: 1,
          createdAt: new Date().toISOString().slice(0, 10),
        };
        setState((prev) => ({
          ...prev,
          myBooks: [created, ...prev.myBooks],
        }));
        showToast("Textbook listing published!");
        return created;
      }

      try {
        const response = await api.listings.create({
          title: listing.title,
          author: listing.author,
          publisher: listing.publisher,
          edition: listing.edition,
          isbn: listing.isbn,
          class_level: listing.classLevel,
          subject: listing.subject,
          school: listing.school,
          city: listing.location,
          condition: listing.condition,
          condition_detail: listing.conditionDetail,
          listing_mode: listing.listingMode.toLowerCase(),
          price_kobo: toKobo(listing.price),
          original_price_kobo: toKobo(listing.originalPrice),
          description: listing.description,
        });

        const created = mapListing(response.data);
        setState((prev) => ({
          ...prev,
          myBooks: [created, ...prev.myBooks],
        }));
        showToast("Textbook listing published!");
        return created;
      } catch (error) {
        notifyError(error, "Could not publish your listing");
        return null;
      }
    },
    [notifyError, requireAuth, showToast, state.user.id]
  );

  const updateMyBookStatus = useCallback(
    (bookId: string, status: BookListing["status"]) => {
      setState((prev) => ({
        ...prev,
        myBooks: prev.myBooks.map((b) => (b.id === bookId ? { ...b, status } : b)),
        books: prev.books.map((b) => (b.id === bookId ? { ...b, status } : b)),
      }));

      if (USE_DEMO) {
        showToast(`Book marked as ${status}`);
        return;
      }

      const apiStatusValue =
        status === "Ready to Reuse"
          ? "ready_to_reuse"
          : status === "Sold"
          ? "sold"
          : "active";

      api.myBooks
        .update(bookId, apiStatusValue)
        .then(() => showToast(`Book marked as ${status}`))
        .catch((error) => notifyError(error, "Could not update this book"));
    },
    [notifyError, showToast]
  );

  const relistMyBook = useCallback(
    (bookId: string) => {
      setState((prev) => ({
        ...prev,
        myBooks: prev.myBooks.map((b) =>
          b.id === bookId ? { ...b, status: "Available" } : b
        ),
      }));

      if (USE_DEMO) {
        showToast("Book relisted as Active");
        return;
      }

      api.listings
        .activate(bookId)
        .then(() => showToast("Book relisted as Active"))
        .catch((error) => notifyError(error, "Could not relist this book"));
    },
    [notifyError, showToast]
  );

  const reserveBook = useCallback(
    (bookId: string) => {
      setState((prev) => ({
        ...prev,
        books: prev.books.map((b) =>
          b.id === bookId ? { ...b, status: "Reserved" } : b
        ),
      }));

      if (USE_DEMO) {
        showToast("Book reserved for 24 hours!");
        return;
      }

      api.listings
        .reserve(bookId)
        .then(() => showToast("Book reserved for 24 hours!"))
        .catch((error) => notifyError(error, "Could not reserve this book"));
    },
    [notifyError, showToast]
  );

  const sendMessage = useCallback(
    (conversationId: string, text: string, offerAmount?: number) => {
      const clean = text.trim();
      if (!clean || !requireAuth()) return;

      const nowLabel = new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });

      setState((prev) => ({
        ...prev,
        conversations: prev.conversations.map((conv) =>
          conv.id === conversationId
            ? {
                ...conv,
                lastMessageAt: nowLabel,
                messages: [
                  ...conv.messages,
                  {
                    id: `msg-${Date.now()}`,
                    sender: "me",
                    text: clean,
                    timestamp: nowLabel,
                    offerAmount,
                  },
                ],
              }
            : conv
        ),
      }));

      if (USE_DEMO) return;

      api.conversations
        .sendMessage(conversationId, clean, offerAmount ? toKobo(offerAmount) : undefined)
        .catch((error) => notifyError(error, "Message failed to send"));
    },
    [notifyError, requireAuth]
  );

  const startConversation = useCallback(
    async (sellerId: string, bookId: string): Promise<string | null> => {
      if (!requireAuth()) return null;

      if (USE_DEMO) {
        const existing = state.conversations.find(
          (c) => c.sellerId === sellerId && c.bookId === bookId
        );
        if (existing) return existing.id;
        const newId = `conv-${Date.now()}`;
        setState((prev) => ({
          ...prev,
          conversations: [
            {
              id: newId,
              sellerId,
              bookId,
              unreadCount: 0,
              lastMessageAt: "Just now",
              messages: [],
            },
            ...prev.conversations,
          ],
        }));
        return newId;
      }

      try {
        const response = await api.conversations.start(bookId);
        const conversation = mapConversation(response.data);
        setState((prev) =>
          prev.conversations.some((c) => c.id === conversation.id)
            ? prev
            : { ...prev, conversations: [conversation, ...prev.conversations] }
        );
        return conversation.id;
      } catch (error) {
        notifyError(error, "Could not start the conversation");
        return null;
      }
    },
    [notifyError, requireAuth, state.conversations]
  );

  const markConversationRead = useCallback((conversationId: string) => {
    setState((prev) => ({
      ...prev,
      conversations: prev.conversations.map((c) =>
        c.id === conversationId ? { ...c, unreadCount: 0 } : c
      ),
    }));
    if (!USE_DEMO) void api.conversations.markRead(conversationId).catch(() => undefined);
  }, []);

  const markNotificationRead = useCallback((notifId: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.id === notifId ? { ...n, read: true } : n
      ),
    }));
    if (!USE_DEMO) void api.notifications.markRead(notifId).catch(() => undefined);
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
    if (!USE_DEMO) void api.notifications.markAllRead().catch(() => undefined);
    showToast("All notifications marked as read", "info");
  }, [showToast]);

  const placeOrder = useCallback(
    async ({
      deliveryOption,
      deliveryAddress,
      paymentMethod,
      discount,
    }: {
      deliveryOption: OrderRecord["deliveryOption"];
      deliveryAddress: string;
      paymentMethod: OrderRecord["paymentMethod"];
      discount: number;
    }): Promise<OrderRecord | null> => {
      if (!requireAuth()) return null;

      if (USE_DEMO) {
        const items = state.cart
          .map((item) => {
            const book = getBookById(item.bookId);
            return book
              ? {
                  bookId: book.id,
                  title: book.title,
                  coverImage: book.coverImage,
                  price: book.price,
                  quantity: item.quantity,
                }
              : null;
          })
          .filter((x): x is NonNullable<typeof x> => x !== null);

        const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
        const deliveryFee =
          deliveryOption === "home" ? 1000 : deliveryOption === "community" ? 300 : 500;

        const newOrder: OrderRecord = {
          id: `ord-${Date.now()}`,
          reference: `BL-${new Date().toISOString().slice(0, 10).replace(/-/g, "")}-${String(
            state.orders.length + 1
          ).padStart(3, "0")}`,
          items,
          subtotal,
          deliveryFee,
          discount,
          total: Math.max(0, subtotal + deliveryFee - discount),
          deliveryOption,
          deliveryAddress,
          paymentMethod,
          status: "Pending",
          createdAt: new Date().toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
          }),
        };

        setState((prev) => ({
          ...prev,
          orders: [newOrder, ...prev.orders],
          lastOrderId: newOrder.id,
        }));
        return newOrder;
      }

      try {
        const response = await api.orders.create({
          delivery_option: deliveryOption,
          delivery_address: deliveryAddress,
          payment_method: paymentMethod,
          discount_kobo: toKobo(discount),
        });

        const order = mapOrder(response.data);
        setState((prev) => ({
          ...prev,
          orders: [order, ...prev.orders],
          lastOrderId: order.id,
          cart: [],
        }));
        return order;
      } catch (error) {
        notifyError(error, "Could not place your order");
        return null;
      }
    },
    [getBookById, notifyError, requireAuth, state.cart, state.orders.length]
  );

  const payForOrder = useCallback(
    async (orderId: string): Promise<string | null> => {
      try {
        const response = await api.payments.initialize(Number(orderId));
        return response.data.authorization_url;
      } catch (error) {
        notifyError(error, "Could not start the Paystack checkout");
        return null;
      }
    },
    [notifyError]
  );

  const confirmPayment = useCallback(
    async (reference: string): Promise<boolean> => {
      try {
        const response = await api.payments.verify(reference);
        const order = mapOrder(response.data);
        setState((prev) => ({
          ...prev,
          orders: prev.orders.map((o) => (o.id === order.id ? order : o)),
          lastOrderId: order.id,
        }));
        return true;
      } catch (error) {
        notifyError(error, "We could not verify your payment");
        return false;
      }
    },
    [notifyError]
  );

  const sendExchangeOffer = useCallback(
    (offer: Omit<ExchangeOffer, "id" | "createdAt" | "status" | "direction">) => {
      if (!requireAuth()) return;

      if (USE_DEMO) {
        setState((prev) => ({
          ...prev,
          exchanges: [
            {
              ...offer,
              id: `ex-${Date.now()}`,
              direction: "outgoing",
              status: "Pending",
              createdAt: "Just now",
            },
            ...prev.exchanges,
          ],
        }));
        showToast("Exchange offer sent!");
        return;
      }

      api.exchanges
        .create({
          offered_listing_id: offer.offeredBookId,
          wanted_listing_id: offer.wantedBookId,
          cash_adjustment_kobo: toKobo(offer.cashAdjustment),
        })
        .then((response) => {
          setState((prev) => ({
            ...prev,
            exchanges: [mapExchange(response.data), ...prev.exchanges],
          }));
          showToast("Exchange offer sent!");
        })
        .catch((error) => notifyError(error, "Could not send the exchange offer"));
    },
    [notifyError, requireAuth, showToast]
  );

  const respondExchangeOffer = useCallback(
    (offerId: string, status: ExchangeOffer["status"]) => {
      setState((prev) => ({
        ...prev,
        exchanges: prev.exchanges.map((e) =>
          e.id === offerId ? { ...e, status } : e
        ),
      }));

      if (USE_DEMO) {
        showToast(`Exchange offer ${status.toLowerCase()}`);
        return;
      }

      if (status !== "Accepted" && status !== "Declined") return;

      api.exchanges
        .respond(offerId, status.toLowerCase() as "accepted" | "declined")
        .then(() => showToast(`Exchange offer ${status.toLowerCase()}`))
        .catch((error) => notifyError(error, "Could not respond to the offer"));
    },
    [notifyError, showToast]
  );

  const requestDonation = useCallback(
    (book: BookListing) => {
      if (!requireAuth()) return;

      if (USE_DEMO) {
        const seller = getSeller(book.sellerId);
        setState((prev) => ({
          ...prev,
          donations: [
            {
              id: `don-${Date.now()}`,
              bookId: book.id,
              bookTitle: book.title,
              bookCover: book.coverImage,
              classLevel: book.classLevel,
              recipientOrDonor: seller.name,
              school: book.school,
              status: "Requested",
              date: new Date().toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
              }),
            },
            ...prev.donations,
          ],
        }));
        showToast("Donation request submitted!");
        return;
      }

      api.donations
        .create(book.id)
        .then((response) => {
          setState((prev) => ({
            ...prev,
            donations: [mapDonation(response.data), ...prev.donations],
          }));
          showToast("Donation request submitted!");
        })
        .catch((error) => notifyError(error, "Could not request this donation"));
    },
    [getSeller, notifyError, requireAuth, showToast]
  );

  const updateUserProfile = useCallback(
    (patch: Partial<UserProfile>) => {
      setState((prev) => ({ ...prev, user: { ...prev.user, ...patch } }));
      showToast("Profile updated");

      if (USE_DEMO || !state.isAuthenticated) return;

      api.profile
        .update({
          name: patch.fullName,
          phone: patch.phone,
          city: patch.location,
          handle: patch.handle,
        })
        .catch((error) => notifyError(error, "Could not save your profile"));
    },
    [notifyError, showToast, state.isAuthenticated]
  );

  const addChildProfile = useCallback(
    (child: Omit<ChildProfile, "id">) => {
      const optimistic: ChildProfile = { ...child, id: `child-${Date.now()}` };
      setState((prev) => ({
        ...prev,
        user: { ...prev.user, children: [...prev.user.children, optimistic] },
      }));

      if (USE_DEMO) {
        showToast(`Added ${child.name} (${child.classLevel})`);
        return;
      }

      api.children
        .create({ name: child.name })
        .then((response) => {
          setState((prev) => ({
            ...prev,
            user: {
              ...prev.user,
              children: prev.user.children.map((c) =>
                c.id === optimistic.id
                  ? {
                      ...c,
                      id: String(response.data.id),
                      school: response.data.school ?? c.school,
                      classLevel:
                        (response.data.class_level as ClassLevel) ?? c.classLevel,
                      session: response.data.session ?? c.session,
                    }
                  : c
              ),
            },
          }));
          showToast(`Added ${child.name} (${child.classLevel})`);
        })
        .catch((error) => notifyError(error, "Could not add this child"));
    },
    [notifyError, showToast]
  );

  const removeChildProfile = useCallback(
    (childId: string) => {
      setState((prev) => ({
        ...prev,
        user: {
          ...prev.user,
          children: prev.user.children.filter((c) => c.id !== childId),
        },
      }));
      showToast("Child profile removed", "info");

      if (!USE_DEMO && state.isAuthenticated) {
        void api.children.remove(childId).catch(() => undefined);
      }
    },
    [showToast, state.isAuthenticated]
  );

  const updateNotificationPrefs = useCallback(
    (patch: Partial<BookLoopState["notificationPrefs"]>) => {
      setState((prev) => ({
        ...prev,
        notificationPrefs: { ...prev.notificationPrefs, ...patch },
      }));

      if (USE_DEMO || !state.isAuthenticated) return;

      const merged = { ...state.notificationPrefs, ...patch };

      void api.notifications
        .updatePreferences({
          messages: merged.messages,
          offers: merged.offers,
          orders: merged.orders,
          wishlist_matches: merged.wishlistMatches,
          reuse_reminders: merged.reuseReminders,
        })
        .catch(() => undefined);
    },
    [state.isAuthenticated, state.notificationPrefs]
  );

  const signIn = useCallback(
    async (email: string, password: string): Promise<boolean> => {
      if (USE_DEMO) {
        setState((prev) => ({ ...prev, isAuthenticated: true }));
        showToast(`Signed in as ${state.user.fullName}`);
        return true;
      }

      try {
        const response = await api.auth.login(email, password);
        setToken(response.data.token);
        await bootstrap();
        showToast(`Welcome back, ${response.data.user.name}`);
        return true;
      } catch (error) {
        notifyError(error, "Could not sign in");
        return false;
      }
    },
    [bootstrap, notifyError, showToast, state.user.fullName]
  );

  const signUp = useCallback(
    async (payload: {
      name: string;
      email: string;
      phone?: string;
      password: string;
      passwordConfirmation: string;
    }): Promise<boolean> => {
      if (USE_DEMO) {
        setState((prev) => ({
          ...prev,
          isAuthenticated: true,
          user: { ...prev.user, fullName: payload.name, email: payload.email },
        }));
        return true;
      }

      try {
        const response = await api.auth.register({
          name: payload.name,
          email: payload.email,
          phone: payload.phone,
          password: payload.password,
          password_confirmation: payload.passwordConfirmation,
        });
        setToken(response.data.token);
        await bootstrap();

        if (response.data.email_verification_sent === false) {
          showToast(
            "Account created, but the verification email could not be sent. Tap Resend code.",
            "error"
          );
        }

        return true;
      } catch (error) {
        notifyError(error, "Could not create your account");
        return false;
      }
    },
    [bootstrap, notifyError, showToast]
  );

  const verifyEmailCode = useCallback(
    async (code: string): Promise<boolean> => {
      if (USE_DEMO) {
        setState((prev) => ({
          ...prev,
          user: { ...prev.user, emailVerified: true },
        }));
        return true;
      }

      try {
        await api.auth.verifyEmailCode(code);
        setState((prev) => ({
          ...prev,
          user: { ...prev.user, emailVerified: true },
        }));
        return true;
      } catch (error) {
        notifyError(error, "Could not verify that code");
        return false;
      }
    },
    [notifyError]
  );

  const resendVerificationEmail = useCallback(async (): Promise<boolean> => {
    if (USE_DEMO) {
      showToast("Demo mode: no email is sent", "info");
      return true;
    }

    try {
      await api.auth.resendVerificationEmail();
      showToast("A new code is on its way to your email");
      return true;
    } catch (error) {
      notifyError(error, "Could not resend the code");
      return false;
    }
  }, [notifyError, showToast]);

  const requestPasswordReset = useCallback(
    async (email: string): Promise<boolean> => {
      if (USE_DEMO) {
        showToast("Demo mode: no email is sent", "info");
        return true;
      }

      try {
        await api.auth.forgotPassword(email);
        return true;
      } catch (error) {
        notifyError(error, "Could not send the reset link");
        return false;
      }
    },
    [notifyError, showToast]
  );

  const resetPassword = useCallback(
    async (payload: {
      token: string;
      email: string;
      password: string;
      passwordConfirmation: string;
    }): Promise<boolean> => {
      if (USE_DEMO) {
        showToast("Demo mode: password not changed", "info");
        return true;
      }

      try {
        await api.auth.resetPassword(payload);
        return true;
      } catch (error) {
        notifyError(error, "Could not reset your password");
        return false;
      }
    },
    [notifyError, showToast]
  );

  const confirmBookReceived = useCallback(
    async (orderId: string, code: string): Promise<boolean> => {
      if (USE_DEMO) {
        setState((prev) => ({
          ...prev,
          orders: prev.orders.map((order) =>
            order.id === orderId ? { ...order, received: true } : order
          ),
        }));
        showToast("Books received!");
        return true;
      }

      try {
        await api.orders.confirmDelivery(orderId, code);
        setState((prev) => ({
          ...prev,
          orders: prev.orders.map((order) =>
            order.id === orderId ? { ...order, received: true } : order
          ),
        }));
        showToast("Books received. The seller has been paid out.");
        return true;
      } catch (error) {
        notifyError(error, "Could not confirm this delivery");
        return false;
      }
    },
    [notifyError, showToast]
  );

  const signOut = useCallback(async () => {
    if (!USE_DEMO) {
      try {
        await api.auth.logout();
      } catch {
        // token may already be invalid
      }
    }
    setToken(null);
    setState({ ...EMPTY_STATE });
    if (USE_DEMO) {
      setState({ ...DEFAULT_STATE, isAuthenticated: false });
    }
  }, []);

  const setAuthenticated = useCallback((value: boolean) => {
    setState((prev) => ({ ...prev, isAuthenticated: value }));
  }, []);

  const resetDemoState = useCallback(() => {
    setState(DEFAULT_STATE);
    window.localStorage.removeItem(STORAGE_KEY);
    showToast("Demo data restored", "info");
  }, [showToast]);

  const value = useMemo<BookLoopContextValue>(
    () => ({
      ...state,
      hydrated,
      toasts,
      apiStatus,
      loadError,
      reload,
      showToast,
      dismissToast,
      getSeller,
      getBookById,
      toggleWishlist,
      addToCart,
      updateCartQuantity,
      removeFromCart,
      clearCart,
      addRecentSearch,
      clearRecentSearches,
      publishListing,
      updateMyBookStatus,
      relistMyBook,
      reserveBook,
      sendMessage,
      startConversation,
      markConversationRead,
      markNotificationRead,
      markAllNotificationsRead,
      placeOrder,
      payForOrder,
      confirmPayment,
      sendExchangeOffer,
      respondExchangeOffer,
      requestDonation,
      updateUserProfile,
      addChildProfile,
      removeChildProfile,
      updateNotificationPrefs,
      setAuthenticated,
      signIn,
      signUp,
      verifyEmailCode,
      resendVerificationEmail,
      requestPasswordReset,
      resetPassword,
      confirmBookReceived,
      signOut,
      resetDemoState,
    }),
    [
      state,
      hydrated,
      toasts,
      apiStatus,
      loadError,
      reload,
      showToast,
      dismissToast,
      getSeller,
      getBookById,
      toggleWishlist,
      addToCart,
      updateCartQuantity,
      removeFromCart,
      clearCart,
      addRecentSearch,
      clearRecentSearches,
      publishListing,
      updateMyBookStatus,
      relistMyBook,
      reserveBook,
      sendMessage,
      startConversation,
      markConversationRead,
      markNotificationRead,
      markAllNotificationsRead,
      placeOrder,
      payForOrder,
      confirmPayment,
      sendExchangeOffer,
      respondExchangeOffer,
      requestDonation,
      updateUserProfile,
      addChildProfile,
      removeChildProfile,
      updateNotificationPrefs,
      setAuthenticated,
      signIn,
      signUp,
      verifyEmailCode,
      resendVerificationEmail,
      requestPasswordReset,
      resetPassword,
      confirmBookReceived,
      signOut,
      resetDemoState,
    ]
  );

  return (
    <BookLoopContext.Provider value={value}>{children}</BookLoopContext.Provider>
  );
}

export function useBookLoop() {
  const ctx = useContext(BookLoopContext);
  if (!ctx) {
    throw new Error("useBookLoop must be used within BookLoopProvider");
  }
  return ctx;
}

function dedupe(listings: BookListing[]): BookListing[] {
  const map = new Map<string, BookListing>();
  listings.forEach((listing) => {
    if (!map.has(listing.id)) map.set(listing.id, listing);
  });
  return [...map.values()];
}

export { baseAmount };
export type { ApiListing };
