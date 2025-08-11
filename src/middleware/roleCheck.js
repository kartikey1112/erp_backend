module.exports = function roleCheck(allowedRoles = []) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ message: 'Not authenticated' });
    if (allowedRoles.includes(req.user.roleName)) return next();
    return res.status(403).json({ message: `${req.user.roleName} can't create users.` });
  };
};
