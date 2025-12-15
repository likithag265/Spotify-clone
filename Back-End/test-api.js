const http = require('http');

// Simple test to check if backend is running
const options = {
  hostname: 'localhost',
  port: 5000,
  path: '/api/songs',
  method: 'GET'
};

const req = http.request(options, (res) => {
  console.log(`Status: ${res.statusCode}`);
  res.on('data', (d) => {
    process.stdout.write(d);
  });
});

req.on('error', (error) => {
  console.error('Error connecting to backend:', error.message);
});

req.end();