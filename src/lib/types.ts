export type Role = "customer" | "manager" | "admin";
export interface Category { _id: string; name: string; description: string; image: string }
export interface MenuItem { _id?: string; name: string; description: string; category: string; image?: string }
export interface Person {
  _id: string; name: string; email: string; image?: string; role: Role; status: "active" | "inactive"; phone?: string; address?: string;
  businessName?: string; businessDescription?: string; businessImage?: string; partnerRequest?: string | null; createdAt: string;
}
export interface Pkg {
  _id: string; managerId: string; categoryId: string; name: string; shortDescription: string; description: string; images: string[];
  pricePerPerson: number; minGuests: number; menuItems: MenuItem[]; additionalInfo: string; available: boolean; visible: boolean;
  category?: Category; manager?: Person; rating?: number | null; reviewCount?: number;
}
export interface Txn {
  _id: string; tranId: string; amount: number; method: string; status: string; createdAt: string; bankTranId?: string; note?: string; bookingId: string;
  customer?: Person; manager?: Person; booking?: { code: string; packageSnapshot: { name: string } };
}
export interface Booking {
  _id: string; code: string; packageId: string; eventType: string; eventDate: string; eventTime: string; location: string; contactPhone: string;
  guestCount: number; specialInstructions: string; totalAmount: number; status: string; paymentStatus: string; createdAt: string;
  packageSnapshot: { name: string; image: string; pricePerPerson: number; categoryName: string; minGuests: number; menuItems: MenuItem[] };
  history: { status: string; at: string; note?: string }[];
  issue?: { message: string; status: string; resolution?: string } | null;
  customer?: Person; manager?: Person; transactions?: Txn[]; review?: { rating: number; comment: string };
}
export interface Paged<T> { items: T[]; total: number; page: number; pages: number }
