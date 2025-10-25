import { Router } from 'express';
import { createUser, getUserByEmail } from '../services/user.service.js';
import { loginUser } from '../services/auth.service.js';

const router = Router();

router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: "Email and password required" });
    }

    const exists = await getUserByEmail(email);
    if (exists) return res.status(409).json({ error: "Email already used" });

    const newUser = await createUser({ name, email, password });
    res.status(201).json(newUser);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const { token, user } = await loginUser(email, password);
    res.json({ token, user });
  } catch (err) {
    res.status(401).json({ error: err.message });
  }
});

export default router;
