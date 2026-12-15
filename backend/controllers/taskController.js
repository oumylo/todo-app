const db = require('../config/db');

// GET /api/tasks?page=1&limit=5&status=all|todo|done
async function getTasks(req, res) {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 5;
  const offset = (page - 1) * limit;
  const status = req.query.status || 'all';

  let where = 'WHERE user_id = ?';
  if (status === 'todo') where += ' AND done = FALSE';
  if (status === 'done') where += ' AND done = TRUE';

  try {
    const [tasks] = await db.query(
      `SELECT id, title, done, created_at FROM tasks ${where} ORDER BY created_at DESC LIMIT ? OFFSET ?`,
      [req.userId, limit, offset]
    );
    const [[{ total }]] = await db.query(
      `SELECT COUNT(*) AS total FROM tasks ${where}`,
      [req.userId]
    );

    res.json({
      data: tasks,
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error) {
    res.status(500).json({ message: 'Erreur du serveur.' });
  }
}

// POST /api/tasks
async function createTask(req, res) {
  const { title } = req.body;

  if (!title || !title.trim()) {
    return res.status(400).json({ message: 'Le titre de la tâche est obligatoire.' });
  }

  try {
    const [result] = await db.query(
      'INSERT INTO tasks (user_id, title) VALUES (?, ?)',
      [req.userId, title.trim()]
    );
    res.status(201).json({ id: result.insertId, title: title.trim(), done: false });
  } catch (error) {
    res.status(500).json({ message: 'Erreur du serveur.' });
  }
}

// PUT /api/tasks/:id
async function updateTask(req, res) {
  const { id } = req.params;

  try {
    const [rows] = await db.query(
      'SELECT * FROM tasks WHERE id = ? AND user_id = ?',
      [id, req.userId]
    );
    const task = rows[0];

    if (!task) {
      return res.status(404).json({ message: 'Tâche introuvable.' });
    }

    const title = req.body.title !== undefined ? req.body.title.trim() : task.title;
    const done = req.body.done !== undefined ? req.body.done : task.done;

    if (!title) {
      return res.status(400).json({ message: 'Le titre de la tâche est obligatoire.' });
    }

    await db.query('UPDATE tasks SET title = ?, done = ? WHERE id = ?', [title, done, id]);
    res.json({ id: Number(id), title, done: Boolean(done) });
  } catch (error) {
    res.status(500).json({ message: 'Erreur du serveur.' });
  }
}

// DELETE /api/tasks/:id
async function deleteTask(req, res) {
  const { id } = req.params;

  try {
    const [result] = await db.query(
      'DELETE FROM tasks WHERE id = ? AND user_id = ?',
      [id, req.userId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Tâche introuvable.' });
    }
    res.json({ message: 'Tâche supprimée.' });
  } catch (error) {
    res.status(500).json({ message: 'Erreur du serveur.' });
  }
}

module.exports = { getTasks, createTask, updateTask, deleteTask };