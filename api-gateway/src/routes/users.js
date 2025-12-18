import express from 'express';
import { messageController } from '../controllers/messageController.js';

const router = express.Router();

// POST /api/users/language - Set user language
router.post('/language', messageController.setUserLanguage);

export default router;

