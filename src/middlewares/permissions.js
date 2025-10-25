export function requirePermission(permission) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ error: "Not authenticated" });

    if (!req.user[permission]) {
      return res
        .status(403)
        .json({ error: "Access denied: insufficient permissions" });
    }
    next();
  };
}


export function isAdmin(user) {
  if (!user) return false;

  const roleIsAdmin = user.role === "admin" || user.is_admin === true;

  const hasPostPermission = Boolean(user.can_post_products);

  return roleIsAdmin && hasPostPermission;
}
