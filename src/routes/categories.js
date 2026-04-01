const { Router } = require('express');
const categoryController = require('../controllers/CategoryController');
const { authenticate, authorize } = require('../middleware/auth');

const router = Router();

router.get('/', (req, res, next) => categoryController.index(req, res, next));
router.get('/:slug', (req, res, next) => categoryController.show(req, res, next));

router.post('/', authenticate, authorize('ADMIN'), (req, res, next) => categoryController.create(req, res, next));
router.put('/:id', authenticate, authorize('ADMIN'), (req, res, next) => categoryController.update(req, res, next));
router.delete('/:id', authenticate, authorize('ADMIN'), (req, res, next) => categoryController.destroy(req, res, next));

module.exports = router;
