// Adds the starter catalogue. Safe to run again: it updates entries with the
// same slug and never deletes anything.
import mongoose from "mongoose";
import { connectDB } from "../src/database/mongodb";
import { CategoryModel } from "../src/models/category.model";
import { ProductModel } from "../src/models/product.model";
import { IProduct } from "../src/types/product.type";

const categories = [
  { slug: "indoor", name: "Indoor Plants", description: "Foliage plants for living rooms, bedrooms and desks.", order: 1 },
  { slug: "succulents", name: "Succulents", description: "Sun-loving plants that forgive a missed watering.", order: 2 },
  { slug: "flowering", name: "Flowering Plants", description: "Lasting colour for bright corners.", order: 3 },
  { slug: "outdoor", name: "Outdoor Plants", description: "Sun-loving colour for balconies, terraces and gardens.", order: 4 },
  { slug: "planters", name: "Pots and Planters", description: "Breathable pots in clay and stone.", order: 5 },
];

// Sample sales figures, so "Most popular" has something to sort by.
const sold: Record<string, number> = {
  monstera: 142, "snake-plant": 128, "peace-lily": 96, "areca-palm": 61, "zz-plant": 74, haworthia: 88, anthurium: 57,
  "rubber-plant": 49, "spider-plant": 105, "fiddle-leaf": 33, "ficus-ginseng": 27, aloe: 112, "blue-cactus": 38,
  echeveria: 91, "flowering-cactus": 42, "terracotta-pot": 134, "stone-planter": 45, bougainvillea: 69, marigold: 118,
  hibiscus: 83, heather: 24,
};

const plant = (
  slug: string, name: string, category: string, price: number, stock: number, featured: boolean,
  description: string, light?: string, water?: string, petSafe?: boolean
): IProduct => ({
  slug, name, category, price, stock, featured, description, light, water, petSafe,
  sold: sold[slug] ?? 0,
  image: `/images/${slug}.jpg`,
});

const products: IProduct[] = [
  plant("monstera", "Monstera Deliciosa", "indoor", 1200, 12, true, "Iconic split leaves that grow larger and more dramatic every year.", "Bright, indirect light", "Every 1 to 2 weeks", false),
  plant("snake-plant", "Snake Plant", "indoor", 850, 15, true, "Upright, architectural leaves and an exceptionally easy temperament.", "Low to bright light", "Every 2 to 3 weeks", false),
  plant("peace-lily", "Peace Lily", "indoor", 950, 12, true, "Soft white blooms above deep green, arching leaves.", "Medium, indirect light", "About once a week", false),
  plant("areca-palm", "Areca Palm", "indoor", 1500, 8, true, "Feathery fronds that bring height and softness to a bright room.", "Bright, indirect light", "About once a week", true),
  plant("zz-plant", "ZZ Plant", "indoor", 1350, 9, false, "Glossy, deep green stems that cope well with dim rooms.", "Low to bright, indirect light", "Every 2 to 3 weeks", false),
  plant("haworthia", "Zebra Haworthia", "succulents", 550, 18, true, "A compact striped succulent, just right for a windowsill.", "Bright light", "Every 2 to 3 weeks", true),
  plant("anthurium", "Anthurium", "flowering", 1450, 8, true, "Waxy coral-red blooms above heart-shaped leaves.", "Bright, indirect light", "About once a week", false),
  plant("rubber-plant", "Rubber Plant", "indoor", 1100, 10, false, "Thick, polished leaves on a tidy upright stem.", "Bright, indirect light", "Every 1 to 2 weeks", false),
  plant("spider-plant", "Spider Plant", "indoor", 600, 20, false, "Arching striped leaves, and baby plants you can share.", "Bright, indirect light", "About once a week", true),
  plant("fiddle-leaf", "Fiddle Leaf Fig", "indoor", 2400, 4, false, "A sculptural small tree with broad, veined leaves.", "Bright, filtered light", "Every 1 to 2 weeks", false),
  plant("ficus-ginseng", "Ficus Ginseng", "indoor", 1600, 0, false, "A bonsai-style fig with a sculptural exposed root.", "Bright, indirect light", "About once a week", false),
  plant("aloe", "Spotted Aloe", "succulents", 700, 14, false, "Plump, speckled leaves with a neat, upright shape.", "Bright light", "Every 2 to 3 weeks", false),
  plant("blue-cactus", "Blue Column Cactus", "succulents", 650, 11, false, "A blue-green column cactus with golden spines.", "Full sun", "Every 3 to 4 weeks"),
  plant("echeveria", "Echeveria", "succulents", 450, 22, false, "Rosettes of soft blue-green leaves.", "Full sun to bright light", "Every 2 to 3 weeks", true),
  plant("flowering-cactus", "Blooming Barrel Cactus", "flowering", 850, 7, false, "A round cactus topped with vivid pink flowers.", "Full sun", "Every 2 to 3 weeks"),
  plant("bougainvillea", "Bougainvillea", "outdoor", 750, 14, false, "A vigorous climber that covers walls and railings in magenta.", "Full sun", "Once or twice a week", false),
  plant("marigold", "Marigold", "outdoor", 150, 40, false, "Cheerful orange and gold blooms, easy to grow in pots or beds.", "Full sun", "Every 2 to 3 days"),
  plant("hibiscus", "Red Hibiscus", "outdoor", 650, 12, false, "Large, dramatic red flowers on a leafy garden shrub.", "Full sun to part shade", "Every 2 to 3 days"),
  plant("heather", "Garden Heather", "outdoor", 480, 16, false, "Soft spikes of tiny pink flowers for cool balconies.", "Full sun", "About twice a week"),
  plant("terracotta-pot", "Terracotta Pot", "planters", 400, 30, false, "Unglazed clay that lets roots breathe. Plant not included."),
  plant("stone-planter", "Two-tone Stone Planter", "planters", 850, 16, false, "A pale stone planter with a warm base. Plant not included."),
];

const seed = async () => {
  await connectDB();
  const upsert = <T extends { slug: string }>(item: T) => ({
    updateOne: { filter: { slug: item.slug }, update: { $set: item }, upsert: true },
  });
  await CategoryModel.bulkWrite(categories.map(upsert));
  await ProductModel.bulkWrite(products.map(upsert));
  console.log(`Seeded ${categories.length} categories and ${products.length} products.`);
};

seed()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
