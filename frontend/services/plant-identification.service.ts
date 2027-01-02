export interface IdentificationCandidate {
  name: string;
  confidence: number;
}

export const plantIdentificationService = {
  async identify(token: string, file: File) {
    const response = await fetch("/api/v1/plant-identification", { method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": file.type }, body: file });
    const result = await response.json().catch(() => null) as { success?: boolean; message?: string; data?: { candidates: IdentificationCandidate[] } } | null;
    if (!response.ok || !result?.success || !result.data) throw new Error(result?.message ?? "We could not identify that photo.");
    return result.data;
  },
};
