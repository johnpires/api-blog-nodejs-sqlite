const Joi = require('joi');
const postRepository = require('../models/PostRepository');
const AppError = require('../utils/AppError');

const createSchema = Joi.object({
  title: Joi.string().min(5).max(200).required(),
  content: Joi.string().min(50).required(),
  excerpt: Joi.string().max(300),
  categoryId: Joi.string().uuid(),
  status: Joi.string().valid('DRAFT', 'PUBLISHED').default('DRAFT'),
});

const updateSchema = Joi.object({
  title: Joi.string().min(5).max(200),
  content: Joi.string().min(50),
  excerpt: Joi.string().max(300),
  categoryId: Joi.string().uuid().allow(null),
  status: Joi.string().valid('DRAFT', 'PUBLISHED'),
});

function slugify(text) {
  return text
    .toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim();
}

class PostController {
  index(req, res, next) {
    try {
      const page = parseInt(req.query.page, 10) || 1;
      const limit = Math.min(parseInt(req.query.limit, 10) || 10, 50);
      const { category, search, sort } = req.query;

      const result = postRepository.findAll({ page, limit, category, search, sort });
      res.json(result);
    } catch (err) { next(err); }
  }

  show(req, res, next) {
    try {
      const post = postRepository.findBySlug(req.params.slug);
      if (!post) throw new AppError('Post não encontrado', 404);
      res.json(post);
    } catch (err) { next(err); }
  }

  create(req, res, next) {
    try {
      const { error, value } = createSchema.validate(req.body);
      if (error) return res.status(400).json({ error: error.details[0].message });

      const slug = slugify(value.title);
      const post = postRepository.create({ ...value, slug, authorId: req.user.id });
      res.status(201).json(post);
    } catch (err) { next(err); }
  }

  update(req, res, next) {
    try {
      const { error, value } = updateSchema.validate(req.body);
      if (error) return res.status(400).json({ error: error.details[0].message });

      if (value.title) value.slug = slugify(value.title);
      const post = postRepository.update(req.params.id, value);
      if (!post) throw new AppError('Post não encontrado', 404);
      res.json(post);
    } catch (err) { next(err); }
  }

  destroy(req, res, next) {
    try {
      const post = postRepository.findById(req.params.id);
      if (!post) throw new AppError('Post não encontrado', 404);
      postRepository.softDelete(req.params.id);
      res.json({ message: 'Post deletado com sucesso' });
    } catch (err) { next(err); }
  }
}

module.exports = new PostController();
