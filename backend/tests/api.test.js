const request = require('supertest');
const app = require('../app');
const db = require('../config/db');

// E-mail unique à chaque lancement
const email = `test${Date.now()}@test.com`;
const password = 'secret123';
let token;
let taskId;

afterAll(async () => {
  await db.query('DELETE FROM users WHERE email = ?', [email]); // supprime aussi ses tâches
  await db.end();
});

describe('Santé de l\'API', () => {
  test('GET /api/health répond ok', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });
});

describe('Authentification', () => {
  test('inscription refusée si des champs manquent', async () => {
    const res = await request(app).post('/api/auth/register').send({ email });
    expect(res.status).toBe(400);
  });

  test('inscription réussie', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Test', email, password });
    expect(res.status).toBe(201);
    expect(res.body.email).toBe(email);
  });

  test('inscription refusée si l\'e-mail existe déjà', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Test', email, password });
    expect(res.status).toBe(409);
  });

  test('connexion refusée avec un mauvais mot de passe', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email, password: 'mauvais' });
    expect(res.status).toBe(401);
  });

  test('connexion réussie et jeton reçu', async () => {
    const res = await request(app).post('/api/auth/login').send({ email, password });
    expect(res.status).toBe(200);
    expect(res.body.token).toBeDefined();
    token = res.body.token;
  });
});

describe('Tâches', () => {
  test('accès refusé sans jeton', async () => {
    const res = await request(app).get('/api/tasks');
    expect(res.status).toBe(401);
  });

  test('création refusée sans titre', async () => {
    const res = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: '' });
    expect(res.status).toBe(400);
  });

  test('création d\'une tâche', async () => {
    const res = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Tâche de test' });
    expect(res.status).toBe(201);
    taskId = res.body.id;
  });

  test('liste paginée', async () => {
    const res = await request(app)
      .get('/api/tasks?page=1&limit=5')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.total).toBe(1);
    expect(res.body.data[0].title).toBe('Tâche de test');
  });

  test('cocher une tâche', async () => {
    const res = await request(app)
      .put(`/api/tasks/${taskId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ done: true });
    expect(res.status).toBe(200);
    expect(res.body.done).toBe(true);
  });

  test('supprimer une tâche', async () => {
    const res = await request(app)
      .delete(`/api/tasks/${taskId}`)
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
  });

  test('tâche introuvable après suppression', async () => {
    const res = await request(app)
      .delete(`/api/tasks/${taskId}`)
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(404);
  });
});