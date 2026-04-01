const db = require('../database/connection');

function checkPostOwnership(req, res, next) {
  const post = db.prepare('SELECT * FROM posts WHERE id = ? AND deleted_at IS NULL').get(req.params.id);

  if (!post) {
    return res.status(404).json({ error: 'Post não encontrado' });
  }

  if (req.user.role === 'ADMIN') {
    req.post = post;
    return next();
  }

  if (post.author_id !== req.user.id) {
    return res.status(403).json({ error: 'Você não tem permissão para editar este post' });
  }

  req.post = post;
  next();
}

function checkCommentOwnership(req, res, next) {
  const comment = db.prepare('SELECT * FROM comments WHERE id = ?').get(req.params.id);

  if (!comment) {
    return res.status(404).json({ error: 'Comentário não encontrado' });
  }

  if (req.user.role === 'ADMIN' || comment.user_id === req.user.id) {
    req.comment = comment;
    return next();
  }

  return res.status(403).json({ error: 'Você não tem permissão para editar este comentário' });
}

module.exports = { checkPostOwnership, checkCommentOwnership };
