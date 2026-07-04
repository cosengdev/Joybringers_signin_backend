const mongoose = require('mongoose')

const adminLogSchema = new mongoose.Schema({
  badgeNumber: { type: String, required: true, uppercase: true, trim: true },
  name:        { type: String, required: true },
  role:        { type: String, required: true },
  loginTime:   { type: Date, default: Date.now },
  logoutTime:  { type: Date, default: null },
}, { timestamps: true })

module.exports = mongoose.model('AdminLog', adminLogSchema)