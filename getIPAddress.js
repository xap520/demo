import os from 'os';

export default () => {
  const interfaces = os.networkInterfaces();
  for (let devName in interfaces) {
    const iface = interfaces[devName];
    for (let i of iface) {
      if (i.family === 'IPv4' && i.address !== '127.0.0.1' && !i.internal) {
        return i.address;
      }
    }
  }
};

// module.exports = () => {
//   const interfaces = require('os').networkInterfaces();
//   for (let devName in interfaces) {
//     const iface = interfaces[devName];
//     for (let i of iface) {
//       if (i.family === 'IPv4' && i.address !== '127.0.0.1' && !i.internal) {
//         return i.address;
//       }
//     }
//   }
// };
