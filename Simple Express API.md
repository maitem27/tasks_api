# Atelier: une API de tâches avec Express

Vous reconstruisez avec Express l'API que vous avez écrite à la main avec le module `http` de Node.js. Les tâches restent en mémoire, dans un tableau: elles reviennent à leur état de départ à chaque redémarrage du serveur.

| Étape | Sujet | Durée |
|---|---|---|
| 1 | Préparer le projet | 10 min |
| 2 | Premier serveur Express | 15 min |
| 3 | Un routeur et un contrôleur | 20 min |
| 4 | Une tâche par son id | 15 min |
| 5 | Créer une tâche: `POST` | 20 min |
| 6 | Modifier une tâche: `PATCH` | 15 min |
| 7 | Supprimer une tâche: `DELETE` | 10 min |

Prérequis: nvm, VS Code, Git et curl.

## 1. Préparer le projet

Objectif: un projet Node.js 24 en ESM, avec Express installé.

1. Créez le dossier du projet:

   ```bash
   mkdir tasks-api
   cd tasks-api
   ```

2. Fixez la version de Node.js:

   ```bash
   nvm install 24
   echo "24" > .nvmrc
   nvm use
   ```

3. Initialisez le dépôt Git et le projet npm:

   ```bash
   git init
   npm init -y
   echo "node_modules/" > .gitignore
   ```

4. Configurez `package.json` comme dans l'atelier Node, avec un serveur dans `src/`:

   ```bash
   npm pkg set type=module
   npm pkg set scripts.dev="node --watch src/server.js"
   npm pkg delete scripts.test main
   ```

5. Installez Express:

   ```bash
   npm install express
   ```

   npm crée le dossier `node_modules/` et ajoute Express dans les `dependencies` de `package.json`.

6. Vérifiez:

   ```bash
   cat package.json
   ```

   Résultat attendu: `"type": "module"`, le script `dev`, et `express` en version 5 dans les `dependencies`.

7. Commitez:

   ```bash
   git add .
   git commit -m "step 1: init"
   ```

## 2. Premier serveur Express

Objectif: `GET /tasks` renvoie la liste des tâches.

