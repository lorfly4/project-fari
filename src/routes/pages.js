import { Router } from 'express';
import { storyData } from '../storyData.js';

const router = Router();

router.get('/', (request, response) => {
  response.render('layout', {
    title: 'Cerita Siaga',
    page: 'beranda',
    cerita: storyData.cerita
  });
});

router.get('/cerita', (request, response) => {
  response.render('layout', {
    title: 'Pilih cerita',
    page: 'cerita',
    cerita: storyData.cerita
  });
});

router.get('/cerita/:id/selesai', (request, response) => {
  const story = storyData.cerita.find(({ id }) => id === request.params.id);
  if (!story) return response.status(404).render('layout', {
    title: 'Cerita tidak ditemukan',
    page: '404',
    path: request.path
  });
  response.render('layout', {
    title: 'Cerita selesai',
    page: 'selesai',
    cerita: story,
    penutup: storyData.penutup,
    nomorDarurat: storyData.nomorDarurat
  });
});

router.get('/cerita/:id', (request, response) => {
  const story = storyData.cerita.find(({ id }) => id === request.params.id);
  if (!story) return response.status(404).render('layout', {
    title: 'Cerita tidak ditemukan',
    page: '404',
    path: request.path
  });
  response.render('layout', {
    title: story.judul,
    page: 'pemutar',
    cerita: story
  });
});

router.get('/darurat', (request, response) => {
  response.render('layout', {
    title: 'Nomor darurat',
    page: 'darurat',
    nomorDarurat: storyData.nomorDarurat
  });
});

router.get('/panduan', (request, response) => {
  response.render('layout', {
    title: 'Panduan bermain',
    page: 'panduan'
  });
});

export default router;
