export type BookCondition = "Like New" | "Good" | "Fair" | "Used" | "New";

export type ListingMode = "Sale" | "Exchange" | "Donate";

export type ClassLevel =
  | "Primary 1"
  | "Primary 2"
  | "Primary 3"
  | "Primary 4"
  | "Primary 5"
  | "Primary 6"
  | "JSS 1"
  | "JSS 2"
  | "JSS 3"
  | "SSS 1";

export type SubjectName =
  | "Mathematics"
  | "English Language"
  | "Basic Science"
  | "Social Studies"
  | "Basic Technology"
  | "Civic Education"
  | "Quantitative Reasoning"
  | "Verbal Reasoning";

export type NigerianCity = "Ijebu Ode" | "Abeokuta" | "Lagos" | "Ibadan";

export interface Seller {
  id: string;
  name: string;
  handle: string;
  avatar: string;
  memberSince: string;
  verified: boolean;
  rating: number;
  reviewCount: number;
  location: NigerianCity;
  school: string;
  responseTime: string;
}

export interface BookListing {
  id: string;
  title: string;
  author: string;
  publisher: string;
  edition: string;
  isbn: string;
  classLevel: ClassLevel;
  subject: SubjectName;
  school: string;
  location: NigerianCity;
  condition: BookCondition;
  conditionDetail: string;
  listingMode: ListingMode;
  price: number;
  originalPrice: number;
  rating: number;
  reviewCount: number;
  coverImage: string;
  gallery: string[];
  description: string;
  sellerId: string;
  status: "Available" | "Reserved" | "Sold" | "Ready to Reuse";
  createdAt: string;
  featured?: boolean;
}

export interface ChildProfile {
  id: string;
  name: string;
  school: string;
  classLevel: ClassLevel;
  session: string;
}

export interface UserProfile {
  id: string;
  fullName: string;
  handle: string;
  email: string;
  phone: string;
  avatar: string;
  location: NigerianCity;
  walletBalance: number;
  children: ChildProfile[];
  emailVerified: boolean;
  phoneVerified: boolean;
}

export interface CartItem {
  bookId: string;
  quantity: number;
}

export interface OrderRecord {
  id: string;
  reference: string;
  items: {
    bookId: string;
    title: string;
    coverImage: string;
    price: number;
    quantity: number;
  }[];
  subtotal: number;
  deliveryFee: number;
  discount: number;
  total: number;
  deliveryOption: "school" | "community" | "home";
  deliveryAddress: string;
  paymentMethod: "paystack" | "transfer" | "wallet";
  status: "Success" | "Pending" | "Failed";
  received?: boolean;
  deliveryCodeIssued?: boolean;
  createdAt: string;
}

export interface ExchangeOffer {
  id: string;
  direction: "incoming" | "outgoing";
  offeredBookId: string;
  offeredBookTitle: string;
  offeredBookCover: string;
  wantedBookId: string;
  wantedBookTitle: string;
  wantedBookCover: string;
  cashAdjustment: number;
  partnerName: string;
  partnerAvatar: string;
  school: string;
  status: "Pending" | "Accepted" | "Declined" | "Completed";
  createdAt: string;
}

export interface DonationRecord {
  id: string;
  bookId: string;
  bookTitle: string;
  bookCover: string;
  classLevel: ClassLevel;
  recipientOrDonor: string;
  school: string;
  status: "Requested" | "Approved" | "Collected" | "Donated";
  date: string;
}

export interface ChatMessage {
  id: string;
  sender: "me" | "other";
  text: string;
  timestamp: string;
  offerAmount?: number;
}

export interface Conversation {
  id: string;
  sellerId: string;
  bookId: string;
  unreadCount: number;
  lastMessageAt: string;
  messages: ChatMessage[];
}

export interface AppNotification {
  id: string;
  category:
    | "message"
    | "offer"
    | "order"
    | "exchange"
    | "wishlist"
    | "availability"
    | "reminder";
  title: string;
  body: string;
  timeAgo: string;
  read: boolean;
  href: string;
}

export interface SchoolBooklistItem {
  id: string;
  title: string;
  subject: SubjectName;
  requiredByClass: ClassLevel;
  school: string;
  session: string;
  newPrice: number;
  matchedUsedBookId?: string;
  alreadyOwned?: boolean;
}
