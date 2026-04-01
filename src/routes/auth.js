const { Router } = require('express');
const authController = require('../controllers/AuthController');
const { authenticate } = require('../middleware/auth');

const router = Router();

router.post('/register', (req, res, next) => authController.register(req, res, next));
router.post('/login', (req, res, next) => authController.login(req, res, next));
router.post('/refresh', (req, res, next) => authController.refresh(req, res, next));
router.post('/logout', authenticate, (req, res) => authController.logout(req, res));

module.exports = router;
