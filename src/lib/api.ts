import type {
  AppNotification,
  BookCondition,
  BookListing,
  ChildProfile,
  ClassLevel,
  Conversation,
  DonationRecord,
  ExchangeOffer,
  ListingMode,
  NigerianCity,
  OrderRecord,
  SchoolBooklistItem,
  Seller,
  SubjectName,
  UserProfile,
} from "@/types";
import { avatarUrl, coverUrl } from "@/lib/images";

export const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_BASE_URL ?? ""
).replace(/\/$/, "");

export const API_CONFIGURED = API_BASE_URL.length > 0;

export const DEMO_DATA_ENABLED =
  process.env.NEXT_PUBLIC_ENABLE_DEMO_DATA === "true" &&
  process.env.NODE_ENV !== "production";

const TOKEN_KEY = "bookloop_api_token";

export class ApiError extends Error {
  status: number;
  errors: Record<string, string[]>;

  constructor(
    message: string,
    status = 0,
    errors: Record<string, string[]> = {}
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errors = errors;
  }
}

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setToken(token: string | null): void {
  if (typeof window === "undefined") return;
  try {
    if (token) window.localStorage.setItem(TOKEN_KEY, token);
    else window.localStorage.removeItem(TOKEN_KEY);
  } catch {
    // ignore storage errors
  }
}

export function baseAmount(kobo: number | null | undefined): number {
  return Math.round(Number(kobo ?? 0) / 100);
}

export function toKobo(naira: number): number {
  return Math.round(Number(naira ?? 0) * 100);
}

type Envelope<T> = {
  success: boolean;
  message: string;
  data: T;
  meta?: { current_page: number; last_page: number; per_page: number; total: number };
  errors?: Record<string, string[]>;
};

async function request<T>(
  path: string,
  options: {
    method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
    body?: unknown;
    form?: FormData;
    auth?: boolean;
  } = {}
): Promise<Envelope<T>> {
  if (!API_CONFIGURED) {
    throw new ApiError(
      "The BookLoop API URL is not configured. Set NEXT_PUBLIC_API_BASE_URL.",
      0
    );
  }

  const headers: Record<string, string> = { Accept: "application/json" };
  const token = getToken();

  if (options.auth !== false && token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let payload: BodyInit | undefined;

  if (options.form) {
    payload = options.form;
  } else if (options.body !== undefined) {
    headers["Content-Type"] = "application/json";
    payload = JSON.stringify(options.body);
  }

  let response: Response;

  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method: options.method ?? "GET",
      headers,
      body: payload,
      cache: "no-store",
    });
  } catch {
    throw new ApiError(
      "Cannot reach the BookLoop server. Check your connection and try again.",
      0
    );
  }

  const text = await response.text();
  let json: Envelope<T> | null = null;

  try {
    json = text ? (JSON.parse(text) as Envelope<T>) : null;
  } catch {
    json = null;
  }

  if (response.status === 401) {
    setToken(null);
  }

  if (!response.ok || (json && json.success === false)) {
    throw new ApiError(
      json?.message ?? `Request failed (${response.status})`,
      response.status,
      json?.errors ?? {}
    );
  }

  return json ?? ({ success: true, message: "OK", data: null as T } as Envelope<T>);
}

/* ------------------------------------------------------------------ */
/* Wire types                                                          */
/* ------------------------------------------------------------------ */

export interface ApiUser {
  id: number;
  name: string;
  handle: string;
  avatar_url: string | null;
  initials?: string;
  city: NigerianCity | string | null;
  email?: string;
  phone?: string | null;
  wallet_balance_kobo: number;
  email_verified: boolean;
  phone_verified: boolean;
  rating: number;
  review_count: number;
  member_since: string | null;
  response_time_label: string | null;
  school: string | null;
  children?: ApiChild[];
}

export interface ApiChild {
  id: number;
  name: string;
  school: string | null;
  class_level: string | null;
  session: string | null;
}

