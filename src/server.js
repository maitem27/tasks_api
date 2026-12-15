import express from 'express';

const app = express();
const port = 3000;

const tasks = [
    { id: 1, title: 'Task 1', description: 'Desc 1',
    status: 'pending'},
    { id: 2, title: 'Task 2', description: 'Desc 2',
    status: 'pending'},
    { id: 3, title: 'Task 3', description: 'Desc3',
    status: 'pending'},
];

app.get('/tasks', (req, res) => {
    res.status(200).json(tasks);
});

app.listen(port, () =>{
    console.log(`Server running on http://localhost:${port}`);
});