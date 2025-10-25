import dotenv from 'dotenv';
dotenv.config();
import app from './app.js';

import { query } from './config/db.js';
const PORT = process.env.PORT || 3000;
(async () => {
  try {
    await query('SELECT NOW()');
    console.log('Supabase database connected!');
  } catch (err) {
    console.error('Database connection error:', err);
  }
})();


app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
