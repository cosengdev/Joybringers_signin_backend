const express = require('express')
const router = express.Router()
const Staff = require('../models/Staff')
const StaffLog = require('../models/StaffLog')
const { apiLimiter } = require('../middleware/rateLimiter')
const { validateStaff } = require('../middleware/validate')
router.use(apiLimiter)

function startOfDay() {
  const off=60, now=new Date(), ng=new Date(now.getTime()+off*60*1000), d=new Date(ng)
  d.setUTCHours(0,0,0,0); return new Date(d.getTime()-off*60*1000)
}

router.get('/:badgeNumber', async(req,res) => {
  try {
    const badge = req.params.badgeNumber.trim().toUpperCase()
    const staff = await Staff.findOne({badgeNumber:badge})
    if (!staff) return res.status(404).json({message:'Staff not found'})
    const open = await StaffLog.findOne({badgeNumber:badge,signIn:{$gte:startOfDay()},signOut:null})
    res.json({badgeNumber:staff.badgeNumber,firstName:staff.firstName,lastName:staff.lastName,phone:staff.phone,role:staff.role,isSignedInToday:!!open})
  } catch { res.status(500).json({message:'Server error'}) }
})

router.post('/', validateStaff, async(req,res) => {
  try {
    const {badgeNumber,firstName,lastName,phone,role} = req.body
    const exists = await Staff.findOne({badgeNumber:badgeNumber.trim().toUpperCase()})
    if (exists) return res.status(409).json({message:'Badge number already registered'})
    const s = await Staff.create({badgeNumber:badgeNumber.trim().toUpperCase(),firstName:firstName.trim(),lastName:lastName.trim(),phone:phone.trim(),role:role.trim()})
    res.status(201).json({badgeNumber:s.badgeNumber,firstName:s.firstName,lastName:s.lastName,role:s.role})
  } catch { res.status(500).json({message:'Server error'}) }
})

router.post('/attendance/signin', async(req,res) => {
  try {
    const badge = req.body.badgeNumber?.trim().toUpperCase()
    if (!badge) return res.status(400).json({message:'Badge number is required'})
    const staff = await Staff.findOne({badgeNumber:badge})
    if (!staff) return res.status(404).json({message:'Staff not found'})
    const recent = await StaffLog.findOne({badgeNumber:badge,signIn:{$gte:new Date(Date.now()-30000)}})
    if (recent) return res.json({success:true,logId:recent._id})
    const log = await StaffLog.create({badgeNumber:badge,name:`${staff.firstName} ${staff.lastName}`,role:staff.role})
    res.json({success:true,logId:log._id})
  } catch { res.status(500).json({message:'Server error'}) }
})

router.post('/attendance/signout', async(req,res) => {
  try {
    const {badgeNumber,phone} = req.body
    if (!badgeNumber||!phone) return res.status(400).json({message:'Badge and phone are required'})
    const badge = badgeNumber.trim().toUpperCase()
    const staff = await Staff.findOne({badgeNumber:badge})
    if (!staff) return res.status(404).json({message:'Staff not found'})
    if (staff.phone!==phone.trim()) return res.status(401).json({message:'Phone number does not match'})
    const open = await StaffLog.findOne({badgeNumber:badge,signIn:{$gte:startOfDay()},signOut:null}).sort({signIn:-1})
    if (!open) return res.status(404).json({message:'No active sign-in found for today'})
    open.signOut=new Date(); await open.save()
    res.json({success:true})
  } catch { res.status(500).json({message:'Server error'}) }
})

module.exports = router
