import { Router } from 'express';
   import { getTasks } from '../controllers/tasks.controllers.js';

   const router = Router();

   router
     .route('/')
     .get(getTasks);

   export { router as tasksRouter };