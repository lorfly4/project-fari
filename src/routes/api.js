import { Router } from 'express';
import { storyData } from '../storyData.js';

const router = Router();

router.get('/cerita', (request, response) => {
  response.json(storyData.cerita.map(({ id, judul, subjudul }) => ({ id, judul, subjudul })));
});

router.get('/cerita/:id', (request, response) => {
  const story = storyData.cerita.find(({ id }) => id === request.params.id);
  if (!story) {
    return response.status(404).json({ error: 'Cerita tidak ditemukan' });
  }
  response.json(story);
});

router.get('/darurat', (request, response) => {
  response.json(storyData.nomorDarurat);
});

export default router;
