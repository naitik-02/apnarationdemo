import Redis from "ioredis";

let redis;

if (!global.redis) {
  redis = new Redis({
    host: "127.0.0.1",
    port: 6379,
  });
  global.redis = redis;
} else {
  redis = global.redis;
}

export default redis;