export interface ApiListing {
  id: string;
  title: string;
  author: string | null;
  publisher: string | null;
  edition: string | null;
  isbn: string | null;
  class_level: string | null;
  subject: string | null;
  school: string | null;
  location: string | null;
  condition: string;
  condition_detail: string | null;
  listing_mode: string;
  price_kobo: number;
  original_price_kobo: number;
  description: string | null;
  quantity: number;
  status: string;
  featured: boolean;
  rating: number;
  review_count: number;
  cover_image_url: string | null;
  gallery: string[] | null;
  seller: ApiUser | null;
  created_at: string | null;
}

export interface ApiOrderItem {
  id: number;
  listing_id: string | null;
  title: string;
  cover_image_url: string | null;
  unit_price_kobo: number;
  quantity: number;
  subtotal_kobo: number;
}

export interface ApiOrder {
  id: number;
  reference: string;
  items: ApiOrderItem[];
  subtotal_kobo: number;
  delivery_fee_kobo: number;
  discount_kobo: number;
  total_kobo: number;
  currency: string;
  delivery_option: "school" | "community" | "home";
  delivery_address: string;
  payment_method: "paystack" | "transfer" | "wallet";
  status: string;
  paid_at: string | null;
  delivered_at: string | null;
  delivery_code_issued?: boolean;
  created_at: string | null;
}

export interface ApiExchange {
  id: string;
  direction: "incoming" | "outgoing";
  offered_listing: ApiListing | null;
  wanted_listing: ApiListing | null;
  cash_adjustment_kobo: number;
  message: string | null;
  status: string;
  partner: ApiUser | null;
  created_at: string | null;
}

export interface ApiDonation {
  id: string;
  direction: "donated" | "received";
  book_title: string;
  book_cover_url: string | null;
  class_level: string | null;
  school: string | null;
  partner_name: string | null;
  status: string;
  created_at: string | null;
}

export interface ApiOwnedBook {
  id: number;
  title: string;
  cover_image_url: string | null;
  class_level: string | null;
  status: string;
  acquired_at: string | null;
  listing: ApiListing | null;
}

export interface ApiMessage {
  id: number;
  sender: "me" | "other";
  sender_id: number;
  text: string;
  offer_amount_kobo: number | null;
  timestamp: string | null;
}

export interface ApiConversation {
  id: number;
  partner: ApiUser | null;
  listing: ApiListing | null;
  partner_name: string | null;
  unread_count: number;
  last_message_at: string | null;
  last_message: string | null;
  messages?: ApiMessage[];
}

export interface ApiNotification {
  id: string;
  category: AppNotification["category"];
  title: string;
  body: string;
  href: string;
  read: boolean;
  time_ago: string;
  created_at: string;
}

export interface ApiSellerOrderItem {
  id: number;
  title: string;
  cover_image_url: string | null;
  quantity: number;
  unit_price_kobo: number;
  subtotal_kobo: number;
  settlement_status: string;
}

export interface ApiSellerOrder {
  id: number;
  reference: string;
  status: string;
  payout_status: "pending" | "released" | "refunded";
  payout_amount_kobo: number;
  buyer: { id: number | null; name: string | null; handle: string | null };
  items: ApiSellerOrderItem[];
  seller_subtotal_kobo: number;
  delivery_option: string;
  delivery_address: string;
  paid_at: string | null;
  delivered_at: string | null;
  delivery_code: string | null;
  can_resend_code: boolean;
  created_at: string | null;
}

export interface ApiSellerEarnings {
  available_kobo: number;
  pending_kobo: number;
  paid_out_kobo: number;
  released_kobo: number;
  earned_kobo: number;
}

export interface ApiCartItem {
  listing: ApiListing;
  listing_id: string;
  quantity: number;
  subtotal_kobo: number;
}

export interface ApiCart {
  items: ApiCartItem[];
  item_count: number;
  subtotal_kobo: number;
}

/* ------------------------------------------------------------------ */
/* Mappers                                                             */
/* ------------------------------------------------------------------ */

const CONDITION_MAP: Record<string, BookCondition> = {
  new: "New",
  "like new": "Like New",
  good: "Good",
  fair: "Fair",
  used: "Used",
};

