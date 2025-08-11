const jwt = require('jsonwebtoken');
const prisma = require('../config/db');
require('dotenv').config();

module.exports = async function auth(req, res, next) {
  try {
    const authHeader = req.headers['authorization'] || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
    if (!token) return res.status(401).json({ message: 'No token provided' });
   console.log(Object.keys(req))
    const payload = jwt.verify(token, process.env.JWT_SECRET);

    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      include: { role: true, company: true }
    });

    if (!user || user.is_deleted) return res.status(401).json({ message: 'Invalid token - user not found' });

    req.user = {
      id: user.id,
      name: user.name,
      email: user.email,
      roleId: user.roleId,
      roleName: user.role ? user.role.name : null,
      companyId: user.companyId
    };

    next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid token', error: err.message });
  }
};
