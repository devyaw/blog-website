import express from "express";
import 'dotenv/config'
import type { Request, Response, NextFunction } from "express";
import cors from 'cors'
import helmet from 'helmet'
import cookieParser from 'cookie-parser'
import {Redis} from 'ioredis'
import limiter from './middlewares/rateLimit.ts'
import authRateLimiter from './middlewares/rateFlexible.ts'
import authRoutes from './routes/authRoutes.ts'
import blogRoutes from './routes/blogRoutes.ts'


const redis = new Redis(String(process.env.redis_url));

redis.on('connect', () => {
  console.log('Connected to Redis');
});
redis.on('error', (err) => {
  console.error('Redis error:', err);
});
redis.on('ready', () => {
  console.log('Redis is ready to use');
});

const app = express();

app.use(cors())
app.use(helmet())
app.use(limiter)
app.use(express.json());
app.use(cookieParser());
app.use((req: Request, res: Response, next: NextFunction) => {
  req.redisClient = redis;
  next();
});
app.use((req: Request, res: Response, next: NextFunction) => {
 authRateLimiter.consume(req.ip as string)
    .then(() => {
      next();
    })
    .catch(() => {
      res.status(429).json({ message: "Too many requests" });
    });
});

app.use("/auth", authRoutes);
app.use("/blogs", blogRoutes);

const PORT = String(process.env.port);


app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});