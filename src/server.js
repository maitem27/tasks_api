import express from 'express';
   import { tasksRouter } from './routes/tasks.routes.js';

   const app = express();
   const port = 3000;

    app.use(express.json());
    app.use('/tasks', tasksRouter);

   app.listen(port, () => {
     console.log(`Server running on http://localhost:${port}`);
   });