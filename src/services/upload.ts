import { API_BASE_URL } from "./api";
import { authService } from "./auth";
import { api } from "./api";

class UploadService {
  async uploadDocument(file: File, entityType: string, entityId: string): Promise<{ url: string }> {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("entityType", entityType);
    formData.append("entityId", entityId);

    const response = await fetch(`${API_BASE_URL}/upload`, {
      method: "POST",
      headers: {
        Authorization: authService.getToken() ? `Bearer ${authService.getToken()}` : "",
      },
      body: formData,
    });

    if (!response.ok) {
      throw new Error("Upload failed");
    }

    return response.json();
  }

  async deleteDocument(documentId: string): Promise<void> {
    await api.delete<void>(`/documents/${documentId}`);
  }
}

export const uploadService = new UploadService();
