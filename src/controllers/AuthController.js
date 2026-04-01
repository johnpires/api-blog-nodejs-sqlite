const jwt = require('jsonwebtoken');
const Joi = require('joi');
const userRepository = require('../models/UserRepository');
const refreshTokenRepo = require('../models/RefreshTokenRepository');
const config = require('../config');

const registerSchema = Joi.object({
  name: Joi.string().min(2).max(100).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).max(128).required(),
});

const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
});

class AuthController {
  async register(req, res, next) {
    try {
      const { error, value } = registerSchema.validate(req.body);
      if (error) return res.status(400).json({ error: error.details[0].message });

      const existing = userRepository.findByEmail(value.email);
      if (existing) return res.status(409).json({ error: 'Email já cadastrado' });

      const user = await userRepository.create(value);
      const accessToken = jwt.sign({ userId: user.id, role: user.role }, config.jwtSecret, { expiresIn: config.jwtExpiresIn });
      const refreshToken = refreshTokenRepo.create(user.id, config.refreshTokenDays);

      res.status(201).json({ message: 'Usuário criado com sucesso', user, accessToken, refreshToken: refreshToken.token });
    } catch (err) { next(err); }
  }

  async login(req, res, next) {
    try {
      const { error, value } = loginSchema.validate(req.body);
      if (error) return res.status(400).json({ error: error.details[0].message });

      const user = userRepository.findByEmail(value.email);
      if (!user) return res.status(401).json({ error: 'Credenciais inválidas' });

      const isValid = await userRepository.verifyPassword(value.password, user.password);
      if (!isValid) return res.status(401).json({ error: 'Credenciais inválidas' });

      const accessToken = jwt.sign({ userId: user.id, role: user.role }, config.jwtSecret, { expiresIn: config.jwtExpiresIn });
      const refreshToken = refreshTokenRepo.create(user.id, config.refreshTokenDays);

      res.json({
        user: { id: user.id, name: user.name, email: user.email, role: user.role },
        accessToken,
        refreshToken: refreshToken.token,
      });
    } catch (err) { next(err); }
  }

  async refresh(req, res, next) {
    try {
      const { refreshToken } = req.body;
      if (!refreshToken) return res.status(400).json({ error: 'Refresh token obrigatório' });

      const stored = refreshTokenRepo.findByToken(refreshToken);
      if (!stored) return res.status(401).json({ error: 'Refresh token inválido' });

      if (new Date(stored.expires_at) < new Date()) {
        refreshTokenRepo.revoke(refreshToken);
        return res.status(401).json({ error: 'Refresh token expirado' });
      }

      refreshTokenRepo.revoke(refreshToken);

      const newAccessToken = jwt.sign({ userId: stored.user_id, role: stored.role }, config.jwtSecret, { expiresIn: config.jwtExpiresIn });
      const newRefreshToken = refreshTokenRepo.create(stored.user_id, config.refreshTokenDays);

      res.json({ accessToken: newAccessToken, refreshToken: newRefreshToken.token });
    } catch (err) { next(err); }
  }

  logout(req, res) {
    const { refreshToken } = req.body;
    if (refreshToken) refreshTokenRepo.revoke(refreshToken);
    res.json({ message: 'Logout realizado com sucesso' });
  }
}

module.exports = new AuthController();
