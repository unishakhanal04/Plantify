export interface PlantCareProblem { title: string; symptoms: string; possibleCauses: string; recommendedActions: string; }
export interface PlantCareSource { title: string; url: string; }
export interface PlantCareGuide {
  _id: string;
  productSlug: string;
  watering?: string;
  light?: string;
  humidity?: string;
  temperature?: string;
  soil?: string;
  fertiliser?: string;
  pruning?: string;
  repotting?: string;
  propagation?: string;
  commonProblems: PlantCareProblem[];
  toxicity?: string;
  seasonalAdvice: string[];
  sourceReferences: PlantCareSource[];
  lastReviewedAt: string;
  published: boolean;
}
