const https = require('http');

const options = {
  hostname: '187.127.173.41',
  port: 8000,
  path: '/api/v1/deploy?uuid=m99yvma3439endjg0q92htvn&force=true',
  method: 'GET',
  headers: {
    'Authorization': 'Bearer 1|NblxSKuNyaprizjBX36NjTdsbqavZXJxJ0XSTWki5af3d0c9'
  }
};

const req = https.request(options, res => {
  console.log(`statusCode: ${res.statusCode}`);
  res.on('data', d => {
    process.stdout.write(d);
  });
});

req.on('error', error => {
  console.error(error);
});

req.end();
