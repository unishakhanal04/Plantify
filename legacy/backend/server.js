import dotenv from 'dotenv';
import app from './app.js';
import { connectDatabase } from './config/database.js';

dotenv.config();
const port = process.env.PORT || 5000;

connectDatabase()
  .then(() => app.listen(port, () => console.log(`Plantify API running at http://localhost:${port}`)))
  .catch((error) => {
    console.error('Unable to start Plantify API:', error.message);
    process.exit(1);
  });
