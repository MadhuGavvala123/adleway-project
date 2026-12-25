var path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '.env') });
var express = require('express');
var cookieParser = require('cookie-parser');
var logger = require('morgan');
var cors = require('cors');

var indexRouter = require('./routes/index');
var authRouter = require('./routes/auth'); 
var themesRouter = require('./routes/themes');
var websiteRouter = require('./routes/website');
var uploadRouter = require('./routes/upload');
var ordersRouter = require('./routes/orders');
var publicRouter = require('./routes/public');
var { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

var app = express();

const allowedOrigins = (process.env.CLIENT_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map((o) => o.trim().replace(/\/+$/, ''))
  .filter(Boolean);

app.use(
  cors({
    origin: function originCheck(origin, callback) {
      const normalized = origin ? origin.replace(/\/+$/, '') : '';
      if (!normalized || allowedOrigins.includes(normalized) || /^http:\/\/localhost:\d+$/.test(normalized)) {
        return callback(null, true);
      }
      return callback(null, false);
    },
    credentials: true,
  })
);

app.use(logger('dev'));
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());

app.use('/uploads', express.static(path.join(__dirname, 'public', 'uploads')));
app.use(express.static(path.join(__dirname, 'public')));

app.use('/', indexRouter);
app.use('/api/auth', authRouter);
app.use('/api/themes', themesRouter);
app.use('/api/website', websiteRouter);
app.use('/api/upload', uploadRouter);
app.use('/api/orders', ordersRouter);
app.use('/api/public', publicRouter);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
