// Vercel serverless wrapper.
// Mounts the Express app from server.js as a single function. The vercel.json
// rewrite at the project root sends every /api/* request here; Express then
// dispatches to the correct route handler.
//
// We disable Vercel's default body parser so multer can read the raw multipart
// stream on careers/staffing CV uploads. JSON endpoints (contact, callback)
// keep working because server.js installs express.json() itself.
const app = require('../server.js');

module.exports = app;

module.exports.config = {
  api: {
    bodyParser: false
  }
};