1. Créez le dossier `src/` et, dedans, le fichier `server.js`:

   ```javascript
   import express from 'express';

   const app = express();
   const port = 3000;

   const tasks = [
     { id: 1, title: 'Task 1', description: 'Description 1', status: 'pending' },
     { id: 2, title: 'Task 2', description: 'Description 2', status: 'pending' },
     { id: 3, title: 'Task 3', description: 'Description 3', status: 'pending' },
   ];

   app.get('/tasks', (req, res) => {
     res.status(200).json(tasks);
   });

   app.listen(port, () => {
     console.log(`Server running on http://localhost:${port}`);
   });
   ```

   `app.get('/tasks', ...)` remplace le `if (method === 'GET' && pathname === '/tasks')` de l'atelier Node. Express compare la méthode et le chemin pour vous, et appelle la fonction quand ils correspondent.

   `res.json()` remplace notre `sendJson`: il écrit l'en-tête `Content-Type`, transforme les données en JSON et termine la réponse.

2. Lancez le serveur et laissez-le tourner jusqu'à la fin de l'atelier:

   ```bash
   npm run dev
   ```

3. Dans un second terminal, vérifiez:

   ```bash
   curl -i http://localhost:3000/tasks
   curl -i http://localhost:3000/unknown
   ```

   Résultat attendu: `200 OK` avec les trois tâches en JSON, puis `404 Not Found` avec une petite page HTML `Cannot GET /unknown`. Ce 404, c'est Express qui le renvoie quand aucune route ne correspond.

4. Commitez:

   ```bash
   git add .
   git commit -m "step 2: first express server"
   ```

## 3. Un routeur et un contrôleur

Objectif: le même `GET /tasks`, mais rangé comme dans l'atelier Node: les routes d'un côté, le code de chaque route de l'autre.

1. Créez `src/controllers/tasks.controller.js`. Déplacez-y le tableau `tasks` depuis `server.js`, et ajoutez la fonction de la route:

   ```javascript
   const tasks = [
     { id: 1, title: 'Task 1', description: 'Description 1', status: 'pending' },
     { id: 2, title: 'Task 2', description: 'Description 2', status: 'pending' },
     { id: 3, title: 'Task 3', description: 'Description 3', status: 'pending' },
   ];

   export const getTasks = (req, res) => {
     res.status(200).json(tasks);
   };
   ```

2. Créez `src/routes/tasks.routes.js`:

   ```javascript
   import { Router } from 'express';
   import { getTasks } from '../controllers/tasks.controller.js';

   const router = Router();

   router
     .route('/')
     .get(getTasks);

   export { router as tasksRouter };
   ```

   Un `Router` est une table des routes, comme celle de l'étape 12 de l'atelier Node. `.route('/')` regroupe toutes les méthodes d'un même chemin: on y ajoutera `.post()` à l'étape 5.

3. Remplacez tout le contenu de `server.js` par:

   ```javascript
   import express from 'express';
   import { tasksRouter } from './routes/tasks.routes.js';

   const app = express();
   const port = 3000;

   app.use('/tasks', tasksRouter);

   app.listen(port, () => {
     console.log(`Server running on http://localhost:${port}`);
   });
   ```

   `app.use('/tasks', tasksRouter)` branche le routeur sur `/tasks`. Dans le routeur, les chemins partent de là: `/` veut dire `/tasks`, et `/:id` voudra dire `/tasks/:id`.

4. Vérifiez:

   ```bash
   curl -i http://localhost:3000/tasks
   ```

   Résultat attendu: la même réponse qu'à l'étape 2.

5. Commitez:

   ```bash
   git add .
   git commit -m "step 3: router and controller"
   ```

## 4. Une tâche par son id

Objectif: `GET /tasks/:id` renvoie une tâche, ou `404` si elle n'existe pas.

1. Ajoutez à la fin de `tasks.controller.js`:

   ```javascript
   export const getTaskById = (req, res) => {
     const id = Number(req.params.id);
     const task = tasks.find((t) => t.id === id);

     if (!task) {
       return res.status(404).json({ message: 'Task not found' });
     }

     res.status(200).json(task);
   };
   ```

   Express range la valeur de `:id` dans `req.params.id`, comme notre `matchPath` de l'atelier Node. C'est toujours une chaîne de caractères: `Number()` la convertit pour la comparer aux ids des tâches.

   Le `return` arrête la fonction après le `404`, pour ne pas envoyer une deuxième réponse.

2. Dans `tasks.routes.js`, importez `getTaskById` et ajoutez la route, sous la première:

   ```javascript
   import { getTasks, getTaskById } from '../controllers/tasks.controller.js';
   ```

   ```javascript
   router
     .route('/:id')
     .get(getTaskById);
   ```

3. Vérifiez:

   ```bash
   curl -i http://localhost:3000/tasks/2
   curl -i http://localhost:3000/tasks/99
   ```

   Résultat attendu: `200` avec la tâche 2, puis `404` avec `{"message":"Task not found"}`.

4. Commitez:

   ```bash
   git add .
   git commit -m "step 4: task by id"
   ```

## 5. Créer une tâche: `POST`

Objectif: `POST /tasks` ajoute une tâche et répond `201` avec la tâche créée.

1. Dans `server.js`, juste avant `app.use('/tasks', tasksRouter);`, ajoutez:

   ```javascript
   app.use(express.json());
   ```

   Dans l'atelier Node, `readJson` lisait le corps de la requête et le transformait en objet. `express.json()` fait ce travail pour toutes les routes, et range le résultat dans `req.body`. Sans cette ligne, `req.body` vaut `undefined`.

2. Ajoutez à la fin de `tasks.controller.js`:

   ```javascript
   export const createTask = (req, res) => {
     const { title, description } = req.body;
     const id = tasks.length === 0 ? 1 : Math.max(...tasks.map((t) => t.id)) + 1;

     const task = { id, title, description, status: 'pending' };
     tasks.push(task);

     res.status(201).json(task);
   };
   ```

   Le nouvel id est le plus grand id existant plus un. `tasks.length + 1` ne suffit pas: après une suppression, deux tâches pourraient avoir le même id.

3. Dans `tasks.routes.js`, importez `createTask` et ajoutez `.post()` sur la route `/`:

   ```javascript
   router
     .route('/')
     .get(getTasks)
     .post(createTask);
   ```

4. Vérifiez:

   ```bash
   curl -i -X POST http://localhost:3000/tasks -H "Content-Type: application/json" -d '{"title":"Task 4","description":"Description 4"}'
   curl -i http://localhost:3000/tasks
   ```

   Résultat attendu: `201 Created` avec la tâche 4, en statut `pending`, puis la liste avec quatre tâches.

   `express.json()` ne lit que les requêtes qui annoncent du JSON dans l'en-tête `Content-Type`. Sans `-H "Content-Type: application/json"`, `req.body` reste `undefined` et la route plante en `500`.

5. Commitez:

   ```bash
   git add .
   git commit -m "step 5: create a task"
   ```

## 6. Modifier une tâche: `PATCH`

Objectif: `PATCH /tasks/:id` modifie seulement les champs envoyés.

1. Ajoutez à la fin de `tasks.controller.js`:

   ```javascript
   export const updateTask = (req, res) => {
     const id = Number(req.params.id);
     const task = tasks.find((t) => t.id === id);

     if (!task) {
       return res.status(404).json({ message: 'Task not found' });
     }

     const { title, description, status } = req.body;
     task.title = title ?? task.title;
     task.description = description ?? task.description;
     task.status = status ?? task.status;

     res.status(200).json(task);
   };
   ```

   `??` garde l'ancienne valeur quand le champ n'est pas dans le corps. C'est la différence avec `PUT`, qui remplace la tâche entière.

2. Dans `tasks.routes.js`, importez `updateTask` et ajoutez `.patch()` sur la route `/:id`:

   ```javascript
   router
     .route('/:id')
     .get(getTaskById)
     .patch(updateTask);
   ```

3. Vérifiez:

   ```bash
   curl -i -X PATCH http://localhost:3000/tasks/2 -H "Content-Type: application/json" -d '{"status":"done"}'
   curl -i -X PATCH http://localhost:3000/tasks/99 -H "Content-Type: application/json" -d '{"status":"done"}'
   ```

   Résultat attendu: `200` avec la tâche 2, qui garde son titre et sa description, en statut `done`. Puis `404`.

4. Commitez:

   ```bash
   git add .
   git commit -m "step 6: update a task"
   ```

## 7. Supprimer une tâche: `DELETE`

Objectif: `DELETE /tasks/:id` supprime une tâche et répond `204`, sans corps.

1. Ajoutez à la fin de `tasks.controller.js`:

   ```javascript
   export const deleteTask = (req, res) => {
     const id = Number(req.params.id);
     const index = tasks.findIndex((t) => t.id === id);

     if (index === -1) {
       return res.status(404).json({ message: 'Task not found' });
     }

     tasks.splice(index, 1);

     res.status(204).end();
   };
   ```

   Ici on a besoin de la position de la tâche dans le tableau, pas de la tâche: `findIndex` renvoie cette position, ou `-1`. `splice(index, 1)` retire un élément à cette position.

   Une réponse `204` n'a pas de corps: `end()` la termine sans rien envoyer.

2. Dans `tasks.routes.js`, importez `deleteTask` et ajoutez `.delete()` sur la route `/:id`:

   ```javascript
   router
     .route('/:id')
     .get(getTaskById)
     .patch(updateTask)
     .delete(deleteTask);
   ```

3. Vérifiez:

   ```bash
   curl -i -X DELETE http://localhost:3000/tasks/2
   curl -i -X DELETE http://localhost:3000/tasks/2
   curl -i -X POST http://localhost:3000/tasks -H "Content-Type: application/json" -d '{"title":"New task","description":"New description"}'
   ```

   Résultat attendu: `204 No Content`, puis `404`, car la tâche 2 n'existe plus. La tâche créée ensuite reçoit l'id `4`. Avec `tasks.length + 1`, elle aurait reçu l'id `3`, déjà pris par la tâche 3.

4. Commitez:

   ```bash
   git add .
   git commit -m "step 7: delete a task"
   ```

L'API répond maintenant aux cinq routes d'un CRUD: `GET /tasks`, `POST /tasks`, `GET /tasks/:id`, `PATCH /tasks/:id` et `DELETE /tasks/:id`.
