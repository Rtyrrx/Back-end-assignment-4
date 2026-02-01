const requestLogger = (req, res, next) => {
    const timestamp = new Date().toISOString();
    const method = req.method;
    const url = req.originalUrl;
    const ip = req.ip || req.connection.remoteAddress;
    const userAgent = req.get('User-Agent') || 'Unknown';

    console.log(` [${timestamp}] ${method} ${url}`);
    console.log(`   IP: ${ip} | User-Agent: ${userAgent.substring(0, 50)}...`);

    const startTime = Date.now();

    res.on('finish', () => {
        const duration = Date.now() - startTime;
        const statusCode = res.statusCode;
        const statusIcon = statusCode >= 400 ? 'negative' : 'positive';

        console.log(`${statusIcon} [${timestamp}] ${method} ${url} - ${statusCode} (${duration}ms)`);
    });

    next();
};

const securityHeaders = (req, res, next) => {
    res.removeHeader('X-Powered-By');

    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('X-XSS-Protection', '1; mode=block');

    next();
};

const rateLimitStore = new Map();

const rateLimiter = (maxRequests = 100, windowMs = 15 * 60 * 1000) => {
    return (req, res, next) => {
        const ip = req.ip || req.connection.remoteAddress;
        const now = Date.now();

        if (!rateLimitStore.has(ip)) {
            rateLimitStore.set(ip, { count: 1, startTime: now });
            return next();
        }

        const record = rateLimitStore.get(ip);

        if (now - record.startTime > windowMs) {
            rateLimitStore.set(ip, { count: 1, startTime: now });
            return next();
        }

        record.count++;

        if (record.count > maxRequests) {
            return res.status(429).json({
                success: false,
                message: 'Too many requests. Please try again later.',
                retryAfter: Math.ceil((record.startTime + windowMs - now) / 1000)
            });
        }

        next();
    };
};

module.exports = {
    requestLogger,
    securityHeaders,
    rateLimiter
};
