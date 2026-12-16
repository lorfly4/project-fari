import express from 'express';
import helmet from 'helmet';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pages from './routes/pages.js';
import api from './routes/api.js';

const currentDirectory = path.dirname(fileURLToPath(import.meta.url));
const publicDirectory = path.join(currentDirectory, '..', 'public');

const app = express();
app.set('view engine', 'ejs');
app.set('views', path.join(currentDirectory, '..', 'views'));
app.use(helmet());
app.get('/css/style.css', (request, response) => {
  response.sendFile(path.join(publicDirectory, 'css', 'styles.css'));
});
app.use(express.static(publicDirectory));
app.use('/api', api);
app.use(pages);
app.use((request, response) => {
  response.status(404).render('layout', {
    title: 'Halaman tidak ditemukan',
    page: '404',
    path: request.path
  });
});
app.use((error, request, response, next) => {
  if (response.headersSent) return next(error);
  response.status(500).render('layout', {
    title: 'Ada kendala',
    page: 'error'
  });
});

app.use(
  helmet({
    contentSecurityPolicy: {
      useDefaults: true,
      directives: {
        'upgrade-insecure-requests': null
      }
    }
  })
);
export default app;