const STATUS_MAP: Record<string, BookListing["status"]> = {
  available: "Available",
  reserved: "Reserved",
  sold: "Sold",
  paused: "Available",
  draft: "Available",
  ready_to_reuse: "Ready to Reuse",
};

export function mapSeller(user: ApiUser | null | undefined): Seller {
  if (!user) {
    return {
      id: "unknown",
      name: "BookLoop Seller",
      handle: "@bookloop",
      avatar: avatarUrl(),
      memberSince: "2026",
      verified: false,
      rating: 0,
      reviewCount: 0,
      location: "Ijebu Ode",
      school: "",
      responseTime: "Usually replies within a day",
    };
  }

  return {
    id: String(user.id),
    name: user.name,
    handle: user.handle,
    avatar: avatarUrl(user.avatar_url),
    memberSince: user.member_since ?? "2026",
    verified: user.email_verified,
    rating: Number(user.rating ?? 0),
    reviewCount: Number(user.review_count ?? 0),
    location: (user.city as NigerianCity) ?? "Ijebu Ode",
    school: user.school ?? "",
    responseTime: user.response_time_label ?? "Active today",
  };
}

export function mapListing(dto: ApiListing): BookListing {
  const gallery = dto.gallery ?? [];
  const cover = dto.cover_image_url ?? gallery[0] ?? null;

  return {
    id: dto.id,
    title: dto.title,
    author: dto.author ?? "",
    publisher: dto.publisher ?? "",
    edition: dto.edition ?? "",
    isbn: dto.isbn ?? "",
    classLevel: (dto.class_level as ClassLevel) ?? "Primary 5",
    subject: (dto.subject as SubjectName) ?? "Mathematics",
    school: dto.school ?? "",
    location: (dto.location as NigerianCity) ?? "Ijebu Ode",
    condition: CONDITION_MAP[String(dto.condition).toLowerCase()] ?? "Used",
    conditionDetail: dto.condition_detail ?? "Good Condition",
    listingMode: (dto.listing_mode.charAt(0).toUpperCase() +
      dto.listing_mode.slice(1)) as ListingMode,
    price: baseAmount(dto.price_kobo),
    originalPrice: baseAmount(dto.original_price_kobo),
    rating: Number(dto.rating ?? 0),
    reviewCount: Number(dto.review_count ?? 0),
    coverImage: coverUrl(cover),
    gallery: gallery.length > 0 ? gallery : cover ? [cover] : [coverUrl()],
    description: dto.description ?? "",
    sellerId: dto.seller ? String(dto.seller.id) : "unknown",
    status: STATUS_MAP[dto.status] ?? "Available",
    createdAt: (dto.created_at ?? "").slice(0, 10),
    featured: dto.featured,
  };
}

export function mapUser(dto: ApiUser): UserProfile {
  return {
    id: String(dto.id),
    fullName: dto.name,
    handle: dto.handle,
    email: dto.email ?? "",
    phone: dto.phone ?? "",
    avatar: avatarUrl(dto.avatar_url),
    location: (dto.city as NigerianCity) ?? "Ijebu Ode",
    walletBalance: baseAmount(dto.wallet_balance_kobo),
    children: (dto.children ?? []).map(mapChild),
    emailVerified: dto.email_verified,
    phoneVerified: dto.phone_verified,
  };
}

export function mapChild(dto: ApiChild): ChildProfile {
  return {
    id: String(dto.id),
    name: dto.name,
    school: dto.school ?? "",
    classLevel: (dto.class_level as ClassLevel) ?? "Primary 5",
    session: dto.session ?? "",
  };
}

const ORDER_STATUS: Record<string, OrderRecord["status"]> = {
  pending: "Pending",
  paid: "Success",
  processing: "Success",
  shipped: "Success",
  delivered: "Success",
  cancelled: "Failed",
  refunded: "Failed",
};

