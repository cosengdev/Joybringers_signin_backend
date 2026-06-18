const mongoose = require('mongoose')
const bcrypt = require('bcryptjs')
const staffSchema = new mongoose.Schema({
  badgeNumber: { type: String, required: true, unique: true, uppercase: true, trim: true, index: true },
  firstName:   { type: String, required: true, trim: true },
  lastName:    { type: String, required: true, trim: true },
  phone:       { type: String, required: true, trim: true },
  role: { type: String, required: true, enum: ['Directors','Operations and Support Team','Digital Strategy and Performance Analysts','Data and Research Analysts','Funding and Resource','Project Managers','Business Analysts','Food Bank Volunteers','Compliance Officers'] },
  isAdmin: { type: Boolean, default: false },
  pin:     { type: String, default: null },
}, { timestamps: true })
staffSchema.pre('save', async function(next) {
  if (!this.isModified('pin') || !this.pin) return next()
  this.pin = await bcrypt.hash(this.pin, 10); next()
})
staffSchema.methods.checkPin = async function(pin) { return bcrypt.compare(pin, this.pin) }
module.exports = mongoose.model('Staff', staffSchema)
