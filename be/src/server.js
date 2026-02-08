const http = require("http");
const app = require("./app");

require("./config/firebase");

const server = http.createServer(app);

const PORT = 5000;
server.listen(PORT, () => {
  console.log(`Server running on port http://localhost:${PORT}`);
});
