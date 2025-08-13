const jwt = require('jsonwebtoken')
module.exports = (req,res,next)=>{
  const h = req.headers.authorization
  if(!h) return res.status(401).json({error:'no token'})
  const token = h.split(' ')[1]
  try{
    req.user = jwt.verify(token, process.env.JWT_SECRET)
    next()
  }catch(e){ res.status(401).json({ error: 'invalid token' }) }
}
