import { Router } from 'express';
const router = Router();

router.get('/health', (req, res) => {
  res.json({ test: "hello world" });
});

export default router;
