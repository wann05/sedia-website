import * as authService from '../services/authService.js';

export async function login(req, res, next) {
  try {
    const hasil = await authService.login(req.body);
    res.json(hasil);
  } catch (err) {
    next(err);
  }
}

export async function me(req, res, next) {
  try {
    const user = await authService.profilDariToken(req.user);
    res.json(user);
  } catch (err) {
    next(err);
  }
}
