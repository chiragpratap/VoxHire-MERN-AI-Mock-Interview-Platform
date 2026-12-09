 import { getAuth } from '@clerk/express';

export default function auth(req, res, next) {
  const { isAuthenticated, userId } = getAuth(req);

  if (!isAuthenticated || !userId) {
    return res.status(401).json({
      message: 'Authentication required'
    });
  }

  req.user = {
    id: userId,
    userId,
    clerkId: userId
  };

  next();
}