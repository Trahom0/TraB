import { API_BASE_URL } from "./api";
import { authService } from "./auth";

class ExportService {
  async exportToCSV(entityType: string, filters?: Record<string, string | number | undefined>): Promise<Blob> {
    const query = filters ? `?${new URLSearchParams(filters as Record<string, string>).toString()}` : "";
    const response = await fetch(`${API_BASE_URL}/export/${entityType}${query}`, {
      headers: {
        Authorization: authService.getToken() ? `Bearer ${authService.getToken()}` : "",
      },
    });

    if (!response.ok) {
      throw new Error("Export failed");
    }

    return response.blob();
  }

  async exportToPDF(reportType: string, params?: any): Promise<Blob> {
    const response = await fetch(`${API_BASE_URL}/reports/${reportType}/pdf`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: authService.getToken() ? `Bearer ${authService.getToken()}` : "",
      },
      body: params ? JSON.stringify(params) : undefined,
    });

    if (!response.ok) {
      throw new Error("Report generation failed");
    }

    return response.blob();
  }

  downloadFile(blob: Blob, filename: string) {
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  }
}

export const exportService = new ExportService();
