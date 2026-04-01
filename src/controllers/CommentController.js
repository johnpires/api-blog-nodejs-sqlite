const Joi = require('joi');
const commentRepository = require('../models/CommentRepository');
const AppError = require('../utils/AppError');

const createSchema = Joi.object({
  content: Joi.string().min(1).max(2000).required(),
  parentId: Joi.string().uuid().allow(null),
});

class CommentController {
  index(req, res, next) {
    try {
      const page = parseInt(req.query.page, 10) || 1;
      const limit = Math.min(parseInt(req.query.limit, 10) || 20, 50);
      const result = commentRepository.findByPostId(req.params.postId, { page, limit });
      res.json(result);
    } catch (err) { next(err); }
  }

  create(req, res, next) {
    try {
      const { error, value } = createSchema.validate(req.body);
      if (error) return res.status(400).json({ error: error.details[0].message });

      // Verificar profundidade se parentId fornecido
      if (value.parentId) {
        const parent = commentRepository.findById(value.parentId);
        if (!parent) throw new AppError('Comentário pai não encontrado', 404);
      }

      const comment = commentRepository.create({
        postId: req.params.postId,
        userId: req.user.id,
        parentId: value.parentId,
        content: value.content,
      });

      res.status(201).json(comment);
    } catch (err) { next(err); }
  }

  update(req, res, next) {
    try {
      const { content } = req.body;
      if (!content || content.length > 2000) {
        return res.status(400).json({ error: 'Conteúdo inválido (1-2000 caracteres)' });
      }

      const comment = commentRepository.update(req.params.id, content);
      res.json(comment);
    } catch (err) { next(err); }
  }

  destroy(req, res, next) {
    try {
      commentRepository.delete(req.params.id);
      res.json({ message: 'Comentário deletado com sucesso' });
    } catch (err) { next(err); }
  }
}

module.exports = new CommentController();
