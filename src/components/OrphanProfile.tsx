import { motion } from "motion/react";
import { ArrowLeft, User, Calendar, Hash, Shield, Users, Mail, Phone, MapPin, Heart, Stethoscope, DollarSign, FileText, Image as ImageIcon, ExternalLink, TrendingUp, Edit, Save, X, Upload, UserPlus, CheckCircle, MoreHorizontal, AlertCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { CreateSponsorshipModal } from "./SponsorshipModals";
import { useOrphan, useUpdateOrphan } from "../hooks/useOrphans";
import { api } from "../services/api";
import { LoadingSpinner } from "./common/LoadingSpinner";

interface OrphanProfileData {
  // Basic Info
  id: string;
  code: string;
  name: string;
  age: number;
  birthDate: string;
  idNumber: string;
  status: string;
  gender: "Male" | "Female";
  
  // Gallery
  gallery: {
    photo?: string;
    birthCertificate?: string;
    fatherDeathCertificate?: string;
    motherDeathCertificate?: string;
  };
  
  // Guardian Info
  guardian: {
    id: string;
    name: string;
    relation: string;
    email: string;
    phoneNumber: string;
    place: string;
  };
  
  // Health
  healthStatus: string;
  medicalNeeds: string;
  
  // Sponsorship
  sponsorship: {
    isSponsored: boolean;
    sponsorshipId?: string;
    sponsorId?: string;
    sponsorName?: string;
    sponsorNickname?: string;
    sponsorDisplayName?: string;
    monthlyAmount?: number;
    lastPaymentDate?: string;
  };

  transactions: {
    id: string;
    amount: number;
    date: string;
    status: string;
    paymentMethod?: string;
    sponsorDisplayName?: string;
  }[];
  
  // Siblings
  siblings: {
    id: string;
    name: string;
    age: number;
    gender: "Male" | "Female";
    status: string;
    isRevised: boolean;
  }[];
}

interface OrphanProfileProps {
  orphanId: string;
  onBack: () => void;
  onViewGuardian: (guardianId: string) => void;
  onViewOrphan: (orphanId: string) => void;
  onViewSponsor: (sponsorId: string) => void;
  onViewSponsorship: (sponsorshipId: string) => void;
}

const formatDate = (value?: string) => {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString();
};

const normalizeSiblingGender = (value?: string) => {
  const raw = String(value ?? "").toLowerCase();
  return raw === "female" ? "Female" : "Male";
};

const formatSponsorName = (name?: string, nickname?: string, displayName?: string) => {
  const safeName = (name ?? "").trim();
  const safeNick = (nickname ?? "").trim();
  if (safeNick && safeName && safeNick.toLowerCase() !== safeName.toLowerCase()) {
    return `${safeNick} (${safeName})`;
  }
  const fallback = (displayName ?? "").trim();
  return safeNick || safeName || fallback || "—";
};

const resolveMediaUrl = (value?: string) => {
  if (!value) return undefined;
  if (/^https?:\/\//i.test(value)) return value;
  const apiBase = import.meta.env.VITE_API_BASE_URL || "http://localhost:3000/api";
  const base = apiBase.replace(/\/api\/?$/, "");
  if (value.startsWith("/")) {
    return `${base}${value}`;
  }
  return `${base}/${value}`;
};

export function OrphanProfile({ orphanId, onBack, onViewGuardian, onViewOrphan, onViewSponsor, onViewSponsorship }: OrphanProfileProps) {
  const { data: orphan, isLoading, isError, refetch } = useOrphan(orphanId);
  const { mutateAsync: updateOrphan, isPending: isUpdatingStatus } = useUpdateOrphan();
  const [selectedDocumentIndex, setSelectedDocumentIndex] = useState<number | null>(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editData, setEditData] = useState<OrphanProfileData | null>(null);
  const [showCreateSponsorshipModal, setShowCreateSponsorshipModal] = useState(false);
  const [showStatusConfirmationModal, setShowStatusConfirmationModal] = useState<StatusConfirmationModalProps | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [uploadingType, setUploadingType] = useState<string | null>(null);
  const [deletingDocumentId, setDeletingDocumentId] = useState<string | null>(null);
  const emptyData: OrphanProfileData = {
    id: orphanId,
    code: orphan?.code ?? orphanId,
    name: "",
    age: 0,
    birthDate: "",
    idNumber: "",
    status: "Unknown",
    gender: "Male",
    gallery: {
      photo: undefined,
      birthCertificate: undefined,
      fatherDeathCertificate: undefined,
      motherDeathCertificate: undefined,
    },
    guardian: {
      id: orphan?.guardianId ?? "",
      name: orphan?.guardianName ?? "",
      relation: (orphan as any)?.guardianRelation ?? "",
      email: (orphan as any)?.guardianEmail ?? "",
      phoneNumber: (orphan as any)?.guardianPhone ?? "",
      place: (orphan as any)?.guardianPlace ?? orphan?.city ?? "",
    },
    healthStatus: orphan?.healthStatus ?? "",
    medicalNeeds: (orphan as any)?.medicalNeeds ?? "",
    sponsorship: {
      isSponsored: (orphan as any)?.sponsorship?.isSponsored
        ?? ["sponsored", "active"].includes(String(orphan?.sponsorshipStatus || orphan?.status || "").toLowerCase()),
      sponsorshipId: (orphan as any)?.sponsorship?.sponsorshipId ?? undefined,
      sponsorId: (orphan as any)?.sponsorship?.sponsorId ?? (orphan as any)?.sponsorId ?? undefined,
      sponsorName: (orphan as any)?.sponsorship?.sponsorName,
      sponsorNickname: (orphan as any)?.sponsorship?.sponsorNickname,
      sponsorDisplayName: (orphan as any)?.sponsorship?.sponsorDisplayName,
      monthlyAmount: (orphan as any)?.sponsorship?.monthlyAmount,
      lastPaymentDate: (orphan as any)?.sponsorship?.lastPaymentDate,
    },
    transactions: [],
    siblings: [],
  };

  const apiSiblings = Array.isArray((orphan as any)?.siblings)
    ? (orphan as any).siblings
        .map((sibling: any) => ({
          id: String(sibling.id ?? ""),
          name: sibling.name ?? "",
          age: sibling.age ?? 0,
          gender: normalizeSiblingGender(sibling.gender),
          status: sibling.status ?? "New",
          isRevised: Boolean(sibling.isRevised),
        }))
        .filter((sibling: any) => sibling.id && sibling.id !== String(orphanId))
    : [];

  const apiTransactions = Array.isArray((orphan as any)?.transactions)
    ? (orphan as any).transactions.map((txn: any) => ({
        id: String(txn.id ?? ""),
        amount: Number(txn.amount ?? 0),
        date: txn.date ?? txn.period ?? "",
        status: txn.status ?? "Pending",
        paymentMethod: txn.paymentMethod ?? txn.method ?? undefined,
        sponsorDisplayName: txn.sponsorDisplayName
          ?? formatSponsorName(txn.sponsorName, txn.sponsorNickname, txn.sponsorDisplayName),
      }))
    : [];

  const apiDocuments = Array.isArray((orphan as any)?.documents) ? (orphan as any).documents : [];
  const documentsByType = apiDocuments.reduce((acc: Record<string, string | undefined>, doc: any) => {
    const rawType = String(doc?.type ?? doc?.name ?? "").toLowerCase();
    const normalized = rawType.replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "");
    if (normalized) {
      const candidate = doc?.url ?? doc?.path ?? "";
      if (typeof candidate === "string" && candidate) {
        acc[normalized] = resolveMediaUrl(candidate);
      }
    }
    return acc;
  }, {});
  const documentMetaByType = apiDocuments.reduce((acc: Record<string, { id: string; url: string }>, doc: any) => {
    const rawType = String(doc?.type ?? doc?.name ?? "").toLowerCase();
    const normalized = rawType.replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "");
    if (normalized) {
      acc[normalized] = {
        id: String(doc?.id ?? ""),
        url: doc?.url ?? "",
      };
    }
    return acc;
  }, {});

  const apiGallery = (orphan as any)?.gallery ?? {};
  const resolvedGallery = {
    photo: resolveMediaUrl(apiGallery.photo) ?? documentsByType.photo,
    birthCertificate: resolveMediaUrl(apiGallery.birthCertificate) ?? documentsByType.birth_certificate ?? documentsByType.birthcertificate,
    fatherDeathCertificate: resolveMediaUrl(apiGallery.fatherDeathCertificate) ?? documentsByType.father_death_certificate ?? documentsByType.fatherdeathcertificate,
    motherDeathCertificate: resolveMediaUrl(apiGallery.motherDeathCertificate) ?? documentsByType.mother_death_certificate ?? documentsByType.motherdeathcertificate,
  };

  const profileData: OrphanProfileData = orphan
    ? {
        ...emptyData,
        id: orphan.id,
        code: orphan.code ?? orphan.id,
        name: orphan.name,
        age: orphan.age ?? 0,
        birthDate: (orphan as any).birthDate ?? orphan.enrollmentDate ?? "",
        idNumber: (orphan as any).nationalId ?? "",
        status: orphan.sponsorshipStatus ?? (orphan as any).status ?? "Unknown",
        gender: orphan.gender === "female" ? "Female" : "Male",
        gallery: resolvedGallery,
        transactions: apiTransactions,
        siblings: apiSiblings,
        healthStatus: orphan.healthStatus ?? "",
        medicalNeeds: (orphan as any)?.medicalNeeds ?? "",
      }
    : emptyData;

  useEffect(() => {
    setEditData(profileData);
  }, [orphanId, orphan]);

  const data = isEditMode && editData ? editData : profileData;
  
  // Use editData.status for status buttons since they work independently of edit mode
  const currentStatus = editData?.status ?? data.status;

  const mapStatusToApi = (status: "Approved" | "Incomplete" | "Others") => {
    switch (status) {
      case "Approved":
        return "approved";
      case "Incomplete":
        return "incomplete";
      case "Others":
        return "others";
      default:
        return "new";
    }
  };

  const handleStatusUpdate = async (status: "Approved" | "Incomplete" | "Others", missingDocs?: string[]) => {
    try {
      const payload: Record<string, unknown> = {
        status: mapStatusToApi(status),
      };
      if (missingDocs && missingDocs.length) {
        payload.missingFiles = missingDocs;
      }
      await updateOrphan({ id: orphanId, data: payload });
      setEditData((prev) => ({ ...(prev ?? profileData), status }));
    } catch (error) {
      console.error("Failed to update orphan status:", error);
    } finally {
      setShowStatusConfirmationModal(null);
    }
  };

  const updateField = (patch: Partial<OrphanProfileData>) => {
    setEditData((prev) => ({ ...(prev ?? profileData), ...patch }));
  };

  const handleSaveProfile = async () => {
    if (!editData) return;
    setIsSaving(true);
    try {
      const payload: Record<string, unknown> = {
        name: editData.name,
        gender: editData.gender.toLowerCase(),
        nationalId: editData.idNumber,
        city: editData.guardian.place,
        relationshipType: editData.guardian.relation,
        healthStatus: editData.healthStatus,
      };

      if (editData.birthDate) {
        payload.birthDate = editData.birthDate;
      } else if (typeof editData.age === "number") {
        payload.age = editData.age;
      }

      await updateOrphan({ id: orphanId, data: payload });
      setIsEditMode(false);
      await refetch();
    } catch (error) {
      console.error("Failed to update orphan profile:", error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleUploadDocument = async (type: string, file: File) => {
    setUploadingType(type);
    try {
      await api.uploadDocument({
        entityType: "orphans",
        entityId: orphanId,
        type,
        file,
      });
      await refetch();
    } catch (error) {
      console.error("Failed to upload document:", error);
    } finally {
      setUploadingType(null);
    }
  };

  const handleDeleteDocument = async (type: string) => {
    const meta = documentMetaByType[type];
    if (!meta?.id) return;
    setDeletingDocumentId(meta.id);
    try {
      await api.deleteDocument(meta.id);
      await refetch();
    } catch (error) {
      console.error("Failed to delete document:", error);
    } finally {
      setDeletingDocumentId(null);
    }
  };

  const galleryItems = [
    { key: "photo", label: "Photo", url: data.gallery.photo },
    { key: "birth_certificate", label: "Birth Certificate", url: data.gallery.birthCertificate },
    { key: "father_death_certificate", label: "Father's Certificate", url: data.gallery.fatherDeathCertificate },
    { key: "mother_death_certificate", label: "Mother's Certificate", url: data.gallery.motherDeathCertificate },
  ];

  // Create array of documents for easy navigation
  const documents = galleryItems
    .filter((item) => item.url)
    .map((item) => ({ url: item.url as string, label: item.label }));

  const navigateDocument = (direction: "prev" | "next") => {
    if (selectedDocumentIndex === null) return;
    
    if (direction === "prev" && selectedDocumentIndex > 0) {
      setSelectedDocumentIndex(selectedDocumentIndex - 1);
    } else if (direction === "next" && selectedDocumentIndex < documents.length - 1) {
      setSelectedDocumentIndex(selectedDocumentIndex + 1);
    }
  };

  useEffect(() => {
    if (selectedDocumentIndex === null) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") {
        navigateDocument("prev");
      } else if (e.key === "ArrowRight") {
        navigateDocument("next");
      } else if (e.key === "Escape") {
        setSelectedDocumentIndex(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedDocumentIndex, documents.length]);

  if (isLoading && !orphan) {
    return <LoadingSpinner />;
  }

  if (isError && !orphan) {
    return (
      <div className="min-h-screen bg-[var(--color-bg-primary)] flex items-center justify-center">
        <div className="bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-2xl p-6 text-center space-y-3">
          <h2 className="text-xl font-semibold text-[var(--color-text-primary)]">Unable to load orphan</h2>
          <p className="text-[var(--color-text-secondary)]">Please check the API connection and try again.</p>
          <button
            onClick={() => refetch()}
            className="px-4 py-2 rounded-full bg-[var(--color-success)] text-white text-sm font-medium"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Approved": return "bg-green-500/10 text-green-600";
      case "Sponsored": return "bg-[var(--color-success)]/10 text-[var(--color-success)]";
      case "New": return "bg-blue-500/10 text-blue-600";
      case "Incomplete": return "bg-[var(--color-warning)]/10 text-[var(--color-warning)]";
      default: return "bg-gray-500/10 text-gray-600";
    }
  };

  const getTransactionStatusColor = (status: string) => {
    switch (String(status).toLowerCase()) {
      case "completed":
      case "received":
        return "bg-green-500/10 text-green-600";
      case "pending":
        return "bg-blue-500/10 text-blue-600";
      case "failed":
      case "cancelled":
      case "canceled":
        return "bg-red-500/10 text-red-600";
      case "refunded":
        return "bg-purple-500/10 text-purple-600";
      default:
        return "bg-gray-500/10 text-gray-600";
    }
  };

  const displayedTransactions = data.transactions.slice(0, 4);
  const hasMoreTransactions = data.transactions.length > displayedTransactions.length;

  const getGenderColor = (gender: string) => {
    return gender === "Male" ? "bg-blue-500/10 text-blue-600" : "bg-pink-500/10 text-pink-600";
  };

  return (
    <div className="space-y-6">
      {/* Header with Back Button */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="flex items-end justify-between"
      >
        <div className="flex items-center gap-4">
          <motion.button
            whileHover={{ x: -4 }}
            whileTap={{ scale: 0.98 }}
            onClick={onBack}
            className="w-12 h-12 rounded-full bg-[var(--color-bg-card)] border border-[var(--color-border)] flex items-center justify-center text-[var(--color-text-secondary)] hover:text-[var(--color-success)] hover:border-[var(--color-success)] transition-all duration-200"
          >
            <ArrowLeft className="w-5 h-5" />
          </motion.button>
          <div>
            <h2 className="text-[var(--color-text-secondary)] mb-1">
              Orphan Management
            </h2>
            <h1 className="text-[var(--color-text-primary)]">
              Orphan Profile
            </h1>
          </div>
        </div>
        
        {/* Action Buttons */}
        <div className="flex items-center gap-3">
          {isEditMode ? (
            <>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleSaveProfile}
                disabled={isSaving}
                className="px-6 py-3 rounded-full bg-[var(--color-success)] text-white font-medium hover:shadow-lg transition-all duration-200 flex items-center gap-2 disabled:opacity-60"
              >
                <Save className="w-5 h-5" />
                <span>{isSaving ? "Saving..." : "Save"}</span>
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  setIsEditMode(false);
                  setEditData(profileData);
                }}
                className="px-6 py-3 rounded-full bg-[var(--color-bg-card)] border border-[var(--color-border)] text-[var(--color-text-secondary)] font-medium hover:border-[var(--color-success)] transition-all duration-200 flex items-center gap-2"
              >
                <X className="w-5 h-5" />
                <span>Cancel</span>
              </motion.button>
            </>
          ) : (
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setIsEditMode(true)}
              className="px-6 py-3 rounded-full bg-[var(--color-success)] text-white font-medium hover:shadow-lg transition-all duration-200 flex items-center gap-2"
            >
              <Edit className="w-5 h-5" />
              <span>Edit Profile</span>
            </motion.button>
          )}
        </div>
      </motion.div>

      {/* Main Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Basic Info & Gallery */}
        <div className="lg:col-span-1 space-y-6">
          {/* Status Action Buttons - Show for relevant statuses */}
          {(currentStatus === "New" || currentStatus === "Pending" || currentStatus === "Approved" || currentStatus === "Incomplete" || currentStatus === "Others") && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="bg-[var(--color-bg-card)] backdrop-blur-sm rounded-2xl p-3 shadow-[var(--shadow-card)] border border-[var(--color-border)]"
            >
              <div className="text-xs text-[var(--color-text-muted)] mb-2 px-2">Review Actions</div>
              <div className="grid grid-cols-3 gap-2">
                {/* Approve Button */}
                <motion.button
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => {
                    // Show confirmation modal
                    setShowStatusConfirmationModal({ 
                      status: "Approved", 
                      onConfirm: () => handleStatusUpdate("Approved"),
                      onCancel: () => setShowStatusConfirmationModal(null) 
                    });
                  }}
                  disabled={isUpdatingStatus}
                  className={`flex flex-col items-center gap-1.5 py-3 px-2 rounded-xl transition-all duration-200 ${
                    currentStatus === "Approved"
                      ? "bg-green-500 text-white shadow-md"
                      : currentStatus === "New" || currentStatus === "Pending"
                      ? "bg-green-500/10 text-green-600 hover:bg-green-500 hover:text-white"
                      : "bg-gray-500/5 text-gray-400 hover:bg-green-500/10 hover:text-green-600"
                  }`}
                  title="Approve Orphan"
                >
                  <CheckCircle className="w-5 h-5" />
                  <span className="text-xs font-medium">Approve</span>
                </motion.button>

                {/* Mark as Incomplete Button */}
                <motion.button
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => {
                    // Show confirmation modal with document checklist
                    setShowStatusConfirmationModal({ 
                      status: "Incomplete", 
                      onConfirm: (missingDocs) => handleStatusUpdate("Incomplete", missingDocs),
                      onCancel: () => setShowStatusConfirmationModal(null) 
                    });
                  }}
                  disabled={isUpdatingStatus}
                  className={`flex flex-col items-center gap-1.5 py-3 px-2 rounded-xl transition-all duration-200 ${
                    currentStatus === "Incomplete"
                      ? "bg-[var(--color-warning)] text-white shadow-md"
                      : currentStatus === "New" || currentStatus === "Pending"
                      ? "bg-[var(--color-warning)]/10 text-[var(--color-warning)] hover:bg-[var(--color-warning)] hover:text-white"
                      : "bg-gray-500/5 text-gray-400 hover:bg-[var(--color-warning)]/10 hover:text-[var(--color-warning)]"
                  }`}
                  title="Mark as Incomplete"
                >
                  <AlertCircle className="w-5 h-5" />
                  <span className="text-xs font-medium">Incomplete</span>
                </motion.button>

                {/* Others Button */}
                <motion.button
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => {
                    // Show confirmation modal
                    setShowStatusConfirmationModal({ 
                      status: "Others", 
                      onConfirm: () => handleStatusUpdate("Others"),
                      onCancel: () => setShowStatusConfirmationModal(null) 
                    });
                  }}
                  disabled={isUpdatingStatus}
                  className={`flex flex-col items-center gap-1.5 py-3 px-2 rounded-xl transition-all duration-200 ${
                    currentStatus === "Others"
                      ? "bg-purple-500 text-white shadow-md"
                      : currentStatus === "New" || currentStatus === "Pending"
                      ? "bg-purple-500/10 text-purple-600 hover:bg-purple-500 hover:text-white"
                      : "bg-gray-500/5 text-gray-400 hover:bg-purple-500/10 hover:text-purple-600"
                  }`}
                  title="Mark as Others"
                >
                  <MoreHorizontal className="w-5 h-5" />
                  <span className="text-xs font-medium">Others</span>
                </motion.button>
              </div>
            </motion.div>
          )}
          
          {/* Basic Info Card */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="bg-[var(--color-bg-card)] backdrop-blur-sm rounded-3xl p-6 shadow-[var(--shadow-card)] border border-[var(--color-border)]"
          >
            <div className="flex flex-col items-center mb-6">
              <motion.div
                whileHover={{ scale: 1.1 }}
                transition={{ duration: 0.3 }}
                className="w-24 h-24 rounded-full bg-gradient-to-br from-[var(--color-success)] to-[var(--color-primary-dark)] flex items-center justify-center mb-4"
              >
                <User className="w-12 h-12 text-white" />
              </motion.div>
              {isEditMode ? (
                <input
                  value={data.name}
                  onChange={(e) => updateField({ name: e.target.value })}
                  className="w-full text-center text-xl font-semibold bg-[var(--color-bg-secondary)] border border-[var(--color-border)] rounded-xl px-3 py-2 text-[var(--color-text-primary)] focus:outline-none focus:border-[var(--color-success)]"
                />
              ) : (
                <h3 className="font-semibold text-[var(--color-text-primary)] text-center text-xl mb-2">
                  {data.name}
                </h3>
              )}
              <div className="flex gap-2">
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(data.status)}`}>
                  {data.status}
                </span>
                {isEditMode ? (
                  <select
                    value={data.gender}
                    onChange={(e) => updateField({ gender: e.target.value as "Male" | "Female" })}
                    className="px-3 py-1 rounded-full text-xs font-medium bg-[var(--color-bg-secondary)] border border-[var(--color-border)] text-[var(--color-text-secondary)]"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </select>
                ) : (
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${getGenderColor(data.gender)}`}>
                    {data.gender}
                  </span>
                )}
              </div>
            </div>

            <div className="space-y-3">
              <motion.div
                whileHover={{ scale: 1.02 }}
                className="bg-[var(--color-bg-secondary)] rounded-xl p-3 flex items-center gap-3"
              >
                <Calendar className="w-5 h-5 text-[var(--color-success)]" />
                <div className="flex-1">
                  <div className="text-xs text-[var(--color-text-muted)]">Birth Date</div>
                  {isEditMode ? (
                    <div className="flex items-center gap-2">
                      <input
                        type="date"
                        value={data.birthDate || ""}
                        onChange={(e) => {
                          const value = e.target.value;
                          let computedAge = data.age;
                          if (value) {
                            const date = new Date(value);
                            computedAge = Number.isNaN(date.getTime())
                              ? data.age
                              : Math.max(0, new Date().getFullYear() - date.getFullYear());
                          }
                          updateField({ birthDate: value, age: computedAge });
                        }}
                        className="flex-1 bg-white border border-[var(--color-border)] rounded-lg px-2 py-1 text-sm text-[var(--color-text-primary)]"
                      />
                      <input
                        type="number"
                        min={0}
                        max={18}
                        value={data.age}
                        onChange={(e) => updateField({ age: Number(e.target.value) })}
                        className="w-20 bg-white border border-[var(--color-border)] rounded-lg px-2 py-1 text-sm text-[var(--color-text-primary)]"
                      />
                      <span className="text-xs text-[var(--color-text-muted)]">yrs</span>
                    </div>
                  ) : (
                    <div className="text-sm font-medium text-[var(--color-text-primary)]">
                      {formatDate(data.birthDate)} ({data.age} years)
                    </div>
                  )}
                </div>
              </motion.div>

              <motion.div
                whileHover={{ scale: 1.02 }}
                className="bg-[var(--color-bg-secondary)] rounded-xl p-3 flex items-center gap-3"
              >
                <Hash className="w-5 h-5 text-[var(--color-success)]" />
                <div className="flex-1">
                  <div className="text-xs text-[var(--color-text-muted)]">ID Number</div>
                  {isEditMode ? (
                    <input
                      value={data.idNumber}
                      onChange={(e) => updateField({ idNumber: e.target.value })}
                      className="w-full bg-white border border-[var(--color-border)] rounded-lg px-2 py-1 text-sm text-[var(--color-text-primary)]"
                    />
                  ) : (
                    <div className="text-sm font-medium text-[var(--color-text-primary)]">{data.idNumber}</div>
                  )}
                </div>
              </motion.div>

              <motion.div
                whileHover={{ scale: 1.02 }}
                className="bg-[var(--color-bg-secondary)] rounded-xl p-3 flex items-center gap-3"
              >
                <Shield className="w-5 h-5 text-[var(--color-success)]" />
                <div className="flex-1">
                  <div className="text-xs text-[var(--color-text-muted)]">Code</div>
                  <div className="text-sm font-medium text-[var(--color-text-primary)]">{data.code}</div>
                </div>
              </motion.div>
            </div>
          </motion.div>

          {/* Gallery Card */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="bg-[var(--color-bg-card)] backdrop-blur-sm rounded-3xl p-6 shadow-[var(--shadow-card)] border border-[var(--color-border)]"
          >
            <div className="flex items-center gap-2 mb-4">
              <ImageIcon className="w-5 h-5 text-[var(--color-success)]" />
              <h3 className="font-semibold text-[var(--color-text-primary)]">Documents Gallery</h3>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {galleryItems.map((item) => {
                const isUploading = uploadingType === item.key;
                const meta = documentMetaByType[item.key];
                return (
                  <motion.div
                    key={item.key}
                    whileHover={{ scale: 1.05, y: -4 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => item.url && setSelectedDocumentIndex(documents.findIndex(doc => doc.url === item.url))}
                    className="relative aspect-square rounded-xl overflow-hidden cursor-pointer bg-[var(--color-bg-secondary)] group flex items-center justify-center"
                  >
                    {item.url ? (
                      <>
                        <img src={item.url} alt={item.label} className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all duration-200" />
                      </>
                    ) : (
                      <div className="flex flex-col items-center gap-2 text-[var(--color-text-muted)]">
                        <ImageIcon className="w-8 h-8" />
                        <span className="text-xs">{item.label}</span>
                      </div>
                    )}

                    <div className="absolute bottom-2 left-2 right-2 bg-white/90 backdrop-blur-sm rounded-lg px-2 py-1">
                      <p className="text-xs font-medium text-gray-800">{item.label}</p>
                    </div>

                    {isEditMode && (
                      <div className="absolute top-2 right-2 flex gap-2">
                        {item.url && meta?.id && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteDocument(item.key);
                            }}
                            className="px-2 py-1 rounded-full bg-white text-xs text-red-600 border border-red-200"
                            disabled={deletingDocumentId === meta.id}
                          >
                            {deletingDocumentId === meta.id ? "..." : "Remove"}
                          </button>
                        )}
                        <label
                          className="px-2 py-1 rounded-full bg-white text-xs text-[var(--color-success)] border border-[var(--color-border)] cursor-pointer"
                          onClick={(e) => e.stopPropagation()}
                        >
                          {isUploading ? "Uploading..." : item.url ? "Replace" : "Upload"}
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            disabled={isUploading}
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                handleUploadDocument(item.key, file);
                              }
                              e.currentTarget.value = "";
                            }}
                          />
                        </label>
                      </div>
                    )}
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        </div>

        {/* Right Column - Detailed Info */}
        <div className="lg:col-span-2 space-y-6">
          {/* Guardian Info Card */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="bg-[var(--color-bg-card)] backdrop-blur-sm rounded-3xl p-6 shadow-[var(--shadow-card)] border border-[var(--color-border)]"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-[var(--color-success)]" />
                <h3 className="font-semibold text-[var(--color-text-primary)]">Guardian Information</h3>
              </div>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => onViewGuardian(data.guardian.id)}
                className="px-4 py-2 rounded-full bg-[var(--color-success)]/10 text-[var(--color-success)] text-sm font-medium hover:bg-[var(--color-success)] hover:text-white transition-all duration-200 flex items-center gap-2"
              >
                <span>View Profile</span>
                <ExternalLink className="w-4 h-4" />
              </motion.button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <motion.div
                whileHover={{ scale: 1.02 }}
                className="bg-[var(--color-bg-secondary)] rounded-xl p-4"
              >
                <div className="text-xs text-[var(--color-text-muted)] mb-1">Guardian Name</div>
                <div className="font-medium text-[var(--color-text-primary)] text-lg" dir="rtl">
                  {data.guardian.name}
                </div>
              </motion.div>

              <motion.div
                whileHover={{ scale: 1.02 }}
                className="bg-[var(--color-bg-secondary)] rounded-xl p-4"
              >
                <div className="text-xs text-[var(--color-text-muted)] mb-1">Relation</div>
                {isEditMode ? (
                  <input
                    value={data.guardian.relation}
                    onChange={(e) => updateField({ guardian: { ...data.guardian, relation: e.target.value } })}
                    className="w-full bg-white border border-[var(--color-border)] rounded-lg px-2 py-1 text-sm text-[var(--color-text-primary)]"
                  />
                ) : (
                  <div className="font-medium text-[var(--color-text-primary)] text-lg" dir="rtl">
                    {data.guardian.relation}
                  </div>
                )}
              </motion.div>

              <motion.div
                whileHover={{ scale: 1.02 }}
                className="bg-[var(--color-bg-secondary)] rounded-xl p-4 flex items-center gap-3"
              >
                <Mail className="w-5 h-5 text-[var(--color-success)]" />
                <div className="flex-1 min-w-0">
                  <div className="text-xs text-[var(--color-text-muted)] mb-1">Email</div>
                  <div className="text-sm font-medium text-[var(--color-text-primary)] truncate">
                    {data.guardian.email}
                  </div>
                </div>
              </motion.div>

              <motion.div
                whileHover={{ scale: 1.02 }}
                className="bg-[var(--color-bg-secondary)] rounded-xl p-4 flex items-center gap-3"
              >
                <Phone className="w-5 h-5 text-[var(--color-success)]" />
                <div className="flex-1">
                  <div className="text-xs text-[var(--color-text-muted)] mb-1">Phone Number</div>
                  <div className="text-sm font-medium text-[var(--color-text-primary)]">
                    {data.guardian.phoneNumber}
                  </div>
                </div>
              </motion.div>

              <motion.div
                whileHover={{ scale: 1.02 }}
                className="bg-[var(--color-bg-secondary)] rounded-xl p-4 flex items-center gap-3 md:col-span-2"
              >
                <MapPin className="w-5 h-5 text-[var(--color-success)]" />
                <div className="flex-1">
                  <div className="text-xs text-[var(--color-text-muted)] mb-1">Place</div>
                  {isEditMode ? (
                    <input
                      value={data.guardian.place}
                      onChange={(e) => updateField({ guardian: { ...data.guardian, place: e.target.value } })}
                      className="w-full bg-white border border-[var(--color-border)] rounded-lg px-2 py-1 text-sm text-[var(--color-text-primary)]"
                    />
                  ) : (
                    <div className="text-sm font-medium text-[var(--color-text-primary)]" dir="rtl">
                      {data.guardian.place}
                    </div>
                  )}
                </div>
              </motion.div>
            </div>
          </motion.div>

          {/* Health Status Card */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="bg-[var(--color-bg-card)] backdrop-blur-sm rounded-3xl p-6 shadow-[var(--shadow-card)] border border-[var(--color-border)]"
          >
            <div className="flex items-center gap-2 mb-4">
              <Stethoscope className="w-5 h-5 text-[var(--color-success)]" />
              <h3 className="font-semibold text-[var(--color-text-primary)]">Health Status</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <motion.div
                whileHover={{ scale: 1.02 }}
                className="bg-[var(--color-bg-secondary)] rounded-xl p-4"
              >
                <div className="text-xs text-[var(--color-text-muted)] mb-2">Current Status</div>
                {isEditMode ? (
                  <select
                    value={data.healthStatus}
                    onChange={(e) => updateField({ healthStatus: e.target.value })}
                    className="w-full bg-white border border-[var(--color-border)] rounded-lg px-2 py-1 text-sm text-[var(--color-text-primary)]"
                  >
                    <option value="good">good</option>
                    <option value="needs_attention">needs_attention</option>
                    <option value="critical">critical</option>
                  </select>
                ) : (
                  <div className="text-sm font-medium text-[var(--color-text-primary)]">
                    {data.healthStatus}
                  </div>
                )}
              </motion.div>

              <motion.div
                whileHover={{ scale: 1.02 }}
                className="bg-[var(--color-bg-secondary)] rounded-xl p-4"
              >
                <div className="text-xs text-[var(--color-text-muted)] mb-2">Medical Needs</div>
                <div className="text-sm font-medium text-[var(--color-text-primary)]">
                  {data.medicalNeeds}
                </div>
              </motion.div>
            </div>
          </motion.div>

          {/* Sponsorship Card */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="bg-[var(--color-bg-card)] backdrop-blur-sm rounded-3xl p-6 shadow-[var(--shadow-card)] border border-[var(--color-border)]"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Heart className="w-5 h-5 text-[var(--color-success)]" />
                <h3 className="font-semibold text-[var(--color-text-primary)]">Sponsorship</h3>
              </div>
              {/* Show Assign Sponsor button only if orphan is approved and not sponsored */}
              {data.status === "Approved" && !data.sponsorship.isSponsored && (
                <motion.button
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setShowCreateSponsorshipModal(true)}
                  className="flex items-center gap-2 px-4 py-2 rounded-full bg-[var(--color-success)] text-white text-sm font-medium hover:shadow-[var(--shadow-soft)] transition-all duration-200"
                >
                  <UserPlus className="w-4 h-4" />
                  Assign Sponsor
                </motion.button>
              )}
            </div>

            {data.sponsorship.isSponsored ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <motion.div
                  whileHover={{ scale: 1.02 }}
                  className="bg-gradient-to-br from-[var(--color-success)]/10 to-[var(--color-primary-dark)]/10 rounded-xl p-4 border border-[var(--color-success)]/20"
                >
                  <div className="text-xs text-[var(--color-text-muted)] mb-2">Sponsor Name</div>
                  <button
                    type="button"
                    onClick={() => data.sponsorship.sponsorId && onViewSponsor(data.sponsorship.sponsorId)}
                    className="w-full flex items-center justify-between text-left font-medium text-[var(--color-text-primary)] hover:text-[var(--color-success)] transition-colors"
                    disabled={!data.sponsorship.sponsorId}
                  >
                    <span>
                      {formatSponsorName(
                        data.sponsorship.sponsorName,
                        data.sponsorship.sponsorNickname,
                        data.sponsorship.sponsorDisplayName
                      )}
                    </span>
                    <ExternalLink className="w-4 h-4" />
                  </button>
                </motion.div>

                <motion.div
                  whileHover={{ scale: 1.02 }}
                  className="bg-gradient-to-br from-[var(--color-success)]/10 to-[var(--color-primary-dark)]/10 rounded-xl p-4 border border-[var(--color-success)]/20"
                >
                  <div className="text-xs text-[var(--color-text-muted)] mb-2">Monthly Amount</div>
                  <div className="font-semibold text-[var(--color-success)] text-xl flex items-baseline gap-1">
                    <DollarSign className="w-4 h-4" />
                    {data.sponsorship.monthlyAmount}
                  </div>
                </motion.div>

                <motion.div
                  whileHover={{ scale: 1.02 }}
                  className="bg-gradient-to-br from-[var(--color-success)]/10 to-[var(--color-primary-dark)]/10 rounded-xl p-4 border border-[var(--color-success)]/20"
                >
                  <div className="text-xs text-[var(--color-text-muted)] mb-2">Last Payment</div>
                  <div className="font-medium text-[var(--color-text-primary)]">
                    {formatDate(data.sponsorship.lastPaymentDate)}
                  </div>
                </motion.div>
              </div>
            ) : (
              <motion.div
                whileHover={{ scale: 1.02 }}
                className="bg-[var(--color-bg-secondary)] rounded-xl p-6 text-center"
              >
                <Heart className="w-12 h-12 text-[var(--color-text-muted)] mx-auto mb-3" />
                <p className="text-[var(--color-text-secondary)] mb-1">Not currently sponsored</p>
                {data.status !== "Approved" && (
                  <p className="text-xs text-[var(--color-text-muted)]">
                    Orphan must be approved before sponsorship can be assigned
                  </p>
                )}
              </motion.div>
            )}
          </motion.div>

          {/* Transaction History */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.35 }}
            className="bg-[var(--color-bg-card)] backdrop-blur-sm rounded-3xl p-6 shadow-[var(--shadow-card)] border border-[var(--color-border)]"
          >
            <div className="flex items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-[var(--color-success)]" />
                <h3 className="font-semibold text-[var(--color-text-primary)]">
                  Transaction History ({data.transactions.length})
                </h3>
              </div>
              {hasMoreTransactions && data.sponsorship.sponsorshipId && (
                <button
                  type="button"
                  onClick={() => onViewSponsorship(data.sponsorship.sponsorshipId as string)}
                  className="px-3 py-1.5 rounded-full text-xs font-semibold bg-[var(--color-bg-secondary)] text-[var(--color-text-secondary)] hover:text-[var(--color-success)] hover:border-[var(--color-success)] border border-[var(--color-border)] transition-all"
                >
                  View All
                </button>
              )}
            </div>

            {displayedTransactions.length > 0 ? (
              <div className="space-y-3">
                {displayedTransactions.map((txn) => (
                  <div
                    key={txn.id}
                    className="bg-[var(--color-bg-secondary)] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="text-xs text-[var(--color-text-muted)] mb-1">Sponsor</div>
                      <div className="text-sm font-medium text-[var(--color-text-primary)] truncate">
                        {txn.sponsorDisplayName || "—"}
                      </div>
                      <div className="text-xs text-[var(--color-text-muted)]">{formatDate(txn.date)}</div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <div className="text-sm font-semibold text-[var(--color-success)]">
                          ${txn.amount}
                        </div>
                        <div className="text-xs text-[var(--color-text-muted)]">
                          {txn.paymentMethod || "—"}
                        </div>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${getTransactionStatusColor(txn.status)}`}>
                        {txn.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <TrendingUp className="w-10 h-10 text-[var(--color-text-muted)] mx-auto mb-3" />
                <p className="text-[var(--color-text-secondary)]">No transactions yet</p>
              </div>
            )}
          </motion.div>

          {/* Siblings Card */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="bg-[var(--color-bg-card)] backdrop-blur-sm rounded-3xl p-6 shadow-[var(--shadow-card)] border border-[var(--color-border)]"
          >
            <div className="flex items-center gap-2 mb-4">
              <Users className="w-5 h-5 text-[var(--color-success)]" />
              <h3 className="font-semibold text-[var(--color-text-primary)]">
                Siblings ({data.siblings.length})
              </h3>
            </div>

            <div className="space-y-3">
              {data.siblings.map((sibling, index) => (
                <motion.div
                  key={sibling.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3, delay: 0.05 * index }}
                  whileHover={{ x: 4, scale: 1.01 }}
                  onClick={() => onViewOrphan(sibling.id)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      onViewOrphan(sibling.id);
                    }
                  }}
                  role="button"
                  tabIndex={0}
                  aria-label={`View sibling profile: ${sibling.name}`}
                  className="bg-[var(--color-bg-secondary)] rounded-xl p-4 cursor-pointer"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-[auto_1fr_auto_auto_auto_auto] gap-4 sm:items-center">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      sibling.gender === "Male" 
                        ? "bg-blue-500/20 text-blue-600" 
                        : "bg-pink-500/20 text-pink-600"
                    }`}>
                      <User className="w-5 h-5" />
                    </div>

                    <div className="min-w-0">
                      <div className="font-medium text-[var(--color-text-primary)] truncate">
                        {sibling.name}
                      </div>
                      <div className="text-xs text-[var(--color-text-muted)]">
                        {sibling.id}
                      </div>
                    </div>

                    <div className="text-center">
                      <div className="text-xs text-[var(--color-text-muted)]">Age</div>
                      <div className="text-sm font-medium text-[var(--color-text-primary)]">
                        {sibling.age}
                      </div>
                    </div>

                    <div className="text-center">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getGenderColor(sibling.gender)}`}>
                        {sibling.gender}
                      </span>
                    </div>

                    <div className="text-center">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(sibling.status)}`}>
                        {sibling.status}
                      </span>
                    </div>

                    <div className="text-center">
                      {sibling.isRevised ? (
                        <span className="px-2 py-1 rounded-full text-xs font-medium bg-[var(--color-success)]/10 text-[var(--color-success)]">
                          ✓ Revised
                        </span>
                      ) : (
                        <span className="px-2 py-1 rounded-full text-xs font-medium bg-gray-500/10 text-gray-600">
                          Pending
                        </span>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>

      {/* Document Modal */}
      {selectedDocumentIndex !== null && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setSelectedDocumentIndex(null)}
          className="fixed inset-0 bg-black/90 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 30 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            onClick={(e) => e.stopPropagation()}
            className="max-w-5xl w-full"
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-4">
              <div className="bg-white/10 backdrop-blur-md rounded-full px-6 py-3 flex items-center gap-3">
                <ImageIcon className="w-5 h-5 text-white" />
                <span className="font-semibold text-white">{documents[selectedDocumentIndex].label}</span>
                <span className="text-white/60 text-sm">
                  {selectedDocumentIndex + 1} / {documents.length}
                </span>
              </div>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setSelectedDocumentIndex(null)}
                className="w-12 h-12 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center text-white hover:bg-white/20 transition-colors"
              >
                <span className="text-xl">✕</span>
              </motion.button>
            </div>

            {/* Image Container */}
            <div className="relative bg-white rounded-2xl overflow-hidden shadow-2xl">
              <motion.img
                key={selectedDocumentIndex}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3 }}
                src={documents[selectedDocumentIndex].url}
                alt={documents[selectedDocumentIndex].label}
                className="w-full h-auto max-h-[70vh] object-contain"
              />

              {/* Navigation Arrows Inside Image */}
              {selectedDocumentIndex > 0 && (
                <motion.button
                  whileHover={{ scale: 1.1, x: -4 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => navigateDocument("prev")}
                  className="absolute left-4 top-1/2 -translate-y-1/2 w-14 h-14 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center text-gray-800 hover:bg-white shadow-lg transition-all duration-200"
                >
                  <ArrowLeft className="w-6 h-6" />
                </motion.button>
              )}

              {selectedDocumentIndex < documents.length - 1 && (
                <motion.button
                  whileHover={{ scale: 1.1, x: 4 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => navigateDocument("next")}
                  className="absolute right-4 top-1/2 -translate-y-1/2 w-14 h-14 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center text-gray-800 hover:bg-white shadow-lg transition-all duration-200"
                >
                  <ArrowLeft className="w-6 h-6 rotate-180" />
                </motion.button>
              )}
            </div>

            {/* Keyboard Hint */}
            <div className="mt-4 text-center">
              <p className="text-white/60 text-sm">
                Use <span className="text-white font-medium">← →</span> arrow keys to navigate • Press <span className="text-white font-medium">ESC</span> to close
              </p>
            </div>
          </motion.div>
        </motion.div>
      )}

      {/* Create Sponsorship Modal */}
      {showCreateSponsorshipModal && (
        <CreateSponsorshipModal
          onClose={() => setShowCreateSponsorshipModal(false)}
          orphanId={orphanId}
          orphanName={orphan?.name ?? ""}
        />
      )}

      {/* Status Confirmation Modal */}
      {showStatusConfirmationModal && (
        <StatusConfirmationModal
          status={showStatusConfirmationModal.status}
          onConfirm={showStatusConfirmationModal.onConfirm}
          onCancel={showStatusConfirmationModal.onCancel}
        />
      )}
    </div>
  );
}

