import { Router } from 'express';
import { getTasks, getTaskById, createTask } from '../controllers/tasks.controllers.js';


   const router = Router();

   router
     .route('/')
     .get(getTasks)
     .post(createTask);

    router
        .route('/:id')
        .get(getTaskById);

   export { router as tasksRouter };