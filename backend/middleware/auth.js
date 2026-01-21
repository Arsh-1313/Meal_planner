const jwt = require('jsonwebtoken');

const auth = (req, res, next) => {
    try {
        const authHeader = req.header('Authorization');

        if (!authHeader) {
            return res.status(401).json({
                message: 'No authentication token, access denied'
            });
        }

        const token = authHeader.replace('Bearer ', '');
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        req.user = decoded;

        // ✅ SAFETY CHECK (prevents crash)
        if (typeof next === 'function') {
            return next();
        }

        return res.status(500).json({
            message: 'Middleware error: next is not a function'
        });

    } catch (error) {
        return res.status(401).json({
            message: 'Token verification failed, authorization denied'
        });
    }
};

module.exports = auth;
