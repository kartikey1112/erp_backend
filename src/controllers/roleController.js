const prisma = require('../config/db');

exports.getRoles = async (req, res) => {
  try {
    const roles = await prisma.role.findMany({ select: { id: true, name: true } });
    res.json({ roles });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};
