import express from 'express';
import { messageController } from '../controllers/messageController.js';

const router = express.Router();

// POST /api/messages/text - Send text message
router.post('/text', messageController.sendTextMessage);

// POST /api/messages/audio - Send audio message
router.post('/audio', messageController.sendAudioMessage);

// GET /api/messages/history - Fetch chat history
router.get('/history', messageController.getChatHistory);

export default router;