export function mapOrder(dto: ApiOrder): OrderRecord {
  return {
    id: String(dto.id),
    reference: dto.reference,
    items: (dto.items ?? []).map((item) => ({
      bookId: item.listing_id ?? String(item.id),
      title: item.title,
      coverImage: coverUrl(item.cover_image_url),
      price: baseAmount(item.unit_price_kobo),
      quantity: item.quantity,
    })),
    subtotal: baseAmount(dto.subtotal_kobo),
    deliveryFee: baseAmount(dto.delivery_fee_kobo),
    discount: baseAmount(dto.discount_kobo),
    total: baseAmount(dto.total_kobo),
    deliveryOption: dto.delivery_option,
    deliveryAddress: dto.delivery_address,
    paymentMethod: dto.payment_method,
    status: ORDER_STATUS[dto.status] ?? "Pending",
    received: dto.delivered_at !== null,
    deliveryCodeIssued: Boolean(dto.delivery_code_issued),
    createdAt: dto.created_at
      ? new Date(dto.created_at).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        })
      : "",
  };
}

export function mapExchange(dto: ApiExchange): ExchangeOffer {
  const offered = dto.offered_listing ? mapListing(dto.offered_listing) : null;
  const wanted = dto.wanted_listing ? mapListing(dto.wanted_listing) : null;

  return {
    id: dto.id,
    direction: dto.direction,
    offeredBookId: offered?.id ?? "",
    offeredBookTitle: offered?.title ?? "",
    offeredBookCover: coverUrl(offered?.coverImage),
    wantedBookId: wanted?.id ?? "",
    wantedBookTitle: wanted?.title ?? "",
    wantedBookCover: coverUrl(wanted?.coverImage),
    cashAdjustment: baseAmount(dto.cash_adjustment_kobo),
    partnerName: dto.partner?.name ?? "BookLoop parent",
    partnerAvatar: avatarUrl(dto.partner?.avatar_url),
    school: wanted?.school ?? "",
    status: (dto.status.charAt(0).toUpperCase() +
      dto.status.slice(1)) as ExchangeOffer["status"],
    createdAt: dto.created_at ? "Just now" : "Just now",
  };
}

export function mapDonation(dto: ApiDonation): DonationRecord {
  const statusMap: Record<string, DonationRecord["status"]> = {
    requested: "Requested",
    approved: "Approved",
    collected: "Collected",
    donated: "Donated",
  };

  return {
    id: dto.id,
    bookId: dto.id,
    bookTitle: dto.book_title,
    bookCover: coverUrl(dto.book_cover_url),
    classLevel: (dto.class_level as ClassLevel) ?? "Primary 5",
    recipientOrDonor: dto.partner_name ?? "BookLoop parent",
    school: dto.school ?? "",
    status: statusMap[dto.status] ?? "Requested",
    date: dto.created_at
      ? new Date(dto.created_at).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        })
      : "",
  };
}

export function mapConversation(dto: ApiConversation): Conversation {
  return {
    id: String(dto.id),
    sellerId: dto.partner ? String(dto.partner.id) : "unknown",
    bookId: dto.listing?.id ?? "",
    unreadCount: dto.unread_count ?? 0,
    lastMessageAt: dto.last_message_at
      ? new Date(dto.last_message_at).toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        })
      : "Just now",
    messages: (dto.messages ?? []).map((message) => ({
      id: String(message.id),
      sender: message.sender,
      text: message.text,
      timestamp: message.timestamp
        ? new Date(message.timestamp).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          })
        : "",
      offerAmount:
        message.offer_amount_kobo !== null
          ? baseAmount(message.offer_amount_kobo)
          : undefined,
    })),
  };
}

export function mapNotification(dto: ApiNotification): AppNotification {
  return {
    id: dto.id,
    category: dto.category,
    title: dto.title,
    body: dto.body,
    timeAgo: dto.time_ago,
    read: dto.read,
    href: dto.href,
  };
}

/* ------------------------------------------------------------------ */
/* Endpoints                                                           */
/* ------------------------------------------------------------------ */

type Paginated<T> = { data: T[] };

