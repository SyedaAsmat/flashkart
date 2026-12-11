import express, { Request, Response } from 'express';
import helmet from 'helmet';
import {rateLimit} from 'express-rate-limit';
import cors from 'cors';

export const app = express();

const limtter = rateLimit( {
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 100, 
  legacyHeaders: false
});


app.use(express.json());
app.use(helmet);
app.use(limtter);
app.use(cors());

app.get('/', (req: Request, res: Response) => {
  res.json({ message: 'FlashKart API is running!' });
});
