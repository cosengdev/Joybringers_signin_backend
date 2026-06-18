const mongoose = require('mongoose')
const visitorLogSchema = new mongoose.Schema({
  name:    { type: String, required: true, trim: true },
  phone:   { type: String, required: true, trim: true, index: true },
  host:    { type: String, required: true, trim: true },
  reason:  { type: String, required: true, trim: true },
  signIn:  { type: Date, default: Date.now, index: true },
  signOut: { type: Date, default: null },
}, { timestamps: true })
module.exports = mongoose.model('VisitorLog', visitorLogSchema)
