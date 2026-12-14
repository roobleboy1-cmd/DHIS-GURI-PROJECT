import { Router } from 'express';
import { checkMongoHealth } from '../config/mongodb.js';

const router = Router();

router.get('/', async (req, res) => {
  const mongoHealth = await checkMongoHealth();

  res.status(200).json({
    status: 'ok',
    service: 'BUILDEXA API',
    timestamp: new Date().toISOString(),
    database: mongoHealth.connected ? 'connected' : 'disconnected',
    engine: 'MongoDB Atlas (Mongoose)',
    mongodb: mongoHealth,
  });
});

export default router;
