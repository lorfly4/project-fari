import {
  buatStatus,
  cobaLagi,
  lanjut,
  periksaJawaban,
  tampilkanSoal
} from './mesinCerita.js';
import { ceritaSelesai } from './progres.js';

const root = document.querySelector('[data-pemutar]');

if (root) {
  jalankanPemutar(root);
}

async function jalankanPemutar(container) {
  const storyId = container.dataset.ceritaId;
  const stage = container.querySelector('[data-tampilan]');
  let story;
  let state;

  try {
    const response = await fetch(`/api/cerita/${encodeURIComponent(storyId)}`);
    if (!response.ok) throw new Error('Cerita tidak dapat dimuat.');
    story = await response.json();
    state = buatStatus();
    gambar();
  } catch {
    stage.innerHTML = '<p role="alert">Cerita belum bisa dibuka. Periksa koneksi lalu coba lagi.</p>';
  }

  function gambar() {
    const part = story.bagian[state.indeksBagian];
    if (state.status === 'putar') {
      const scene = part.media
        ? `<video class="video-cerita" controls playsinline aria-label="Animasi: ${aman(part.judulFase)}"><source src="${aman(part.media)}"></video>
           <p class="teks-bantu">Putar animasi. Soal akan muncul setelah video selesai.</p>`
        : `<div class="ilustrasi" role="img" aria-label="Ilustrasi cerita: ${aman(part.animasi)}"><span class="label-kecil">Bayangkan adegannya</span><p>${aman(part.animasi)}</p></div>
           <button class="tombol tombol-utama" type="button" data-aksi="soal">Lihat soal</button>`;
      stage.innerHTML = `
        <p class="fase">${aman(part.judulFase)} · Bagian ${state.indeksBagian + 1} dari ${story.bagian.length}</p>
        <h2>${aman(story.judul)}</h2>
        ${scene}
        <section class="dialog" aria-label="Cerita">
          ${part.dialog.map(({ tokoh, teks }) => `<p><strong>${aman(tokoh)}:</strong> ${aman(teks)}</p>`).join('')}
        </section>`;
      stage.querySelector('[data-aksi="soal"]')?.addEventListener('click', bukaSoal);
      stage.querySelector('video')?.addEventListener('ended', bukaSoal);
      return;
    }

    if (state.status === 'jeda') {
      stage.innerHTML = `
        <p class="fase">${aman(part.judulFase)} · Bagian ${state.indeksBagian + 1} dari ${story.bagian.length}</p>
        <section class="soal">
          <h2>${aman(part.soal.pertanyaan)}</h2>
          <div class="pilihan">${part.soal.pilihan.map(({ id, teks }) => `
            <button class="pilihan-tombol" type="button" data-pilihan="${aman(id)}">
              <span class="huruf-pilihan">${aman(id)}</span><span>${aman(teks)}</span>
            </button>`).join('')}
          </div>
        </section>
        <p class="umpan-balik" aria-live="polite" data-umpan-balik></p>`;
      stage.querySelectorAll('[data-pilihan]').forEach((button) => {
        button.addEventListener('click', () => {
          state = periksaJawaban(state, part.soal, button.dataset.pilihan);
          gambar();
        });
      });
      return;
    }

    if (state.status === 'penjelasan') {
      const benar = state.benar;
      stage.innerHTML = `
        <section class="umpan-balik ${benar ? 'umpan-benar' : 'umpan-salah'}" aria-live="polite">
          <p class="hasil"><span aria-hidden="true">${benar ? '✓' : '✕'}</span> ${benar ? 'Benar!' : 'Belum tepat, coba lagi.'}</p>
          <p>${aman(part.soal.penjelasan)}</p>
        </section>
        <button class="tombol tombol-utama" type="button" data-aksi="lanjut">${benar ? 'Lanjut' : 'Coba lagi'}</button>`;
      stage.querySelector('[data-aksi="lanjut"]').addEventListener('click', () => {
        if (benar) {
          state = lanjut(state, story.bagian.length);
          if (state.status === 'selesai') {
            ceritaSelesai(story.id);
            window.location.assign(`/cerita/${encodeURIComponent(story.id)}/selesai`);
            return;
          }
        } else {
          state = cobaLagi(state);
        }
        gambar();
      });
    }
  }

  function bukaSoal() {
    state = tampilkanSoal(state);
    gambar();
  }
}

function aman(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[character]);
}
