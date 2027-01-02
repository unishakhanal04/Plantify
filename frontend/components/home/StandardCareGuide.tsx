import { Product } from "../../types/product.types";
import { PlantCareGuide } from "../../types/plant-care-guide.types";
import PlantCareGuideContent from "../care/PlantCareGuideContent";

export default function StandardCareGuide({ product, guide, loading = false, error = null }: { product: Product; guide: PlantCareGuide | null; loading?: boolean; error?: string | null }) {
  const legacyPetNote = !guide && product.petSafe !== undefined ? (product.petSafe ? "Generally safe for cats and dogs" : "Keep away from pets") : undefined;
  return <div className="mt-6"><PlantCareGuideContent guide={guide} title="Plant Care Guide" description="General guidance for this plant. Your personal care schedule can be adjusted in My Plants." loading={loading} error={error} unavailableMessage="Only basic catalogue notes are available for this plant right now." legacyLight={product.light} legacyWatering={product.water} legacyPetNote={legacyPetNote} /></div>;
}
