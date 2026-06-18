const express = require('express')
const router = express.Router()
const jwt = require('jsonwebtoken')
const Staff = require('../models/Staff')
const StaffLog = require('../models/StaffLog')
const VisitorLog = require('../models/VisitorLog')
const { protect } = require('../middleware/auth')
const { loginLimiter } = require('../middleware/rateLimiter')
const { validateAdminLogin } = require('../middleware/validate')

router.post('/login', loginLimiter, validateAdminLogin, async(req,res) => {
  try {
    const {badgeNumber,pin} = req.body
    const admin = await Staff.findOne({badgeNumber:badgeNumber.toUpperCase(),isAdmin:true})
    if (!admin) return res.status(401).json({message:'Invalid badge number or PIN'})
    const ok = await admin.checkPin(pin)
    if (!ok) return res.status(401).json({message:'Invalid badge number or PIN'})
    const token = jwt.sign({badgeNumber:admin.badgeNumber,name:`${admin.firstName} ${admin.lastName}`},process.env.JWT_SECRET,{expiresIn:'8h'})
    res.json({token,badgeNumber:admin.badgeNumber,name:`${admin.firstName} ${admin.lastName}`,role:'Administrator'})
  } catch { res.status(500).json({message:'Server error'}) }
})

router.get('/logs/staff',    protect, async(req,res) => { try { res.json(await StaffLog.find().sort({signIn:-1})) } catch { res.status(500).json({message:'Server error'}) } })
router.get('/logs/visitors', protect, async(req,res) => { try { res.json(await VisitorLog.find().sort({signIn:-1})) } catch { res.status(500).json({message:'Server error'}) } })

module.exports = router
