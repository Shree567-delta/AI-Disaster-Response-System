import http from "http";
import { createApp } from "./app";
import { ENV } from "./config/env";
import { initializeSocketIO } from "./sockets";

const app = createApp();
const server = http.createServer(app);

// Initialize real-time WebSocket communication
initializeSocketIO(server);

server.listen(ENV.PORT, () => {
  console.log("==================================================================");
  console.log("🚨 AI DISASTER RESPONSE & RESOURCE ALLOCATION SYSTEM");
  console.log(`📡 Backend API online at: http://localhost:${ENV.PORT}/api/v1`);
  console.log(`⚡ WebSocket real-time updates active on port: ${ENV.PORT}`);
  console.log(`🛡️  Environment: ${ENV.NODE_ENV} | Rate Limiting: Active`);
  console.log("==================================================================");
});
