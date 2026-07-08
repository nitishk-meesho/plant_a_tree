import express from 'express';
import cors from 'cors';
import './db.js';
import productsRouter from './routes/products.js';
import ordersRouter from './routes/orders.js';
import saplingRouter from './routes/sapling.js';

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());
app.use('/api', productsRouter);
app.use('/api', ordersRouter);
app.use('/api', saplingRouter);

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

app.listen(PORT, () => {
  console.log(`API server listening on http://localhost:${PORT}`);
});
