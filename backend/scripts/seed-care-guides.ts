// Source-backed starter guides only. Safe to run repeatedly: productSlug is upserted.
import mongoose from "mongoose";
import { connectDB } from "../src/database/mongodb";
import { PlantCareGuideModel } from "../src/models/plant-care-guide.model";
import { IPlantCareGuide } from "../src/types/plant-care-guide.type";

type SeedGuide = Omit<IPlantCareGuide, "_id" | "createdAt" | "updatedAt">;
const reviewed = new Date("2027-01-01T00:00:00.000Z");
const guides: SeedGuide[] = [
  {
    productSlug: "monstera", watering: "Allow the compost to almost dry out, then water thoroughly; avoid leaving the pot standing in water.", light: "Bright, filtered or indirect light; strong direct summer sun can scorch leaves.", humidity: "Prefers warm, humid conditions; very dry air can brown leaf edges.", soil: "Slightly acidic to neutral, free-draining houseplant compost.", repotting: "Repot when roots have filled the container, using a slightly larger pot with drainage.",
    commonProblems: [{ title: "Brown leaf edges", symptoms: "Brown edges or tips on leaves.", possibleCauses: "Very dry air, direct heat or inconsistent watering.", recommendedActions: "Move away from radiators, check soil moisture and improve humidity without keeping the compost waterlogged." }],
    toxicity: "ASPCA lists Monstera deliciosa as toxic to dogs and cats if ingested; keep it out of reach and contact a veterinarian after ingestion.", seasonalAdvice: ["In lower-light winter conditions, check the compost before watering rather than following a fixed calendar."],
    sourceReferences: [{ title: "RHS: Swiss cheese plants", url: "https://www.rhs.org.uk/plants/swiss-cheese-plants" }, { title: "ASPCA: Swiss Cheese Plant", url: "https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/swiss-cheese-plant" }], lastReviewedAt: reviewed, published: true,
  },
  {
    productSlug: "snake-plant", watering: "Allow the compost to dry out completely before watering; avoid overwatering.", light: "Bright filtered light is suitable; all-green forms tolerate lower light.", soil: "Free-draining succulent or cactus compost.", repotting: "Repot only when the plant is pot-bound, using a container with drainage.", propagation: "Can be propagated by division, offsets or leaf cuttings.",
    commonProblems: [], toxicity: "ASPCA lists Snake Plant (Sansevieria trifasciata) as toxic to dogs and cats if ingested; keep it out of reach.", seasonalAdvice: ["Water less often during slower winter growth and let the compost dry between waterings."],
    sourceReferences: [{ title: "RHS: How to grow sansevierias", url: "https://www.rhs.org.uk/plants/sansevieria/growing-guide" }, { title: "ASPCA: Snake Plant", url: "https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/snake-plant" }], lastReviewedAt: reviewed, published: true,
  },
  {
    productSlug: "peace-lily", watering: "Keep the compost moist but not waterlogged; plants may droop when they need water.", light: "Bright, indirect light or partial shade; deep shade can reduce flowering.", humidity: "Prefers higher humidity; dry air may cause leaf browning.", repotting: "Repot when roots have filled the container or the compost dries unusually quickly.",
    commonProblems: [{ title: "Brown leaf edges", symptoms: "Leaf tips or edges turn brown.", possibleCauses: "Very dry air, hot radiators or inconsistent moisture.", recommendedActions: "Move away from heat sources, increase ambient humidity and keep the compost evenly moist without waterlogging." }],
    toxicity: "ASPCA lists Peace Lily (Spathiphyllum) as toxic to dogs and cats if ingested; keep it out of reach.", seasonalAdvice: ["Protect from cold in winter and reduce watering if the compost stays damp for longer."],
    sourceReferences: [{ title: "RHS: Peace lilies", url: "https://www.rhs.org.uk/plants/peace-lilies" }, { title: "ASPCA: Peace Lily", url: "https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/peace-lily" }], lastReviewedAt: reviewed, published: true,
  },
];

const seed = async () => {
  await connectDB();
  await PlantCareGuideModel.bulkWrite(guides.map((guide) => ({ updateOne: { filter: { productSlug: guide.productSlug }, update: { $set: guide }, upsert: true } })));
  console.log(`Seeded ${guides.length} plant care guides.`);
};

seed().catch((error) => { console.error(error); process.exitCode = 1; }).finally(() => mongoose.disconnect());
