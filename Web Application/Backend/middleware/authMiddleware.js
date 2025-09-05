const jwt = require('jsonwebtoken');

const verifyToken = (req, res, next) => {
  const token = req.headers['authorization'];

  if (!token) {
    return res.status(403).json({ message: 'No token provided' });
  }

  jwt.verify(token, '', (err, decoded) => { // add your key
    if (err) {
      return res.status(401).json({ message: 'Failed to authenticate token' });
    }

    // Store user information in request for further use
    req.userId = decoded.id;
    req.userRole = decoded.role;
    next();
  });
};

module.exports = verifyToken;
