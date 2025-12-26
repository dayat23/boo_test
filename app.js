import express from 'express';
import { connectDB } from './db.js';
import profileRouter from './routes/profile.js';
import usersRouter from './routes/users.js';
import commentsRouter from './routes/comments.js';

const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// set the view engine to ejs
app.set('view engine', 'ejs');

// Connect to database
await connectDB();

// routes
app.use('/', profileRouter);
app.use('/api/users', usersRouter);
app.use('/api/comments', commentsRouter);

// start server
const server = app.listen(port);
console.log('Express started. Listening on %s', port);

export default app;
