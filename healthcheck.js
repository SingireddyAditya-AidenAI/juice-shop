const http = require('http');

const options = {
  host: '127.0.0.1',
  port: 3000,
  path: '/',
  method: 'GET',
  timeout: 4000
};

const req = http.request(options, (res) => {
  if (res.statusCode && res.statusCode < 400) {
    process.exit(0);
  } else {
    process.exit(1);
  }
});

req.on('error', () => process.exit(1));
req.on('timeout', () => { req.destroy(); process.exit(1); });
req.end();
