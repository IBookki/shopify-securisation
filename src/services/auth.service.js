import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import { getUserByEmail } from './user.service.js';

export async function loginUser(email, password) {
  const user = await getUserByEmail(email);
  if (!user) throw new Error('Invalid email or password');

  const isValid = await bcrypt.compare(password, user.password_hash);
  if (!isValid) throw new Error('Invalid email or password');

  const token = jwt.sign(
    {
      userId: user.id,
      role: user.role,
      token_version: user.token_version
    },
    process.env.JWT_SECRET,
    { expiresIn: '1h' }
  );

  return { token, user: { id: user.id, name: user.name, role: user.role } };
}
