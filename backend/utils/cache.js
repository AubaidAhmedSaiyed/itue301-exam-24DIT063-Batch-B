const NodeCache = require('node-cache');

// one shared cache for the whole process, 60s TTL
module.exports = new NodeCache({ stdTTL: 60 });
