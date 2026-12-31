export type Role =
  | 'SUPER_ADMIN'
  | 'ADMIN'
  | 'PHARMACIST'
  | 'PATHOLOGIST'
  | 'STAFF'
  | 'PATIENT';

export interface User {
  _id?: string;
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: Role;
  status?: 'ACTIVE' | 'INACTIVE' | 'LOCKED' | 'PENDING_VERIFICATION';
  phone?: string;
  patientId?: string;
  requiresPasswordChange?: boolean;
  twoFactorEnabled?: boolean;
  lastLoginAt?: string;
  createdAt?: string;
}

export interface Category {
  _id: string;
  name: string;
  slug?: string;
  description?: string;
}

export interface Medicine {
  _id: string;
  medicineId?: string;
  name: string;
  genericName?: string;
  brandName?: string;
  sku?: string;
  SKU?: string;
  barcode?: string;
  price: number;
  MRP: number;
  sellingPrice: number;
  taxPercent?: number;
  tax?: number;
  dosageForm?: string;
  strength?: string;
  prescriptionRequired: boolean;
  stock: number;
  minimumStock: number;
  maximumStock?: number;
  category: Category | string | any;
  imageUrl?: string;
  images?: Array<{ url?: string; secureUrl?: string; publicId?: string }>;
  manufacturer?: string;
  batchNumber?: string;
  expiryDate?: string;
  status?: string;
}

export interface CartItem {
  medicine: Medicine;
  quantity: number;
}

export interface Order {
  _id: string;
  orderId?: string;
  items: CartItem[];
  totalAmount: number;
  subtotal?: number;
  taxAmount?: number;
  discountAmount?: number;
  deliveryCharge?: number;
  status: string;
  paymentStatus?: string;
  paymentMethod?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface Patient {
  _id: string;
  patientId: string;
  userId?: string;
  firstName: string;
  lastName: string;
  dateOfBirth?: string;
  gender?: 'MALE' | 'FEMALE' | 'OTHER';
  phone: string;
  email?: string;
  bloodGroup?: string;
  allergies?: string[];
  address?: {
    street?: string;
    city?: string;
    state?: string;
    pincode?: string;
  };
  status?: string;
  createdAt?: string;
}

export interface PathologyParameter {
  name: string;
  unit?: string;
  referenceRange?: string;
  normalMin?: number;
  normalMax?: number;
}

export interface PathologyTest {
  _id: string;
  testId?: string;
  testName: string;
  category?: Category | any;
  description?: string;
  sampleType: string;
  preparationInstructions?: string;
  price: number;
  discountedPrice?: number;
  turnaroundTime: string;
  parameters: PathologyParameter[];
  status?: string;
}

export interface PathologyBooking {
  _id: string;
  bookingId: string;
  patientId?: Patient | any;
  testId?: PathologyTest | any;
  tests?: PathologyTest[] | any[];
  appointmentDate: string;
  bookingDate?: string;
  timeSlot: string;
  status: string;
  paymentStatus?: string;
  totalAmount?: number;
  createdAt: string;
}

export interface PathologyReportResult {
  parameterName: string;
  value: string | number;
  unit?: string;
  referenceRange?: string;
  isAbnormal?: boolean;
}

export interface PathologyReport {
  _id: string;
  reportId: string;
  bookingId?: PathologyBooking | any;
  patientId?: Patient | any;
  testId?: PathologyTest | any;
  testName?: string;
  categoryName?: string;
  ageGender?: string;
  referredBy?: string;
  results?: PathologyReportResult[];
  parameters?: Array<{
    name?: string;
    parameterName?: string;
    value: string | number;
    unit?: string;
    referenceRange?: string;
    isAbnormal?: boolean;
    isNormal?: boolean;
  }>;
  remarks?: string;
  status?: string;
  verificationStatus?: string;
  releaseStatus?: string;
  signedUrl?: string;
  pdfDownloadPath?: string;
  verifiedBy?: User | any;
  releasedAt?: string;
  createdAt: string;
}

export interface Offer {
  _id: string;
  title: string;
  description?: string;
  couponCode?: string;
  discountType: 'PERCENTAGE' | 'FLAT';
  discountValue: number;
  minimumOrderValue?: number;
  startDate?: string;
  endDate?: string;
  status: string;
}

export interface NotificationItem {
  _id: string;
  title: string;
  message: string;
  isRead?: boolean;
  read: boolean;
  createdAt: string;
  type?: string;
}

export type Notification = NotificationItem;
