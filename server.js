const { createServer } = require('http');
const { parse } = require('url');
const next = require('next');
// const path = require('path');
const port = parseInt(process.env.NEXT_PUBLIC_PORT || '3000');
const dev = process.env.NODE_ENV !== 'production';
const app = next({ dev });
const handle = app.getRequestHandler();
// function getIPAdress() {
//   const interfaces = require('os').networkInterfaces();
//   for (let devName in interfaces) {
//     const iface = interfaces[devName];
//     for (let i of iface) {
//       if (i.family === 'IPv4' && i.address !== '127.0.0.1' && !i.internal) {
//         return i.address;
//       }
//     }
//   }
// }
app
  .prepare()
  .then(() => {
    createServer((req, res) => {
      const parsedUrl = parse(req.url, true);

      handle(req, res, parsedUrl);
    }).listen(port, () => {
      if (dev) {
        require('open')(`http://localhost:${port}`);
      }
      console.log(
        `> Server listening at http://localhost:${port}  API request is ${
          process.env.NEXT_PUBLIC_APIENV
        }`
      );
    });
  })
  .catch((ex) => {
    console.error(ex.stack);
    // process.exit(1);
  });
