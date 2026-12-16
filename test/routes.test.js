import test from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import app from '../src/app.js';

test('halaman utama, panduan, darurat, dan daftar cerita merespons', async () => {
  for (const route of ['/', '/cerita', '/panduan', '/darurat']) {
    const response = await request(app).get(route);
    assert.equal(response.status, 200, route);
    assert.match(response.headers['content-type'], /text\/html/);
  }
});

test('semua cerita punya halaman pengantar dan penutup', async () => {
  const response = await request(app).get('/api/cerita');
  assert.equal(response.status, 200);
  assert.equal(response.body.length, 7);
  for (const story of response.body) {
    assert.equal((await request(app).get(`/cerita/${story.id}`)).status, 200);
    assert.equal((await request(app).get(`/cerita/${story.id}/selesai`)).status, 200);
  }
});

test('API menyediakan cerita valid berisi tiga fase dan tiga pilihan tiap soal', async () => {
  const listing = await request(app).get('/api/cerita').expect(200);
  assert.equal(listing.body.length, 7);
  for (const summary of listing.body) {
    const { body } = await request(app).get(`/api/cerita/${summary.id}`).expect(200);
    assert.deepEqual(body.bagian.map(({ fase }) => fase), ['sebelum', 'saat', 'sesudah']);
    for (const part of body.bagian) {
      assert.equal(part.soal.pilihan.length, 3);
      assert.ok(part.soal.pilihan.some(({ id }) => id === part.soal.jawaban));
    }
  }
  assert.deepEqual(Object.keys(listing.body[0]).sort(), ['id', 'judul', 'subjudul']);
});

test('nomor darurat dan respons 404 sesuai kontrak', async () => {
  const emergency = await request(app).get('/api/darurat').expect(200);
  assert.deepEqual(emergency.body.map(({ nomor }) => nomor), ['112', '113']);
  await request(app).get('/api/cerita/tidak-ada').expect(404, { error: 'Cerita tidak ditemukan' });
  await request(app).get('/cerita/tidak-ada').expect(404);
  await request(app).get('/cerita/tidak-ada/selesai').expect(404);
  await request(app).get('/halaman-tidak-ada').expect(404);
});

test('helmet memasang header keamanan', async () => {
  const response = await request(app).get('/');
  assert.equal(response.headers['x-content-type-options'], 'nosniff');
  assert.ok(response.headers['content-security-policy']);
  assert.doesNotMatch(response.headers['content-security-policy'], /upgrade-insecure-requests/);
});

test('stylesheet tersedia dengan nama jamak dan alias tunggal', async () => {
  const [canonical, alias] = await Promise.all([
    request(app).get('/css/styles.css'),
    request(app).get('/css/style.css')
  ]);
  assert.equal(canonical.status, 200);
  assert.equal(alias.status, 200);
  assert.match(canonical.headers['content-type'], /text\/css/);
  assert.equal(alias.text, canonical.text);
});
