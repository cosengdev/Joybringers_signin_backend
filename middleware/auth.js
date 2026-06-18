const jwt = require('jsonwebtoken')
const protect = (req, res, next) => {
  const h = req.headers.authorization
  if (!h || !h.startsWith('Bearer ')) return res.status(401).json({ message: 'Not authorised. Please log in as admin.' })
  try { req.admin = jwt.verify(h.split(' ')[1], process.env.JWT_SECRET); next() }
  catch { return res.status(401).json({ message: 'Session expired. Please log in again.' }) }
}
module.exports = { protect }
