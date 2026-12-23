var express = require('express');
var router = express.Router();

router.get('/', function (_req, res) {
  res.json({
    success: true,
    name: 'SiteCraft Multi-Industry Website Builder API',
    version: '1.0.0',
    status: 'online',
    endpoints: {
      auth: '/api/auth',
      themes: '/api/themes',
      templates: '/api/themes/templates/all',
      website: '/api/website',
      upload: '/api/upload',
      orders: '/api/orders',
      publicSite: '/api/public/site/:slug',
    },
  });
});

router.get('/api/health', function (_req, res) {
  const mongoose = require('mongoose');
  res.json({
    success: true,
    status: 'ok',
    dbState: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    timestamp: new Date().toISOString(),
  });
});

module.exports = router;
