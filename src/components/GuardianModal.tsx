import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { guardianSchema } from "../validation/schemas";
import { useForm } from "../hooks/useForm";
import type { GuardianFormData, Guardian } from "../types";

interface GuardianModalProps {
  guardian: Guardian | null;
  onClose: () => void;
  onSave: (data: Omit<Guardian, "id">) => Promise<void> | void;
}

const emptyForm: Omit<Guardian, "id"> = {
  name: "",
  phone: "",
  email: "",
  address: "",
  city: "",
  verificationStatus: "pending",
  orphansCount: 0,
  joinDate: new Date().toISOString(),
  nationalId: "",
  relationshipType: "",
  documents: [],
};

export default function GuardianModal({ guardian, onClose, onSave }: GuardianModalProps) {
  const [formData, setFormData] = useState<Omit<Guardian, "id">>(guardian ? { ...guardian } : emptyForm);
  const { errors, validate, clearErrors } = useForm(guardianSchema);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (guardian) {
      setFormData({ ...guardian });
    } else {
      setFormData(emptyForm);
    }
  }, [guardian]);

  const handleChange = (field: keyof GuardianFormData, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate(formData)) return;
    setSubmitting(true);
    try {
      await onSave(formData);
      clearErrors();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      <motion.div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
        <motion.form
          onSubmit={handleSubmit}
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          className="bg-white rounded-2xl shadow-xl max-w-lg w-full p-4 sm:p-6 space-y-4 max-h-[90vh] overflow-y-auto"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-[var(--color-text-primary)]">{guardian ? "Edit Guardian" : "Add Guardian"}</h3>
            <button type="button" onClick={onClose} className="text-[var(--color-text-secondary)]">✕</button>
          </div>

          {([
            { key: "name", label: "Name", type: "text" },
            { key: "email", label: "Email", type: "email" },
            { key: "phone", label: "Phone", type: "text" },
            { key: "address", label: "Address", type: "text" },
            { key: "city", label: "City", type: "text" },
            { key: "nationalId", label: "National ID", type: "text" },
            { key: "relationshipType", label: "Relationship Type", type: "text" },
          ] as const).map((field) => (
            <div key={field.key}>
              <label className="block text-sm font-medium text-[var(--color-text-primary)] mb-1">{field.label}</label>
              <input
                type={field.type}
                value={(formData as any)[field.key] ?? ""}
                onChange={(e) => handleChange(field.key, e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[var(--color-border)]"
              />
              {errors[field.key] && <p className="text-xs text-red-500 mt-1">{errors[field.key]}</p>}
            </div>
          ))}

          <div className="flex items-center justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="px-4 py-2 rounded-full border border-[var(--color-border)] text-[var(--color-text-secondary)]">Cancel</button>
            <button type="submit" disabled={submitting} className="px-5 py-2 rounded-full bg-[var(--color-success)] text-white disabled:opacity-60">
              {submitting ? "Saving..." : "Save"}
            </button>
          </div>
        </motion.form>
      </motion.div>
    </AnimatePresence>
  );
}
