import app from './app.js';

const port = Number(process.env.PORT) || 3013;

app.listen(port, () => {
  console.log(`Cerita Siaga berjalan di port ${port}`);
});
