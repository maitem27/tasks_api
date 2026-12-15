import { Router } from 'express';
import { getTasks, getTaskById, createTask, updateTask } from '../controllers/tasks.controllers.js';


   const router = Router();

   router
     .route('/')
     .get(getTasks)
     .post(createTask);

    router
        .route('/:id')
        .get(getTaskById)
        .patch(updateTask);

   export { router as tasksRouter };