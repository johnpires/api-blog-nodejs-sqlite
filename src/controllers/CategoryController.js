const Joi = require('joi');
const categoryRepository = require('../models/CategoryRepository');
const AppError = require('../utils/AppError');

const schema = Joi.object({
  name: Joi.string().min(2).max(100).required(),
  slug: Joi.string().min(2).max(100).required(),
  description: Joi.string().max(500),
});

class CategoryController {
  index(req, res, next) {
    try {
      const categories = categoryRepository.findAll();
      res.json(categories);
    } catch (err) { next(err); }
  }

  show(req, res, next) {
    try {
      const category = categoryRepository.findBySlug(req.params.slug);
      if (!category) throw new AppError('Categoria não encontrada', 404);
      res.json(category);
    } catch (err) { next(err); }
  }

  create(req, res, next) {
    try {
      const { error, value } = schema.validate(req.body);
      if (error) return res.status(400).json({ error: error.details[0].message });

      const category = categoryRepository.create(value);
      res.status(201).json(category);
    } catch (err) { next(err); }
  }

  update(req, res, next) {
    try {
      const existing = categoryRepository.findById(req.params.id);
      if (!existing) throw new AppError('Categoria não encontrada', 404);

      const category = categoryRepository.update(req.params.id, req.body);
      res.json(category);
    } catch (err) { next(err); }
  }

  destroy(req, res, next) {
    try {
      const existing = categoryRepository.findById(req.params.id);
      if (!existing) throw new AppError('Categoria não encontrada', 404);

      categoryRepository.delete(req.params.id);
      res.json({ message: 'Categoria deletada com sucesso' });
    } catch (err) { next(err); }
  }
}

module.exports = new CategoryController();
