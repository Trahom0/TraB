export interface Guardian {
  id: string;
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
  name: string;
  age: number;
  gender: "male" | "female";
  guardianId: string;
  guardianName: string;
  educationLevel: string;
  healthStatus: "good" | "needs_attention" | "critical";
  sponsorshipStatus: "active" | "pending" | "inactive";
  city: string;
  enrollmentDate: string;
  medicalRecords: Array<{
    date: string;
    condition: string;
    status: string;
  }>;
}

export interface Sponsor {
  id: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  totalContributions: number;
  activeSponsorships: number;
  joinDate: string;
  preferredPayment: string;
  status: "active" | "inactive";
}

export interface Sponsorship {
  id: string;
  sponsorId: string;
  sponsorName: string;
  orphanId: string;
  orphanName: string;
  monthlyAmount: number;
  startDate: string;
  endDate?: string;
  status: "active" | "pending" | "completed" | "cancelled";
  paymentFrequency: "monthly" | "quarterly" | "annual";
  totalPaid: number;
}

export interface Transaction {
  id: string;
  date: string;
  type: "payment" | "donation" | "expense";
  amount: number;
  status: "completed" | "pending" | "failed";
  description: string;
  sponsorshipId?: string;
  sponsorName?: string;
  orphanName?: string;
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
