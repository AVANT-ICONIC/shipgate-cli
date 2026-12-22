import http from 'http';

const server = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/plain' });
  res.end('Server is running');
});

server.listen(3003, () => {
  console.log('Server running on http://localhost:3003');
});

// Simulate an interruption after 5 seconds
setTimeout(() => {
  process.exit(1);
}, 5000);