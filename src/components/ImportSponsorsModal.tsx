import { motion, AnimatePresence } from "motion/react";
import { X, Upload, FileSpreadsheet, CheckCircle, AlertCircle, Loader2, Download } from "lucide-react";
import { useState, useRef } from "react";
import ExcelJS from "exceljs";
import { useCreateSponsor } from "../hooks/useSponsors";
import type { CreateSponsorPayload } from "../types";

interface ImportSponsorsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface SponsorRow {
  name: string;
  nickname?: string;
  email: string;
  phone?: string;
  city?: string;
  preferredPayment?: string;
  status?: string;
  joinDate?: string;
  [key: string]: any;
}

interface ImportResult {
  row: number;
  name: string;
  status: "success" | "error";
  message?: string;
}

export function ImportSponsorsModal({ isOpen, onClose }: ImportSponsorsModalProps) {
  const [file, setFile] = useState<File | null>(null);
  const [sponsors, setSponsors] = useState<SponsorRow[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [results, setResults] = useState<ImportResult[]>([]);
  const [currentStep, setCurrentStep] = useState<"upload" | "preview" | "processing" | "results">("upload");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { mutateAsync: createSponsor } = useCreateSponsor();

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    setFile(selectedFile);

    try {
      const data = await selectedFile.arrayBuffer();
      const workbook = new ExcelJS.Workbook();
      await workbook.xlsx.load(data);

      const worksheet = workbook.worksheets[0];
      const jsonData: SponsorRow[] = [];

      // Get headers from first row
      const headers: string[] = [];
      worksheet.getRow(1).eachCell((cell) => {
        headers.push(cell.value?.toString() || "");
      });

      // Convert rows to JSON objects
      worksheet.eachRow((row, rowNumber) => {
        if (rowNumber === 1) return; // Skip header row

        const rowData: SponsorRow = {} as SponsorRow;
        row.eachCell((cell, colNumber) => {
          const header = headers[colNumber - 1];
          if (header) {
            rowData[header] = cell.value?.toString() || "";
          }
        });

        jsonData.push(rowData);
      });

      setSponsors(jsonData);
      setCurrentStep("preview");
    } catch (error) {
      console.error("Error reading Excel file:", error);
      alert("فشل في قراءة الملف. تأكد من أن الملف بصيغة Excel صحيحة.");
    }
  };

  const handleImport = async () => {
    setIsProcessing(true);
    setCurrentStep("processing");
    const importResults: ImportResult[] = [];

    for (let i = 0; i < sponsors.length; i++) {
      const sponsor = sponsors[i];
      try {
        const payload: CreateSponsorPayload = {
          name: sponsor.name || sponsor.Name || "",
          nickname: sponsor.nickname || sponsor.Nickname || sponsor.اللقب || "",
          email: sponsor.email || sponsor.Email || "",
          phone: sponsor.phone || sponsor.Phone || sponsor.phoneNumber || "",
          city: sponsor.city || sponsor.City || sponsor.country || "",
          preferredPayment: sponsor.preferredPayment || sponsor.PreferredPayment || sponsor.preferred_payment || "bank_transfer",
          status: sponsor.status || sponsor.Status || "active",
          joinDate: sponsor.joinDate || sponsor.JoinDate || sponsor.join_date || new Date().toISOString(),
        };

        if (!payload.name || !payload.email) {
          throw new Error("الاسم والبريد الإلكتروني مطلوبان");
        }

        await createSponsor(payload);
        importResults.push({
          row: i + 2,
          name: payload.name,
          status: "success",
        });
      } catch (error: any) {
        importResults.push({
          row: i + 2,
          name: sponsor.name || sponsor.Name || `Row ${i + 2}`,
          status: "error",
          message: error.message || "فشل في الإضافة",
        });
      }
    }

    setResults(importResults);
    setCurrentStep("results");
    setIsProcessing(false);
  };

  const handleClose = () => {
    setFile(null);
    setSponsors([]);
    setResults([]);
    setCurrentStep("upload");
    onClose();
  };

  const successCount = results.filter((r) => r.status === "success").length;
  const errorCount = results.filter((r) => r.status === "error").length;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          onClick={handleClose}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="bg-[var(--color-bg-card)] rounded-3xl shadow-[var(--shadow-glass)] border border-[var(--color-border)] w-full max-w-4xl max-h-[90vh] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-[var(--color-border)]">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-[var(--color-success)]/15 flex items-center justify-center">
                  <FileSpreadsheet className="w-6 h-6 text-[var(--color-success)]" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-[var(--color-text-primary)]">Import Sponsors from Excel</h3>
                  <p className="text-sm text-[var(--color-text-muted)]">
                    {currentStep === "upload" && "اختر ملف Excel يحتوي على بيانات الكفلاء"}
                    {currentStep === "preview" && `${sponsors.length} كفيل جاهز للاستيراد`}
                    {currentStep === "processing" && "جاري استيراد البيانات..."}
                    {currentStep === "results" && `تم الانتهاء - ${successCount} نجح، ${errorCount} فشل`}
                  </p>
                </div>
              </div>
              <button
                onClick={handleClose}
                className="p-2 rounded-xl hover:bg-[var(--color-bg-secondary)] transition-colors"
                disabled={isProcessing}
              >
                <X className="w-5 h-5 text-[var(--color-text-muted)]" />
              </button>
            </div>

            {/* Content */}
            <div className="p-6 overflow-y-auto max-h-[calc(90vh-200px)]">
              {/* Upload Step */}
              {currentStep === "upload" && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-4"
                >
                  <div className="bg-[var(--color-bg-secondary)] rounded-xl p-4 flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-[var(--color-text-primary)] mb-1">
                        تحميل النموذج
                      </p>
                      <p className="text-xs text-[var(--color-text-muted)]">
                        قم بتحميل ملف Excel النموذجي مع أمثلة وتعليمات
                      </p>
                    </div>
                    <a
                      href="/sponsor-import-template.xlsx"
                      download="sponsor-import-template.xlsx"
                      className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[var(--color-success)] text-white text-sm font-medium hover:shadow-[var(--shadow-soft)] transition-all"
                    >
                      <Download className="w-4 h-4" />
                      تحميل
                    </a>
                  </div>

                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="border-2 border-dashed border-[var(--color-border)] rounded-2xl p-12 text-center cursor-pointer hover:border-[var(--color-success)] transition-colors"
                  >
                    <Upload className="w-12 h-12 text-[var(--color-text-muted)] mx-auto mb-4" />
                    <p className="text-[var(--color-text-primary)] font-medium mb-2">
                      انقر لاختيار ملف Excel
                    </p>
                    <p className="text-sm text-[var(--color-text-muted)]">
                      يجب أن يحتوي الملف على أعمدة: Name, Nickname, Email, Phone, City, PreferredPayment, Status
                    </p>
                    {file && (
                      <p className="mt-4 text-sm text-[var(--color-success)]">
                        تم اختيار: {file.name}
                      </p>
                    )}
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".xlsx,.xls"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </motion.div>
              )}

              {/* Preview Step */}
              {currentStep === "preview" && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-4"
                >
                  <div className="bg-[var(--color-bg-secondary)] rounded-xl p-4">
                    <p className="text-sm text-[var(--color-text-secondary)]">
                      سيتم استيراد <span className="font-semibold text-[var(--color-success)]">{sponsors.length}</span> كفيل
                    </p>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-[var(--color-border)]">
                          <th className="text-right p-3 text-[var(--color-text-muted)]">#</th>
                          <th className="text-right p-3 text-[var(--color-text-muted)]">Name</th>
                          <th className="text-right p-3 text-[var(--color-text-muted)]">Nickname</th>
                          <th className="text-right p-3 text-[var(--color-text-muted)]">Email</th>
                          <th className="text-right p-3 text-[var(--color-text-muted)]">Phone</th>
                        </tr>
                      </thead>
                      <tbody>
                        {sponsors.slice(0, 10).map((sponsor, idx) => (
                          <tr key={idx} className="border-b border-[var(--color-border)]">
                            <td className="p-3 text-[var(--color-text-muted)]">{idx + 1}</td>
                            <td className="p-3 text-[var(--color-text-primary)]">{sponsor.name || sponsor.Name}</td>
                            <td className="p-3 text-[var(--color-text-secondary)]">{sponsor.nickname || sponsor.Nickname || sponsor.اللقب || "-"}</td>
                            <td className="p-3 text-[var(--color-text-secondary)]">{sponsor.email || sponsor.Email}</td>
                            <td className="p-3 text-[var(--color-text-secondary)]">{sponsor.phone || sponsor.Phone}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    {sponsors.length > 10 && (
                      <p className="text-sm text-[var(--color-text-muted)] text-center mt-4">
                        و {sponsors.length - 10} كفيل آخرين...
                      </p>
                    )}
                  </div>
                </motion.div>
              )}

              {/* Processing Step */}
              {currentStep === "processing" && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex flex-col items-center justify-center py-12"
                >
                  <Loader2 className="w-12 h-12 text-[var(--color-success)] animate-spin mb-4" />
                  <p className="text-[var(--color-text-primary)] font-medium">جاري الاستيراد...</p>
                  <p className="text-sm text-[var(--color-text-muted)] mt-2">
                    {results.length} / {sponsors.length}
                  </p>
                </motion.div>
              )}

              {/* Results Step */}
              {currentStep === "results" && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-4"
                >
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-green-500/10 rounded-xl p-4">
                      <div className="flex items-center gap-2 mb-1">
                        <CheckCircle className="w-5 h-5 text-green-600" />
                        <span className="text-sm text-[var(--color-text-muted)]">نجح</span>
                      </div>
                      <p className="text-2xl font-semibold text-green-600">{successCount}</p>
                    </div>
                    <div className="bg-red-500/10 rounded-xl p-4">
                      <div className="flex items-center gap-2 mb-1">
                        <AlertCircle className="w-5 h-5 text-red-600" />
                        <span className="text-sm text-[var(--color-text-muted)]">فشل</span>
                      </div>
                      <p className="text-2xl font-semibold text-red-600">{errorCount}</p>
                    </div>
                  </div>

                  {errorCount > 0 && (
                    <div className="space-y-2">
                      <p className="text-sm font-medium text-[var(--color-text-primary)]">الأخطاء:</p>
                      <div className="max-h-60 overflow-y-auto space-y-2">
                        {results
                          .filter((r) => r.status === "error")
                          .map((result, idx) => (
                            <div key={idx} className="bg-red-500/10 rounded-lg p-3">
                              <p className="text-sm text-[var(--color-text-primary)] font-medium">
                                Row {result.row}: {result.name}
                              </p>
                              <p className="text-xs text-red-600 mt-1">{result.message}</p>
                            </div>
                          ))}
                      </div>
                    </div>
                  )}
                </motion.div>
              )}
            </div>

            {/* Footer */}
            <div className="flex items-center justify-end gap-3 p-6 border-t border-[var(--color-border)]">
              {currentStep === "upload" && (
                <button
                  onClick={handleClose}
                  className="px-5 py-2.5 rounded-xl bg-[var(--color-bg-secondary)] text-[var(--color-text-secondary)] font-medium hover:bg-[var(--color-border)] transition-colors"
                >
                  إلغاء
                </button>
              )}

              {currentStep === "preview" && (
                <>
                  <button
                    onClick={() => setCurrentStep("upload")}
                    className="px-5 py-2.5 rounded-xl bg-[var(--color-bg-secondary)] text-[var(--color-text-secondary)] font-medium hover:bg-[var(--color-border)] transition-colors"
                  >
                    رجوع
                  </button>
                  <button
                    onClick={handleImport}
                    className="px-5 py-2.5 rounded-xl bg-[var(--color-success)] text-white font-medium hover:shadow-[var(--shadow-soft)] transition-all"
                  >
                    استيراد {sponsors.length} كفيل
                  </button>
                </>
              )}

              {currentStep === "results" && (
                <button
                  onClick={handleClose}
                  className="px-5 py-2.5 rounded-xl bg-[var(--color-success)] text-white font-medium hover:shadow-[var(--shadow-soft)] transition-all"
                >
                  إغلاق
                </button>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
