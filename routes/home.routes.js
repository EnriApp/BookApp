import { Router } from 'express';
import { index, detail } from '../controllers/home.controller.js';
const router = Router();
router.get('/', index);
router.get('/books/:id', detail);
export default router;
