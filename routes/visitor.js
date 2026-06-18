const express = require('express')
const router = express.Router()
const VisitorLog = require('../models/VisitorLog')
const { apiLimiter } = require('../middleware/rateLimiter')
const { validateVisitor } = require('../middleware/validate')
router.use(apiLimiter)

function startOfDay() {
  const off=60, now=new Date(), ng=new Date(now.getTime()+off*60*1000), d=new Date(ng)
  d.setUTCHours(0,0,0,0); return new Date(d.getTime()-off*60*1000)
}
const esc = n => new RegExp(`^${n.trim().replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}$`,'i')

router.get('/lookup', async(req,res) => {
  try {
    const {name,phone} = req.query
    if (!name||!phone) return res.status(400).json({message:'Name and phone required'})
    const open = await VisitorLog.findOne({name:{$regex:esc(name)},phone:phone.trim(),signIn:{$gte:startOfDay()},signOut:null})
    res.json({isSignedInToday:!!open})
  } catch { res.status(500).json({message:'Server error'}) }
})

router.post('/signin', validateVisitor, async(req,res) => {
  try {
    const {name,phone,host,reason} = req.body
    const recent = await VisitorLog.findOne({name:name.trim(),phone:phone.trim(),signIn:{$gte:new Date(Date.now()-30000)}})
    if (recent) return res.json({success:true,logId:recent._id})
    const log = await VisitorLog.create({name:name.trim(),phone:phone.trim(),host:host.trim(),reason:reason.trim()})
    res.status(201).json({success:true,logId:log._id})
  } catch { res.status(500).json({message:'Server error'}) }
})

router.post('/signout', async(req,res) => {
  try {
    const {name,phone} = req.body
    if (!name||!phone) return res.status(400).json({message:'Name and phone required'})
    const open = await VisitorLog.findOne({name:{$regex:esc(name)},phone:phone.trim(),signIn:{$gte:startOfDay()},signOut:null}).sort({signIn:-1})
    if (!open) return res.status(404).json({message:'No active visitor session found'})
    open.signOut=new Date(); await open.save()
    res.json({success:true})
  } catch { res.status(500).json({message:'Server error'}) }
})

module.exports = router
