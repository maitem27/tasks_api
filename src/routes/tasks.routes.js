import { Router } from 'express';
import { getTasks, getTaskById } from '../controllers/tasks.controllers.js';


   const router = Router();

   router
     .route('/')
     .get(getTasks);

    router
        .route('/:id')
        .get(getTaskById);

   export { router as tasksRouter };