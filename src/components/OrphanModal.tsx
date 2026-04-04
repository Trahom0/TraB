import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { orphanSchema } from "../validation/schemas";
import { useForm } from "../hooks/useForm";
import type { Orphan } from "../types";

interface OrphanModalProps {
  orphan: Orphan | null;
  onClose: () => void;
  onSave: (data: Omit<Orphan, "id">) => Promise<void>;
}

const emptyForm: Omit<Orphan, "id"> = {
  name: "",
  age: 0,
  gender: "male",
  guardianId: "",
  guardianName: "",
  educationLevel: "",
  healthStatus: "good",
  sponsorshipStatus: "pending",
  city: "",
  enrollmentDate: new Date().toISOString().split("T")[0],
  medicalRecords: [],
};

export default function OrphanModal({ orphan, onClose, onSave }: OrphanModalProps) {
  const [formData, setFormData] = useState<Omit<Orphan, "id">>(orphan ? { ...orphan } : emptyForm);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { errors, validate, clearErrors } = useForm(orphanSchema);

  useEffect(() => {
    if (orphan) {
      setFormData({ ...orphan });
    }
  }, [orphan]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: name === "age" ? Number(value) : value }));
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
          <h3 className="text-lg font-semibold text-gray-900">{orphan ? "Edit Orphan" : "Add Orphan"}</h3>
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
              <label className="block text-sm font-medium text-gray-700 mb-2">Age *</label>
              <input type="number" name="age" value={formData.age} onChange={handleChange} disabled={isSubmitting} required className="w-full px-4 py-2 border border-gray-300 rounded-lg" />
              {errors.age && <p className="text-xs text-red-500 mt-1">{errors.age}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Gender *</label>
              <select name="gender" value={formData.gender} onChange={handleChange} disabled={isSubmitting} className="w-full px-4 py-2 border border-gray-300 rounded-lg">
                <option value="male">Male</option>
                <option value="female">Female</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Guardian *</label>
              <input name="guardianId" value={formData.guardianId} onChange={handleChange} disabled={isSubmitting} required className="w-full px-4 py-2 border border-gray-300 rounded-lg" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Education Level *</label>
              <input name="educationLevel" value={formData.educationLevel} onChange={handleChange} disabled={isSubmitting} required className="w-full px-4 py-2 border border-gray-300 rounded-lg" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Health Status *</label>
              <select name="healthStatus" value={formData.healthStatus} onChange={handleChange} disabled={isSubmitting} className="w-full px-4 py-2 border border-gray-300 rounded-lg">
                <option value="good">Good</option>
                <option value="needs_attention">Needs attention</option>
                <option value="critical">Critical</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">City *</label>
              <input name="city" value={formData.city} onChange={handleChange} disabled={isSubmitting} required className="w-full px-4 py-2 border border-gray-300 rounded-lg" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Enrollment Date *</label>
              <input type="date" name="enrollmentDate" value={formData.enrollmentDate} onChange={handleChange} disabled={isSubmitting} required className="w-full px-4 py-2 border border-gray-300 rounded-lg" />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} disabled={isSubmitting} className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50">Cancel</button>
            <button type="submit" disabled={isSubmitting} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center gap-2">
              {isSubmitting ? <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>Saving...</> : orphan ? "Update Orphan" : "Create Orphan"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
