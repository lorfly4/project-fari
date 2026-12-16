import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buatStatus,
  cobaLagi,
  lanjut,
  periksaJawaban,
  tampilkanSoal
} from '../public/js/mesinCerita.js';

const soal = { jawaban: 'B' };

test('jawaban salah menampilkan penjelasan tanpa membuka jawaban benar', () => {
  const state = periksaJawaban(tampilkanSoal(buatStatus()), soal, 'A');
  assert.deepEqual(state, { status: 'penjelasan', indeksBagian: 0, benar: false });
  assert.equal(lanjut(state, 3), state);
});

test('coba lagi mengembalikan soal ke jeda dan menerima jawaban ulang', () => {
  const firstTry = periksaJawaban(tampilkanSoal(buatStatus()), soal, 'A');
  const retry = cobaLagi(firstTry);
  assert.equal(retry.status, 'jeda');
  assert.equal(periksaJawaban(retry, soal, 'B').benar, true);
});

test('jawaban benar melanjutkan bagian dan bagian terakhir menyelesaikan cerita', () => {
  const correct = periksaJawaban(tampilkanSoal(buatStatus()), soal, 'B');
  assert.deepEqual(lanjut(correct, 3), { status: 'putar', indeksBagian: 1, benar: null });
  const last = periksaJawaban(tampilkanSoal(buatStatus(2)), soal, 'B');
  assert.equal(lanjut(last, 3).status, 'selesai');
});
