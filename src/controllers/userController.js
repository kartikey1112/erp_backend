const prisma = require("../config/db");
const bcrypt = require("bcrypt");
require("dotenv").config();
exports.createUser = async (req, res) => {
  try {
    console.log(req.body);
    const { name, email, password, role_id } = req.body;
    if (!name || !email || !password || !role_id) {
      return res
        .status(400)
        .json({ message: "name, email, password and role_id required" });
    }

    const role = await prisma.role.findUnique({
      where: { id: parseInt(role_id, 10) },
    });
    if (!role) return res.status(400).json({ message: "Invalid role_id" });

    const saltRounds = parseInt(process.env.BCRYPT_SALT_ROUNDS || "10", 10);
    const hashed = await bcrypt.hash(password, saltRounds);

    const created = await prisma.user.create({
      data: {
        name,
        email,
        password: hashed,
        company: { connect: { id: req.user.companyId } },
        role: { connect: { id: role.id } },
        createdBy: req.user?.id ? { connect: { id: req.user.id } } : undefined,
      },
      include: {
        createdBy: true,
        createdByOf: true,
      },
    });

    res.status(201).json({
      message: "User created",
      userId: created.id,
      createdBy: created.createdBy
        ? { id: created.createdBy.id, name: created.createdBy.name }
        : null,
    });
  } catch (err) {
    if (err.code === "P2002") {
      return res.status(400).json({ message: "Email already used" });
    }
    console.error(err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

exports.getUsers = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page || "1", 10));
    const limit = Math.max(
      1,
      Math.min(100, parseInt(req.query.limit || "10", 10))
    );
    const skip = (page - 1) * limit;

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where: { companyId: req.user.companyId, is_deleted: false },
        skip,
        take: limit,
        include: { role: true },
        orderBy: { createdAt: "desc" },
      }),
      prisma.user.count({
        where: { companyId: req.user.companyId, is_deleted: false },
      }),
    ]);

    res.json({
      page,
      limit,
      total,
      users: users.map((u) => ({
        id: u.id,
        name: u.name,
        email: u.email,
        role: u.role ? u.role.name : null,
        role_id: u.roleId,
        created_by: u.createdById,
        created_at: u.createdAt,
      })),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

exports.getMe = async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      include: { role: true },
    });
    if (!user) return res.status(404).json({ message: "User not found" });

    res.json({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role ? user.role.name : null,
      role_id: user.roleId,
      company_id: user.companyId,
      created_at: user.createdAt,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};
