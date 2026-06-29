const http = require('http');

const PORT = process.env.PORT || 8080;

// Serverless handler
module.exports.handler = async (event, context) => {
  console.log('\n=== DChat Callback ===');
  console.log('Time:', new Date().toISOString());
  console.log('Event:', JSON.stringify(event, null, 2));

  try {
    const data = typeof event.body === 'string' ? JSON.parse(event.body) : event.body;
    console.log('Parsed:', JSON.stringify(data, null, 2));
  } catch (e) {
    console.log('Raw body:', event.body);
  }

  return {
    statusCode: 200,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code: 0, message: 'ok' })
  };
};

// Local development server
if (require.main === module) {
  const server = http.createServer((req, res) => {
    if (req.method === 'POST') {
      let body = '';
      req.on('data', chunk => body += chunk);
      req.on('end', async () => {
        const event = { body, httpMethod: req.method, path: req.url };
        const result = await module.exports.handler(event, {});
        res.writeHead(result.statusCode, result.headers);
        res.end(result.body);
      });
    } else if (req.method === 'GET') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ status: 'running', timestamp: new Date().toISOString() }));
    } else {
      res.writeHead(405);
      res.end('Method Not Allowed');
    }
  });

  server.listen(PORT, () => {
    console.log(`DChat Bot Callback Server running at http://localhost:${PORT}`);
  });
}