export const api = {
  auth: {
    login: (email: string, password: string) =>
      request<{ token: string; user: ApiUser }>("/auth/login", {
        method: "POST",
        body: { email, password, device_name: "bookloop-web" },
        auth: false,
      }),
    register: (payload: {
      name: string;
      email: string;
      password: string;
      password_confirmation: string;
      phone?: string;
    }) =>
      request<{
        token: string;
        user: ApiUser;
        email_verification_sent?: boolean;
      }>("/auth/register", {
        method: "POST",
        body: { ...payload, device_name: "bookloop-web" },
        auth: false,
      }),
    verifyEmailCode: (code: string) =>
      request<ApiUser>("/auth/email/verify-code", {
        method: "POST",
        body: { code },
      }),
    resendVerificationEmail: () =>
      request<{ expires_in_minutes: number }>(
        "/auth/email/verification-notification",
        { method: "POST" }
      ),
    forgotPassword: (email: string) =>
      request<null>("/auth/forgot-password", {
        method: "POST",
        body: { email },
        auth: false,
      }),
    resetPassword: (payload: {
      token: string;
      email: string;
      password: string;
      passwordConfirmation: string;
    }) =>
      request<null>("/auth/reset-password", {
        method: "POST",
        body: {
          token: payload.token,
          email: payload.email,
          password: payload.password,
          password_confirmation: payload.passwordConfirmation,
        },
        auth: false,
      }),
    me: () => request<ApiUser>("/auth/me"),
    logout: () => request<null>("/auth/logout", { method: "POST" }),
  },

  profile: {
    update: (payload: Partial<{ name: string; phone: string; city: string; handle: string }>) =>
      request<ApiUser>("/profile", { method: "PUT", body: payload }),
  },

  children: {
    create: (payload: { name: string; school_id?: number; class_level_id?: number }) =>
      request<ApiChild>("/children", { method: "POST", body: payload }),
    remove: (id: string) => request<null>(`/children/${id}`, { method: "DELETE" }),
  },

  listings: {
    index: (query = "") =>
      request<ApiListing[]>(`/listings?per_page=60${query}`),
    mine: () => request<ApiListing[]>("/my/listings?per_page=60"),
    show: (id: string) => request<ApiListing>(`/listings/${id}`),
    create: (payload: Record<string, unknown>) =>
      request<ApiListing>("/listings", { method: "POST", body: payload }),
    pause: (id: string) => request<ApiListing>(`/listings/${id}/pause`, { method: "POST" }),
    activate: (id: string) =>
      request<ApiListing>(`/listings/${id}/activate`, { method: "POST" }),
    reserve: (id: string) => request<ApiListing>(`/listings/${id}/reserve`, { method: "POST" }),
  },

  wishlist: {
    index: () => request<ApiListing[]>("/wishlist?per_page=60"),
    add: (id: string) => request<unknown>(`/wishlist/${id}`, { method: "POST" }),
    remove: (id: string) => request<null>(`/wishlist/${id}`, { method: "DELETE" }),
  },

  cart: {
    index: () => request<ApiCart>("/cart"),
    add: (listingId: string, quantity = 1) =>
      request<ApiCart>("/cart/items", {
        method: "POST",
        body: { listing_id: listingId, quantity },
      }),
    update: (listingId: string, quantity: number) =>
      request<ApiCart>(`/cart/items/${listingId}`, {
        method: "PATCH",
        body: { quantity },
      }),
    remove: (listingId: string) =>
      request<ApiCart>(`/cart/items/${listingId}`, { method: "DELETE" }),
    clear: () => request<ApiCart>("/cart", { method: "DELETE" }),
  },

  orders: {
    summary: (deliveryOption: string) =>
      request<{
        items: unknown[];
        subtotal_kobo: number;
        delivery_fee_kobo: number;
        discount_kobo: number;
        total_kobo: number;
      }>(`/checkout/summary?delivery_option=${encodeURIComponent(deliveryOption)}`),
    create: (payload: {
      delivery_option: string;
      delivery_address: string;
      payment_method: string;
      discount_kobo?: number;
    }) => request<ApiOrder>("/orders", { method: "POST", body: payload }),
    index: () => request<ApiOrder[]>("/orders?per_page=40"),
    confirmDelivery: (orderId: string, code: string) =>
      request<ApiOrder>(`/orders/${orderId}/confirm-delivery`, {
        method: "POST",
        body: { code },
      }),
  },

  payments: {
    initialize: (orderId: number) =>
      request<{
        authorization_url: string;
        reference: string;
        amount_kobo: number;
        currency: string;
      }>("/payments/initialize", { method: "POST", body: { order_id: orderId } }),
    verify: (reference: string) =>
      request<ApiOrder>("/payments/verify", {
        method: "POST",
        body: { reference },
      }),
  },

  exchanges: {
    index: () => request<ApiExchange[]>("/exchanges?per_page=40"),
    create: (payload: {
      offered_listing_id: string;
      wanted_listing_id: string;
      cash_adjustment_kobo?: number;
      message?: string;
    }) => request<ApiExchange>("/exchanges", { method: "POST", body: payload }),
    respond: (id: string, status: "accepted" | "declined") =>
      request<ApiExchange>(`/exchanges/${id}/respond`, {
        method: "POST",
        body: { status },
      }),
  },

  donations: {
    index: () => request<ApiDonation[]>("/donations?per_page=40"),
    create: (listingId: string) =>
      request<ApiDonation>("/donations", {
        method: "POST",
        body: { listing_id: listingId },
      }),
    confirm: (id: string) =>
      request<ApiDonation>(`/donations/${id}/confirm-receipt`, { method: "POST" }),
  },

  conversations: {
    index: () => request<ApiConversation[]>("/conversations?per_page=40"),
    show: (id: string) => request<ApiConversation>(`/conversations/${id}`),
    start: (listingId: string, message?: string) =>
      request<ApiConversation>("/conversations", {
        method: "POST",
        body: { listing_id: listingId, message },
      }),
    sendMessage: (id: string, body: string, offerAmountKobo?: number) =>
      request<ApiMessage>(`/conversations/${id}/messages`, {
        method: "POST",
        body: { body, offer_amount_kobo: offerAmountKobo },
      }),
    markRead: (id: string) =>
      request<{ unread_count: number }>(`/conversations/${id}/read`, { method: "POST" }),
  },

  notifications: {
    index: () =>
      request<{ items: ApiNotification[]; unread_count: number }>("/notifications?per_page=40"),
    markRead: (id: string) =>
      request<{ unread_count: number }>(`/notifications/${id}/read`, { method: "POST" }),
    markAllRead: () =>
      request<{ unread_count: number }>("/notifications/read-all", { method: "POST" }),
    preferences: () =>
      request<Record<string, boolean>>("/notification-preferences"),
    updatePreferences: (payload: Record<string, boolean>) =>
      request<Record<string, boolean>>("/notification-preferences", {
        method: "PUT",
        body: payload,
      }),
  },

  myBooks: {
    index: () => request<ApiOwnedBook[]>("/my-books?per_page=40"),
    update: (id: string, status: string) =>
      request<ApiOwnedBook>(`/my-books/${id}`, { method: "PATCH", body: { status } }),
  },

  booklists: {
    index: () => request<Paginated<unknown>>("/booklists?per_page=20"),
  },

  seller: {
    orders: () => request<ApiSellerOrder[]>("/seller/orders"),
    earnings: () => request<ApiSellerEarnings>("/seller/earnings"),
    resendHandoverCode: (orderId: string) =>
      request<{ delivery_code: string }>(`/seller/orders/${orderId}/resend-code`, {
        method: "POST",
      }),
  },
};

export async function fetchAllListings(): Promise<ApiListing[]> {
  const response = await request<ApiListing[]>("/listings?per_page=60");
  return Array.isArray(response.data) ? response.data : [];
}

export function booklistItemFromApi(item: {
  id: number;
  title: string | null;
  subject: string | null;
  class_level: string | null;
  new_price_kobo: number | null;
}): SchoolBooklistItem {
  return {
    id: String(item.id),
    title: item.title ?? "",
    subject: (item.subject as SubjectName) ?? "Mathematics",
    requiredByClass: (item.class_level as ClassLevel) ?? "Primary 5",
    school: "",
    session: "",
    newPrice: baseAmount(item.new_price_kobo),
  };
}
