import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { sponsorSchema } from "../validation/schemas";
import { useForm } from "../hooks/useForm";
import type { Sponsor } from "../types";

interface SponsorModalProps {
  sponsor: Sponsor | null;
  onClose: () => void;
  onSave: (data: Omit<Sponsor, "id">) => Promise<void>;
}

const emptyForm: Omit<Sponsor, "id"> = {
  name: "",
  email: "",
  phone: "",
  city: "",
  totalContributions: 0,
  activeSponsorships: 0,
  joinDate: new Date().toISOString().split("T")[0],
  preferredPayment: "",
  status: "active",
};

export default function SponsorModal({ sponsor, onClose, onSave }: SponsorModalProps) {
  const [formData, setFormData] = useState<Omit<Sponsor, "id">>(sponsor ? { ...sponsor } : emptyForm);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { errors, validate, clearErrors } = useForm(sponsorSchema);

  useEffect(() => {
    if (sponsor) {
      setFormData({ ...sponsor });
    } else {
      setFormData(emptyForm);
    }
  }, [sponsor]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate(formData)) return;
    setIsSubmitting(true);
    try {
      await onSave(formData);
      clearErrors();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-4 sm:p-6 border-b">
          <h3 className="text-lg font-semibold text-gray-900">{sponsor ? "Edit Sponsor" : "Add Sponsor"}</h3>
          <button onClick={onClose} disabled={isSubmitting} className="text-gray-400 hover:text-gray-600 disabled:opacity-50">
            <X className="w-5 h-5" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Name *</label>
              <input name="name" value={formData.name} onChange={handleChange} disabled={isSubmitting} required className="w-full px-4 py-2 border border-gray-300 rounded-lg" />
              {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Email *</label>
              <input type="email" name="email" value={formData.email} onChange={handleChange} disabled={isSubmitting} required className="w-full px-4 py-2 border border-gray-300 rounded-lg" />
              {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Phone *</label>
              <input name="phone" value={formData.phone} onChange={handleChange} disabled={isSubmitting} required className="w-full px-4 py-2 border border-gray-300 rounded-lg" />
              {errors.phone && <p className="text-xs text-red-500 mt-1">{errors.phone}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">City *</label>
              <input name="city" value={formData.city} onChange={handleChange} disabled={isSubmitting} required className="w-full px-4 py-2 border border-gray-300 rounded-lg" />
              {errors.city && <p className="text-xs text-red-500 mt-1">{errors.city}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Preferred Payment *</label>
              <input name="preferredPayment" value={formData.preferredPayment} onChange={handleChange} disabled={isSubmitting} required className="w-full px-4 py-2 border border-gray-300 rounded-lg" />
              {errors.preferredPayment && <p className="text-xs text-red-500 mt-1">{errors.preferredPayment}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
              <select name="status" value={formData.status} onChange={handleChange} disabled={isSubmitting} className="w-full px-4 py-2 border border-gray-300 rounded-lg">
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>
          <div className="flex items-center justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} disabled={isSubmitting} className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50">Cancel</button>
            <button type="submit" disabled={isSubmitting} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center gap-2">
              {isSubmitting ? <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>Saving...</> : sponsor ? "Update Sponsor" : "Create Sponsor"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
