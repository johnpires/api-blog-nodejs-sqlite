const { Router } = require('express');
const postController = require('../controllers/PostController');
const { authenticate, authorize } = require('../middleware/auth');
const { checkPostOwnership } = require('../middleware/ownership');

const router = Router();

// Públicas
router.get('/', (req, res, next) => postController.index(req, res, next));
router.get('/:slug', (req, res, next) => postController.show(req, res, next));

// Protegidas
router.post('/', authenticate, authorize('ADMIN', 'AUTHOR'), (req, res, next) => postController.create(req, res, next));
router.put('/:id', authenticate, authorize('ADMIN', 'AUTHOR'), checkPostOwnership, (req, res, next) => postController.update(req, res, next));
router.delete('/:id', authenticate, authorize('ADMIN'), (req, res, next) => postController.destroy(req, res, next));

module.exports = router;
