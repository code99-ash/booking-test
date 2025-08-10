
import User from '../../models/user.model';

declare global {
  namespace Express {
    interface Request {
      // eslint-disable-next-line
      validatedData?: any;
      user?: User; // optional so it won't break other requests without user
    }
  }
}
