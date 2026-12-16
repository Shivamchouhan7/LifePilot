import { createAuthService } from '../services/auth.service.js';

const COOKIE_NAME = 'lp_refresh';
const COOKIE_PATH = '/api/auth';

function cookieOptions(config) {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: config.nodeEnv === 'production',
    path: COOKIE_PATH,
    maxAge: 7 * 24 * 60 * 60 * 1000
  };
}

function setRefreshCookie(res, token, config) {
  res.cookie(COOKIE_NAME, token, cookieOptions(config));
}

function clearRefreshCookie(res, config) {
  const options = cookieOptions(config);
  delete options.maxAge;
  res.clearCookie(COOKIE_NAME, options);
}

export function createAuthController(config) {
  const service = createAuthService(config);

  return {
    register: async (req, res) => {
      const result = await service.register(req.validated.body);
      setRefreshCookie(res, result.refreshToken, config);
      res.status(201).json({ data: { user: result.user, accessToken: result.accessToken } });
    },
    login: async (req, res) => {
      const result = await service.login(req.validated.body);
      setRefreshCookie(res, result.refreshToken, config);
      res.json({ data: { user: result.user, accessToken: result.accessToken } });
    },
    refresh: async (req, res) => {
      const result = await service.refresh(req.cookies[COOKIE_NAME]);
      setRefreshCookie(res, result.refreshToken, config);
      res.json({ data: { user: result.user, accessToken: result.accessToken } });
    },
    logout: async (req, res) => {
      await service.logout(req.user._id, req.cookies[COOKIE_NAME]);
      clearRefreshCookie(res, config);
      res.status(204).end();
    },
    me: (req, res) => {
      const { id, name, email } = req.user.toJSON();
      res.json({ data: { user: { id, name, email } } });
    },
    changePassword: async (req, res) => {
      const result = await service.changePassword(req.user._id, req.validated.body);
      setRefreshCookie(res, result.refreshToken, config);
      res.json({ data: { user: result.user, accessToken: result.accessToken } });
    }
  };
}
