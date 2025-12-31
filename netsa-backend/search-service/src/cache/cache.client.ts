import Redis from 'ioredis';

const redisUrl = process.env.REDIS_URL;

if (!redisUrl) {
    console.warn('REDIS_URL is not defined, running without Redis or will fail on connection');
}

export const redisClient = new Redis(redisUrl || '', {
    lazyConnect: true,
    retryStrategy: (times) => {
        const delay = Math.min(times * 50, 2000);
        return delay;
    },
});

export const connectRedis = async () => {
    if (!redisUrl) {
        console.log('[search-service] Skipping Redis connection (REDIS_URL not set)');
        return;
    }
    try {
        await redisClient.connect();
        console.log('[search-service] Connected to Redis');
    } catch (error) {
        console.error('Error connecting to Redis:', error);
        // Decide if redis failure is fatal. For search-service using it for caching, maybe not?
        // But usually it is better to be explicit. Let's log error but not exit process immediately unless critical.
    }
};

export const disconnectRedis = async () => {
    try {
        if (redisClient.status === 'ready' || redisClient.status === 'connecting') {
            await redisClient.quit();
            console.log('[search-service] Disconnected from Redis');
        }
    } catch (error) {
        console.error('Error disconnecting from Redis:', error);
    }
};
