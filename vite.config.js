import { writeFileSync, mkdirSync } from 'node:fs';

// Dev-server only: lets /_render.html save the rendered stills into public/shots.
const saveShots = {
  name: 'save-shots',
  apply: 'serve',
  configureServer(server) {
    server.middlewares.use('/__save', (req, res) => {
      const name = new URL(req.url, 'http://x').searchParams.get('name') || '';
      if (req.method !== 'POST' || !/^[a-z]+$/.test(name)) { res.statusCode = 400; return res.end(); }
      let body = '';
      req.on('data', (c) => { body += c; });
      req.on('end', () => {
        mkdirSync(`${server.config.root}/public/shots`, { recursive: true });
        writeFileSync(`${server.config.root}/public/shots/${name}.webp`, Buffer.from(body.split(',')[1] || '', 'base64'));
        res.end('ok');
      });
    });
  },
};

export default { plugins: [saveShots], server: { host: '127.0.0.1' } };
