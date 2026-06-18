const { body, validationResult } = require('express-validator')
const handle = (req,res,next) => { const e=validationResult(req); if(!e.isEmpty()) return res.status(400).json({message:e.array()[0].msg}); next() }
const validateStaff = [
  body('badgeNumber').trim().notEmpty().withMessage('Badge number is required').matches(/^[A-Z0-9-]+$/i).withMessage('Invalid badge format'),
  body('firstName').trim().notEmpty().withMessage('First name is required').isLength({min:2,max:50}).matches(/^[a-zA-Z\s'-]+$/).withMessage('First name can only contain letters'),
  body('lastName').trim().notEmpty().withMessage('Last name is required').isLength({min:2,max:50}).matches(/^[a-zA-Z\s'-]+$/).withMessage('Last name can only contain letters'),
  body('phone').trim().notEmpty().withMessage('Phone number is required').matches(/^[0-9+\s()-]{7,15}$/).withMessage('Please enter a valid phone number'),
  body('role').trim().notEmpty().withMessage('Role is required'), handle,
]
const validateVisitor = [
  body('name').trim().notEmpty().withMessage('Name is required').isLength({min:2,max:100}),
  body('phone').trim().notEmpty().withMessage('Phone number is required').matches(/^[0-9+\s()-]{7,15}$/).withMessage('Please enter a valid phone number'),
  body('host').trim().notEmpty().withMessage('Please enter who you are visiting'),
  body('reason').trim().notEmpty().withMessage('Reason for visit is required').isLength({min:3,max:200}), handle,
]
const validateAdminLogin = [
  body('badgeNumber').trim().notEmpty().withMessage('Badge number is required'),
  body('pin').trim().notEmpty().withMessage('PIN is required').isLength({min:6,max:10}).withMessage('PIN must be at least 6 digits'), handle,
]
module.exports = { validateStaff, validateVisitor, validateAdminLogin }
