import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { sponsorshipSchema } from "../validation/schemas";
import { useForm } from "../hooks/useForm";
import type { Sponsorship } from "../types";

interface SponsorshipModalProps {
  sponsorship: Sponsorship | null;
  onClose: () => void;
  onSave: (data: Omit<Sponsorship, "id">) => Promise<void>;
}

const emptyForm: Omit<Sponsorship, "id"> = {
  sponsorId: "",
  sponsorName: "",
  orphanId: "",
  orphanName: "",
  monthlyAmount: 0,
  startDate: new Date().toISOString().split("T")[0],
  status: "pending",
  paymentFrequency: "monthly",
  totalPaid: 0,
};

export default function SponsorshipModal({ sponsorship, onClose, onSave }: SponsorshipModalProps) {
  const [formData, setFormData] = useState<Omit<Sponsorship, "id">>(sponsorship ? { ...sponsorship } : emptyForm);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { errors, validate, clearErrors } = useForm(sponsorshipSchema);

  useEffect(() => {
    if (sponsorship) {
      setFormData({ ...sponsorship });
    } else {
      setFormData(emptyForm);
    }
  }, [sponsorship]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: name === "monthlyAmount" || name === "totalPaid" ? Number(value) : value }));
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
          <h3 className="text-lg font-semibold text-gray-900">{sponsorship ? "Edit Sponsorship" : "Add Sponsorship"}</h3>
          <button onClick={onClose} disabled={isSubmitting} className="text-gray-400 hover:text-gray-600 disabled:opacity-50">
            <X className="w-5 h-5" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Sponsor *</label>
              <input name="sponsorId" value={formData.sponsorId} onChange={handleChange} disabled={isSubmitting} required className="w-full px-4 py-2 border border-gray-300 rounded-lg" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Orphan *</label>
              <input name="orphanId" value={formData.orphanId} onChange={handleChange} disabled={isSubmitting} required className="w-full px-4 py-2 border border-gray-300 rounded-lg" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Monthly Amount *</label>
              <input type="number" name="monthlyAmount" value={formData.monthlyAmount} onChange={handleChange} disabled={isSubmitting} required className="w-full px-4 py-2 border border-gray-300 rounded-lg" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Payment Frequency *</label>
              <select name="paymentFrequency" value={formData.paymentFrequency} onChange={handleChange} disabled={isSubmitting} className="w-full px-4 py-2 border border-gray-300 rounded-lg">
                <option value="monthly">Monthly</option>
                <option value="quarterly">Quarterly</option>
                <option value="annual">Annual</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Start Date *</label>
              <input type="date" name="startDate" value={formData.startDate} onChange={handleChange} disabled={isSubmitting} required className="w-full px-4 py-2 border border-gray-300 rounded-lg" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
              <select name="status" value={formData.status} onChange={handleChange} disabled={isSubmitting} className="w-full px-4 py-2 border border-gray-300 rounded-lg">
                <option value="active">Active</option>
                <option value="pending">Pending</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} disabled={isSubmitting} className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50">Cancel</button>
            <button type="submit" disabled={isSubmitting} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center gap-2">
              {isSubmitting ? <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>Saving...</> : sponsorship ? "Update Sponsorship" : "Create Sponsorship"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
