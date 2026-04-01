const { Router } = require('express');
const commentController = require('../controllers/CommentController');
const { authenticate } = require('../middleware/auth');
const { checkCommentOwnership } = require('../middleware/ownership');

const router = Router();

router.get('/posts/:postId/comments', (req, res, next) => commentController.index(req, res, next));
router.post('/posts/:postId/comments', authenticate, (req, res, next) => commentController.create(req, res, next));
router.put('/comments/:id', authenticate, checkCommentOwnership, (req, res, next) => commentController.update(req, res, next));
router.delete('/comments/:id', authenticate, checkCommentOwnership, (req, res, next) => commentController.destroy(req, res, next));

module.exports = router;
