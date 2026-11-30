export type MenuCategory =
  | 'Artisanal Bakery'
  | 'Cakes & Pastries'
  | 'Tandoor & Curries'
  | 'Biryani & Rice'
  | 'Snacks & Chaat'
  | 'Beverages';

export type UserRole = 'owner' | 'manager' | 'staff' | 'customer';

export interface RestaurantProfile {
  restaurantId: string;
  name: string;
  hindiName: string;
  tagline: string;
  address: string;
  plusCode: string;
  phone: string;
  email: string;
  openingHours: string;
  logoDataUrl?: string;
  gstNumber: string;
  deliveryFee: number;
  taxRatePercent: number;
  minOrderAmount: number;
  acceptingOnlineOrders: boolean;
  acceptingReservations: boolean;
  smsNotificationsReady: boolean;
  onlinePaymentsReady: boolean;
  qrOrderingReady: boolean;
  autoWaiterAssignReady: boolean;
  activeMenuVersion: string;
}

export interface OwnerSession {
  uid: string;
  email: string;
  displayName: string;
  role: Extract<UserRole, 'owner' | 'manager'>;
  restaurantId: string;
  authMethod: 'firebase-rbac' | 'local-demo-rbac';
}

export interface MenuItem {
  id: string;
  restaurantId: string;
  name: string;
  hindiName: string;
  category: MenuCategory;
  description: string;
  price: number;
  imageStyle: 'bakery' | 'pastry' | 'tandoor' | 'biryani' | 'chaat' | 'chai';
  photoUrl?: string;
  customImageUrl?: string;
  portionSize: string;
  ingredients: string[];
  allergens: string[];
  veg: boolean;
  available: boolean;
  popular: boolean;
  prepTimeMinutes: number;
  spiceLevel: 'Sweet' | 'Mild' | 'Medium' | 'Spicy';
  isDemoData?: boolean;
}

export interface CustomerUser {
  uid: string;
  restaurantId: string;
  displayName: string;
  email: string;
  phone: string;
  address: string;
  loyaltyPoints: number;
  loyaltyTier: 'Bronze' | 'Silver' | 'Gold' | 'Royal';
  totalOrders: number;
  totalSpent: number;
  createdAt: string;
  isDemoData?: boolean;
}

export interface CartItem {
  item: MenuItem;
  quantity: number;
}

export type OrderType = 'Delivery' | 'Takeaway' | 'Dine-In QR';
export type OrderStatus =
  | 'Placed'
  | 'Preparing'
  | 'Ready'
  | 'Out for Delivery'
  | 'Completed'
  | 'Cancelled';
export type PaymentStatus = 'Pending' | 'Paid' | 'Refunded';

export interface OrderLineItem {
  itemId: string;
  name: string;
  priceAtOrder: number;
  qty: number;
}

export interface RestaurantOrder {
  id: string;
  restaurantId: string;
  invoiceNumber: string;
  userId: string;
  customerName: string;
  customerPhone: string;
  deliveryAddress: string;
  orderType: OrderType;
  tableNumber: string;
  lineItems: OrderLineItem[];
  itemsSummary: string;
  subtotal: number;
  taxRateAtOrder: number;
  taxAmount: number;
  deliveryFee: number;
  discountAmount: number;
  totalAmount: number;
  menuVersionAtOrder: string;
  priceLockedAtOrder: true;
  paymentMethod: string;
  paymentStatus: PaymentStatus;
  status: OrderStatus;
  assignedWaiterName: string;
  notes: string;
  createdAt: string;
  isDemoData?: boolean;
}

export interface BillingRecord {
  id: string;
  restaurantId: string;
  orderId: string;
  invoiceNumber: string;
  customerName: string;
  customerPhone: string;
  orderType: OrderType;
  lineItems: OrderLineItem[];
  subtotal: number;
  taxRateAtOrder: number;
  taxAmount: number;
  deliveryFee: number;
  discountAmount: number;
  totalAmount: number;
  paymentMethod: string;
  paymentStatus: PaymentStatus;
  issuedAt: string;
  immutableSnapshot: true;
  isDemoData?: boolean;
}

export type ReservationStatus = 'Requested' | 'Confirmed' | 'Seated' | 'Completed' | 'Cancelled';

export interface TableReservation {
  id: string;
  restaurantId: string;
  userId: string;
  guestName: string;
  guestPhone: string;
  guestCount: number;
  reservationDate: string;
  timeSlot: string;
  seatingPreference: 'Indoor Dining' | 'Bakery Lounge' | 'Family Booth';
  specialRequest: string;
  tableAssigned: string;
  status: ReservationStatus;
  createdAt: string;
  isDemoData?: boolean;
}

export type StaffRole = 'Waiter' | 'Head Chef' | 'Pastry Baker' | 'Cashier' | 'Delivery';

export interface StaffMember {
  id: string;
  restaurantId: string;
  name: string;
  role: StaffRole;
  phone: string;
  shift: 'Morning' | 'Evening' | 'Full Day';
  assignedTables: string;
  active: boolean;
  salaryMonthly: number;
  joinedDate: string;
  isDemoData?: boolean;
}

export interface MenuVersion {
  id: string;
  restaurantId: string;
  versionLabel: string;
  sourceType: string;
  fileName: string;
  publishMode: 'replace' | 'append' | 'snapshot';
  itemCount: number;
  notes: string;
  publishedBy: string;
  snapshotItems: MenuItem[];
  createdAt: string;
}

export interface ImportedMenuDraft {
  tempId: string;
  name: string;
  hindiName: string;
  category: MenuCategory;
  description: string;
  price: number;
  portionSize: string;
  imageStyle: MenuItem['imageStyle'];
  veg: boolean;
  spiceLevel: MenuItem['spiceLevel'];
  prepTimeMinutes: number;
  confidence: number;
  sourceNote: string;
  selected: boolean;
}

export interface ContactMessage {
  id: string;
  restaurantId: string;
  userId: string;
  senderName: string;
  senderEmail: string;
  senderPhone: string;
  subject: string;
  message: string;
  status: 'New' | 'Replied';
  createdAt: string;
}

export type PageRoute = 'home' | 'menu' | 'auth' | 'checkout' | 'reservations' | 'admin';
