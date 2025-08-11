const prisma = require('../config/db');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
require('dotenv').config();

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'email and password required' });

    const user = await prisma.user.findUnique({
      where: { email },
      include: { role: true }
    });

    if (!user || user.is_deleted) return res.status(401).json({ message: 'Invalid credentials' });

    //  const match = await bcrypt.compare(password, user.password);
    // if (!match) return res.status(401).json({ message: 'Invalid credentials' });

    const payload = {
      userId: user.id,
      companyId: user.companyId,
      roleId: user.roleId
    };

    const token = jwt.sign(payload, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN || '7d'
    });

    res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role ? user.role.name : null,
        company_id: user.companyId
      }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};
