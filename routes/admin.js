const express = require('express')
const router = express.Router()
const jwt = require('jsonwebtoken')
const Staff = require('../models/Staff')
const StaffLog = require('../models/StaffLog')
const VisitorLog = require('../models/VisitorLog')
const AdminLog = require('../models/AdminLog')
const { protect } = require('../middleware/auth')
const { loginLimiter } = require('../middleware/rateLimiter')
const { validateAdminLogin } = require('../middleware/validate')

// ── POST /api/admin/login ─────────────────────────────────
router.post('/login', loginLimiter, validateAdminLogin, async (req, res) => {
  try {
    const { badgeNumber, pin } = req.body
    const admin = await Staff.findOne({ badgeNumber: badgeNumber.toUpperCase(), isAdmin: true })
    if (!admin) return res.status(401).json({ message: 'Invalid badge number or PIN' })
    const ok = await admin.checkPin(pin)
    if (!ok) return res.status(401).json({ message: 'Invalid badge number or PIN' })

    const token = jwt.sign(
      { badgeNumber: admin.badgeNumber, name: `${admin.firstName} ${admin.lastName}` },
      process.env.JWT_SECRET,
      { expiresIn: '8h' }
    )

    // Record admin login
    const log = await AdminLog.create({
      badgeNumber: admin.badgeNumber,
      name: `${admin.firstName} ${admin.lastName}`,
      role: admin.role,
    })

    res.json({
      token,
      badgeNumber: admin.badgeNumber,
      name: `${admin.firstName} ${admin.lastName}`,
      role: 'Administrator',
      logId: log._id, // send back so frontend can record logout against it
    })
  } catch { res.status(500).json({ message: 'Server error' }) }
})

// ── POST /api/admin/logout ────────────────────────────────
router.post('/logout', protect, async (req, res) => {
  try {
    const { logId } = req.body
    if (logId) {
      await AdminLog.findByIdAndUpdate(logId, { logoutTime: new Date() })
    }
    res.json({ success: true })
  } catch { res.status(500).json({ message: 'Server error' }) }
})

// ── GET /api/admin/logs/staff ─────────────────────────────
router.get('/logs/staff', protect, async (req, res) => {
  try {
    res.json(await StaffLog.find().sort({ signIn: -1 }))
  } catch { res.status(500).json({ message: 'Server error' }) }
})

// ── GET /api/admin/logs/visitors ──────────────────────────
router.get('/logs/visitors', protect, async (req, res) => {
  try {
    res.json(await VisitorLog.find().sort({ signIn: -1 }))
  } catch { res.status(500).json({ message: 'Server error' }) }
})

// ── GET /api/admin/logs/admin ─────────────────────────────
router.get('/logs/admin', protect, async (req, res) => {
  try {
    res.json(await AdminLog.find().sort({ loginTime: -1 }))
  } catch { res.status(500).json({ message: 'Server error' }) }
})

module.exports = router