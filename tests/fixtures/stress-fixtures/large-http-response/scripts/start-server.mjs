import http from 'http';

const server = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/plain' });
  // Generate a large response
  let largeResponse = '';
  for (let i = 0; i < 10000; i++) {
    largeResponse += `This is line number ${i}\n`;
  }
  res.end(largeResponse);
});

server.listen(3000, () => {
  console.log('Server running on http://localhost:3000');
});