require('dotenv').config()
const express = require('express')
const cors = require('cors')
const connectDB = require('./config/db')

const required = ['MONGODB_URI','JWT_SECRET']
required.forEach(k => { if (!process.env[k]) { console.error(`❌ Missing: ${k}`); process.exit(1) } })

const app = express()
connectDB()

const allowed = [process.env.FRONTEND_URL,'http://localhost:3002'].filter(Boolean)
app.use(cors({ origin:(o,cb)=>{ if(!o||allowed.includes(o)) return cb(null,true); cb(new Error('Not allowed by CORS')) }, methods:['GET','POST','PUT','DELETE'], credentials:true }))
app.use(express.json({limit:'10kb'}))

app.use('/api/staff',      require('./routes/staff'))
app.use('/api/attendance', require('./routes/staff'))
app.use('/api/visitor',    require('./routes/visitor'))
app.use('/api/admin',      require('./routes/admin'))

app.get('/api/health', (req,res) => res.json({status:'ok',message:'Joybringers backend running'}))
app.use((req,res) => res.status(404).json({message:`Route ${req.originalUrl} not found`}))
app.use((err,req,res,next) => { console.error(err.stack); res.status(500).json({message:'Something went wrong'}) })

const PORT = process.env.PORT || 5002
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`))
