import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import request from 'supertest';
import { afterAll, beforeAll, expect, test } from 'vitest';
import app from '../src/app.js';

// The first run downloads MongoDB, which can take a few minutes
const FIVE_MINUTES = 5 * 60 * 1000;

const asha = { name: 'Asha', email: 'asha@example.com', password: 'practice123' };
const ben = { name: 'Ben', email: 'ben@example.com', password: 'practice123' };

let database;
let ashaBrowser;
let benBrowser;

beforeAll(async () => {
  process.env.JWT_SECRET = 'only-for-tests';
  database = await MongoMemoryServer.create();
  await mongoose.connect(database.getUri());

  // An agent keeps cookies between requests, like a browser does
  ashaBrowser = request.agent(app);
  benBrowser = request.agent(app);
  await ashaBrowser.post('/api/auth/register').send(asha).expect(201);
  await benBrowser.post('/api/auth/register').send(ben).expect(201);
}, FIVE_MINUTES);

afterAll(async () => {
  await mongoose.disconnect();
  await database?.stop();
});

test('register logs you in and never returns the password', async () => {
  const newBrowser = request.agent(app);
  const details = { name: 'Chitra', email: 'chitra@example.com', password: 'practice123' };

  const res = await newBrowser.post('/api/auth/register').send(details);

  expect(res.status).toBe(201);
  expect(Object.keys(res.body).sort()).toEqual(['email', 'id', 'name']);

  const me = await newBrowser.get('/api/auth/me');
  expect(me.status).toBe(200);
  expect(me.body.email).toBe('chitra@example.com');
});

test('the same email cannot register twice', async () => {
  const res = await request(app).post('/api/auth/register').send(asha);
  expect(res.status).toBe(409);
});

test('login sets an httpOnly cookie', async () => {
  const res = await request(app)
    .post('/api/auth/login')
    .send({ email: asha.email, password: asha.password });

  expect(res.status).toBe(200);
  expect(res.headers['set-cookie'][0]).toMatch(/^token=.+HttpOnly/);
});

test('a wrong password and an unknown email give the same answer', async () => {
  const wrongPassword = await request(app)
    .post('/api/auth/login')
    .send({ email: asha.email, password: 'wrong-password' });
  const unknownEmail = await request(app)
    .post('/api/auth/login')
    .send({ email: 'nobody@example.com', password: 'practice123' });

  expect(wrongPassword.status).toBe(401);
  expect(unknownEmail.status).toBe(401);
  expect(wrongPassword.body).toEqual(unknownEmail.body);
});

test('without a cookie, /me and notes return 401', async () => {
  expect((await request(app).get('/api/auth/me')).status).toBe(401);
  expect((await request(app).get('/api/notes')).status).toBe(401);
});

test("one user cannot see, edit or delete another user's note", async () => {
  const created = await ashaBrowser.post('/api/notes').send({ title: 'Private', content: 'Secret' });
  expect(created.status).toBe(201);
  const url = `/api/notes/${created.body._id}`;

  expect((await benBrowser.get('/api/notes')).body).toEqual([]);
  expect((await benBrowser.patch(url).send({ title: 'Hacked' })).status).toBe(404);
  expect((await benBrowser.delete(url)).status).toBe(404);

  // The note is still there and unchanged
  const notes = (await ashaBrowser.get('/api/notes')).body;
  expect(notes).toHaveLength(1);
  expect(notes[0].title).toBe('Private');
});
