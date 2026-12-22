import http from 'http';

// Simulate slow server startup
setTimeout(() => {
  const server = http.createServer((req, res) => {
    res.writeHead(200, { 'Content-Type': 'text/plain' });
    res.end('Server is running');
  });

  server.listen(3001, () => {
    console.log('Server running on http://localhost:3001');
  });
}, 10000); // 10 seconds delay