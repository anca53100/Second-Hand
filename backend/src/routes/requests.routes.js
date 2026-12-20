import { Router } from 'express';
import {
  createRequest, deleteReceivedRequest, getMyRequest, listMyRequests, listReceivedRequests, updateRequestStatus,
} from '../controllers/requests.controller.js';
import { requireAuth } from '../middlewares/auth.js';

const router = Router();

router.use(requireAuth);

router.get('/', listMyRequests);
router.post('/', createRequest);
// Va antes de /:id para que «received» no se lea como un id.
router.get('/received', listReceivedRequests);
router.get('/:id', getMyRequest);
router.patch('/:id', updateRequestStatus);
router.delete('/:id', deleteReceivedRequest);

export default router;
