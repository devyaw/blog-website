import { RateLimiterRedis } from "rate-limiter-flexible";
import { Redis } from "ioredis";

const redis = new Redis(String(process.env.redis_url));

const authRateLimiter = new RateLimiterRedis({
  storeClient: redis,
  keyPrefix: "rl_auth",
  points: 5,
  duration: 60,
  blockDuration: 60 * 5, 
});

export default authRateLimiter;