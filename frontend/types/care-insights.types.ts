export interface CareActivityDaySummary { date: string; total: number; water: number; mist: number; rotate: number; }
export interface CareActivityPlantSummary { plantId: string; total: number; water: number; mist: number; rotate: number; }
export interface CareActivitySummary { from: string; to: string; total: number; byKind: { water: number; mist: number; rotate: number }; byDate: CareActivityDaySummary[]; byPlant: CareActivityPlantSummary[]; oldestRecordedAt?: string; totalRecordsIncluded: number; }
