const jwt = require('jsonwebtoken')

module.exports = (req, res, next) => {

    const token = req.headers.authorization?.split(' ')[1]
    if (!token) return res.status(401).json({
        status: 401,
        message: "access denied",
        data: token
    })
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET)
        req.auth = decoded
        next()
    } catch (error) {
        if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
            return res.status(401).json({
                status: 401,
                message: "expired or invalid token",
                data: error
            })
        }
        return res.status(500).json({
            status: 500,
            message: error.message,
            data : error
        })
    }
}