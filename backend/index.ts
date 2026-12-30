import { connectDB } from "./src/database/mongodb";
import { CONSTANTS } from "./src/config/constant";
import app from "./src/app";

const start = async () => {
  await connectDB();

  app.listen(CONSTANTS.PORT, CONSTANTS.HOST, () => {
    console.log(`Plantify API running on http://${CONSTANTS.HOST}:${CONSTANTS.PORT}`);
  });
};

start().catch((error) => {
  console.error("Unable to start Plantify API:", error);
  process.exit(1);
});
