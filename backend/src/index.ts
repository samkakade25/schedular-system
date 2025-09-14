import express, { Request, Response } from 'express';
import router from './routes/recurringSlots';
import Exceptionrouter from './routes/exceptions';

const app = express();
const PORT = 3000;

app.use(express.json());

app.get('/', (req: Request, res: Response) => {
  res.send('API is running');
});

app.use('/api/recurring-slots', router);
app.use('/api/exception', Exceptionrouter)

app.listen(PORT, () => {
  console.log(`Server is running at http://localhost:${PORT}`);
});
