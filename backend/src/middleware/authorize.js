import { error as sendError } from '../utils/apiResponse.js';

export const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return sendError(res, 'Waxaa loo baahan yahay inaad soo gasho nidaamka.', 401);
    }
    if (!allowedRoles.includes(req.user.role)) {
      return sendError(res, 'Ma lihid rukhsad aad ku gasho qaybtan.', 403);
    }
    next();
  };
};

export default authorize;
