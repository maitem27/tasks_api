const tasks = [
     { id: 1, title: 'Task 1', description: 'Description 1', status: 'pending' },
     { id: 2, title: 'Task 2', description: 'Description 2', status: 'pending' },
     { id: 3, title: 'Task 3', description: 'Description 3', status: 'pending' },
   ];

   export const getTasks = (req, res) => {
     res.status(200).json(tasks);
   };

   export const getTaskById = (req,res) => {
    const id = Number(req.params.id);
    const task = tasks.find((t) => t.id === id);

    if(!task){
        return res.status(404).json({ message: 'Task not found'});
    }

    res.status(200).json(task);
   };

   export const createTask = (req,res) => {
    const { title, description } = req.body;
    const id = tasks.length === 0 ? 1 : Math.max(...tasks.map((t) => t.id)) +1;
    const task = { id, title, description, status: 'pending'};
    tasks.push(task);

    res.status(201).json(task);
   };

   export const updateTask = (req, res) => {
    const id = Number(req.params.id);
    const task = tasks.find((t) => t.id === id);

    if(!task){
        return res.status(404).json({ message: 'Task not found'});
    }
    const { title, description, status} = req.body;
    task.title = title ?? task.title;
    task.description = description ?? task.description;
    task.status = status ?? task.status;

    res.status(200).json(task);
   };

   export const deleteTask = (req,res) => {
    const id = Number(req.params.id);
    const index = tasks.findIndex((t) => t.id === id);

    if(index === 1){
        return res.status(404).json({message: 'Task not found'});
    }

    tasks.splice(index, 1);

    res.status(204).end();
   };