const mongoose = require('mongoose')
const staffLogSchema = new mongoose.Schema({
  badgeNumber: { type: String, required: true, uppercase: true, trim: true, index: true },
  name:    { type: String, required: true },
  role:    { type: String, required: true },
  signIn:  { type: Date, default: Date.now, index: true },
  signOut: { type: Date, default: null },
}, { timestamps: true })
module.exports = mongoose.model('StaffLog', staffLogSchema)