interface StatusConfirmationModalProps {
  status: "Approved" | "Incomplete" | "Others";
  onConfirm: (missingDocs?: string[]) => void;
  onCancel: () => void;
}

function StatusConfirmationModal({ status, onConfirm, onCancel }: StatusConfirmationModalProps) {
  const [missingDocs, setMissingDocs] = useState<string[]>([]);
  
  const toggleDoc = (doc: string) => {
    setMissingDocs(prev => 
      prev.includes(doc) 
        ? prev.filter(d => d !== doc)
        : [...prev, doc]
    );
  };
  
  const documents = [
    { id: "photo", label: "Photo", icon: ImageIcon },
    { id: "birthCertificate", label: "Birth Certificate", icon: FileText },
    { id: "fatherDeathCertificate", label: "Father's Death Certificate", icon: FileText },
    { id: "motherDeathCertificate", label: "Mother's Death Certificate", icon: FileText },
  ];
  
  const getStatusConfig = () => {
    switch (status) {
      case "Approved":
        return {
          title: "Approve Orphan Profile?",
          message: "This orphan will be marked as approved and ready for sponsorship assignment. This is an important decision that will make the profile available for sponsor matching.",
          icon: CheckCircle,
          iconColor: "text-green-500",
          iconBg: "bg-green-500/10",
          confirmText: "Approve Profile",
          confirmColor: "bg-green-500 hover:bg-green-600",
        };
      case "Incomplete":
        return {
          title: "Mark as Incomplete?",
          message: "Please select which documents are missing or need to be updated. The profile will be flagged for completion before approval.",
          icon: AlertCircle,
          iconColor: "text-[var(--color-warning)]",
          iconBg: "bg-[var(--color-warning)]/10",
          confirmText: "Mark as Incomplete",
          confirmColor: "bg-[var(--color-warning)] hover:bg-[#d89420]",
        };
      case "Others":
        return {
          title: "Mark as Others?",
          message: "This orphan will be moved to a special category for cases requiring additional review or special handling. You can change this status later if needed.",
          icon: MoreHorizontal,
          iconColor: "text-purple-500",
          iconBg: "bg-purple-500/10",
          confirmText: "Move to Others",
          confirmColor: "bg-purple-500 hover:bg-purple-600",
        };
    }
  };
  
  const config = getStatusConfig();
  const IconComponent = config.icon;
  
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onCancel}
      className="fixed inset-0 bg-black/30 backdrop-blur-md z-50 flex items-center justify-center p-4"
    >
      <motion.div
        initial={{ opacity: 0, y: 40, scale: 0.9 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 40, scale: 0.9 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        onClick={(e) => e.stopPropagation()}
        className="bg-[var(--color-bg-card)] backdrop-blur-xl rounded-3xl p-8 shadow-[var(--shadow-card)] border border-[var(--color-border)] max-w-lg w-full"
      >
        {/* Icon with soft background */}
        <div className="flex justify-center mb-6">
          <div className={`w-20 h-20 rounded-3xl ${config.iconBg} flex items-center justify-center`}>
            <IconComponent className={`w-10 h-10 ${config.iconColor}`} />
          </div>
        </div>
        
        {/* Title */}
        <h3 className="text-2xl font-semibold text-[var(--color-text-primary)] text-center mb-3">
          {config.title}
        </h3>
        
        {/* Message */}
        <p className="text-[var(--color-text-secondary)] text-center mb-8 leading-relaxed">
          {config.message}
        </p>
        
        {/* Missing Documents Checklist - Only for Incomplete status */}
        {status === "Incomplete" && (
          <div className="mb-8 space-y-3">
            <div className="text-sm font-medium text-[var(--color-text-primary)] mb-4">
              Select Missing Documents:
            </div>
            {documents.map((doc) => {
              const DocIcon = doc.icon;
              const isChecked = missingDocs.includes(doc.id);
              return (
                <motion.label
                  key={doc.id}
                  whileHover={{ x: 4 }}
                  className={`flex items-center gap-4 p-4 rounded-2xl cursor-pointer transition-all duration-200 ${
                    isChecked 
                      ? 'bg-[var(--color-warning)]/10 border-2 border-[var(--color-warning)]/30' 
                      : 'bg-[var(--color-bg-secondary)] border-2 border-transparent hover:border-[var(--color-border)]'
                  }`}
                >
                  <div className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all duration-200 ${
                    isChecked 
                      ? 'bg-[var(--color-warning)] border-[var(--color-warning)]' 
                      : 'border-[var(--color-border)] bg-white'
                  }`}>
                    {isChecked && (
                      <motion.svg
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="w-4 h-4 text-white"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={3}
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </motion.svg>
                    )}
                  </div>
                  <DocIcon className={`w-5 h-5 ${isChecked ? 'text-[var(--color-warning)]' : 'text-[var(--color-text-muted)]'}`} />
                  <span className={`text-sm font-medium flex-1 ${
                    isChecked ? 'text-[var(--color-text-primary)]' : 'text-[var(--color-text-secondary)]'
                  }`}>
                    {doc.label}
                  </span>
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => toggleDoc(doc.id)}
                    className="sr-only"
                  />
                </motion.label>
              );
            })}
            {missingDocs.length === 0 && (
              <motion.p
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                className="text-xs text-[var(--color-text-muted)] text-center mt-2"
              >
                Please select at least one document to continue
              </motion.p>
            )}
          </div>
        )}
        
        {/* Actions */}
        <div className="flex gap-4">
          <motion.button
            whileHover={{ scale: 1.02, y: -2 }}
            whileTap={{ scale: 0.98 }}
            onClick={onCancel}
            className="flex-1 px-6 py-4 rounded-2xl bg-[var(--color-bg-secondary)] text-[var(--color-text-primary)] font-medium hover:bg-[var(--color-bg-secondary)]/70 transition-all duration-200 border border-[var(--color-border)]"
          >
            Cancel
          </motion.button>
          <motion.button
            whileHover={{ scale: status === "Incomplete" && missingDocs.length === 0 ? 1 : 1.02, y: status === "Incomplete" && missingDocs.length === 0 ? 0 : -2 }}
            whileTap={{ scale: status === "Incomplete" && missingDocs.length === 0 ? 1 : 0.98 }}
            onClick={() => onConfirm(status === "Incomplete" ? missingDocs : undefined)}
            disabled={status === "Incomplete" && missingDocs.length === 0}
            className={`flex-1 px-6 py-4 rounded-2xl text-white font-medium transition-all duration-200 shadow-lg ${config.confirmColor} disabled:opacity-40 disabled:cursor-not-allowed disabled:shadow-none`}
          >
            {config.confirmText}
          </motion.button>
        </div>
      </motion.div>
    </motion.div>
  );
}
