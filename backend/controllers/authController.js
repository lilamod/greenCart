const User = require('../models/User')
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')

exports.register = async (req,res,next) => {
  try{
    const { email, password } = req.body
    if(!email || !password) return res.status(400).json({ error: 'email/password required' })
    const existing = await User.findOne({ email })
    if(existing) return res.status(400).json({ error: 'email exists' })
    const hash = await bcrypt.hash(password, 10)
    await User.create({ email, passwordHash: hash })
    res.json({ message: 'registered' })
  }catch(e){ next(e) }
}

exports.login = async (req,res,next) => {
  try{
    const { email, password } = req.body
    if(!email || !password) return res.status(400).json({ error: 'email/password required' })
    const user = await User.findOne({ email })
    if(!user) return res.status(401).json({ error: 'invalid credentials' })
    const ok = await bcrypt.compare(password, user.passwordHash)
    if(!ok) return res.status(401).json({ error: 'invalid credentials' })
    const token = jwt.sign({ userId: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '8h' })
    res.json({ token })
  }catch(e){ next(e) }
}
