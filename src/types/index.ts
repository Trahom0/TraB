export interface Guardian {
  id: string;
  code?: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  verificationStatus: "pending" | "verified" | "rejected";
  orphansCount: number;
  joinDate: string;
  nationalId: string;
  relationshipType: string;
  documents: Array<{
    type: string;
    status: "pending" | "approved" | "rejected";
    uploadDate: string;
  }>;
}

export interface Orphan {
  id: string;
  code?: string;
  name: string;
  age: number;
  gender: "male" | "female";
  guardianId: string;
  guardianName: string;
  educationLevel: string;
  healthStatus: "good" | "needs_attention" | "critical";
  medicalNeeds?: string;
  sponsorshipStatus: "active" | "pending" | "inactive";
  status?: string;
  city: string;
  enrollmentDate: string;
  birthDate?: string;
  medicalRecords: Array<{
    date: string;
    condition: string;
    status: string;
  }>;
  nationalId?: string;
  missingFiles?: string[];
  sponsorship?: {
    isSponsored?: boolean;
    sponsorshipId?: string;
    sponsorId?: string;
    sponsorName?: string;
    sponsorNickname?: string;
    sponsorDisplayName?: string;
    monthlyAmount?: number;
    lastPaymentDate?: string;
  };
  transactions?: Transaction[];
  gallery?: {
    photo?: string;
    birthCertificate?: string;
    fatherDeathCertificate?: string;
    motherDeathCertificate?: string;
  };
  documents?: Array<{
    id: string;
    type: string;
    url?: string;
    name?: string;
    status?: string;
    uploadDate?: string;
  }>;
  siblings?: Array<{
    id: string;
    name: string;
    age: number;
    gender: "Male" | "Female" | "male" | "female";
    status: string;
    isRevised: boolean;
  }>;
}

export interface OrphanListItem {
  id: string;
  name: string;
  age: number;
  gender: "male" | "female";
  status: string;
  enrollmentDate?: string;
  dateSignedUp?: string;
}

export interface Sponsor {
  id: string;
  code?: string;
  name: string;
  nickname?: string;
  displayName?: string;
  email: string;
  phone: string;
  country?: string;
  city: string;
  totalContributions: number;
  activeSponsorships: number;
  joinDate: string;
  preferredPayment: string;
  status: "active" | "inactive" | "pending";
}

export interface CreateSponsorPayload {
  name?: string;
  nickname?: string;
  email?: string;
  phone?: string;
  country?: string;
  city?: string;
  preferredPayment?: string;
  status?: "active" | "pending" | "inactive";
  joinDate?: string;
}

export interface Sponsorship {
  id: string;
  sponsorId: string;
  sponsorCode?: string | null;
  sponsorName: string;
  sponsorNickname?: string;
  sponsorDisplayName?: string;
  orphanId: string;
  orphanCode?: string | null;
  orphanName: string;
  orphanAge?: number | null;
  orphanGender?: "male" | "female" | null;
  orphanPhoto?: string | null;
  monthlyAmount: number;
  startDate: string;
  endDate?: string;
  status: "active" | "pending" | "completed" | "cancelled";
  paymentFrequency: "monthly" | "quarterly" | "annual";
  totalPaid: number;
}

export interface PaymentMethod {
  id: string;
  name: string;
}

export interface CreateSponsorshipPayload {
  sponsorId: string;
  orphanId: string;
  monthlyAmount: number;
  paymentFrequency: "monthly" | "quarterly" | "annual";
  startDate: string;
  status?: "active" | "pending" | "completed" | "cancelled";
  endDate?: string;
}

export interface Transaction {
  id: string;
  date: string;
  type: "payment" | "donation" | "expense";
  amount: number;
  status: "completed" | "pending" | "failed";
  description: string;
  sponsorshipId?: string;
  paymentMethodId?: string;
  sponsorId?: string;
  orphanId?: string;
  guardianId?: string;
  currency?: string;
  sponsorName?: string;
  sponsorNickname?: string;
  sponsorDisplayName?: string;
  orphanName?: string;
  deliveryProofUrl?: string | null;
}

export interface AuditLog {
  id: string;
  userId: string;
  userName: string;
  action: "create" | "update" | "delete" | "view";
  entityType: "guardian" | "orphan" | "sponsor" | "sponsorship" | "transaction";
  entityId: string;
  changes?: Record<string, { old: any; new: any }>;
  timestamp: string;
  ipAddress: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface PaginationParams {
  page?: number;
  limit?: number;
}

export interface FilterParams {
  search?: string;
  status?: string;
  city?: string;
  startDate?: string;
  endDate?: string;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
  [key: string]: string | number | undefined;
}

export type QueryParams = PaginationParams & FilterParams;

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface User {
  id: string;
  email: string;
  name: string;
  photoUrl?: string;
  role: "admin" | "staff" | "viewer";
  permissions: string[];
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  photoUrl?: string;
  roleId?: string | null;
  roleName?: string | null;
  roleCode?: string | null;
  status: "Active" | "Inactive";
  isActive?: boolean;
  createdAt?: string;
  lastLogin?: string | null;
  permissions?: string[];
}

export interface Role {
  id: string;
  name: string;
  code?: string | null;
  description?: string;
  permissions: string[];
  userCount?: number;
  createdAt?: string;
  isProtected?: boolean;
}

export interface Permission {
  id: string;
  key: string;
  name: string;
  description: string;
  category: string;
}

export interface AuthResponse {
  user: User;
  token: string;
  refreshToken: string;
}

export interface ApiErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    details?: any;
  };
}

export interface ApiSuccessResponse<T = any> {
  success: true;
  data: T;
  message?: string;
}

export type ApiResponse<T = any> = ApiSuccessResponse<T> | ApiErrorResponse;
