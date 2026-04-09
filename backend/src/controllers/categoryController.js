import * as categoryService from '../services/categoryService.js';

const getAll = async (request, response) => {
    const categories = await categoryService.getAllCategories();
    response.status(200).json({ categories });
};

const getById = async (request, response) => {
    const { id } = request.params;
    const category = await categoryService.getCategoryById(Number(id));
    response.status(200).json({ category });
};

const create = async (request, response) => {
    const { name, description } = request.body;
    const category = await categoryService.createCategory({ name, description });
    response.status(201).json({ category });
};

const update = async (request, response) => {
    const { id } = request.params;
    const { name, description } = request.body;
    const category = await categoryService.updateCategory(Number(id), { name, description });
    response.status(200).json({ category });
};

const remove = async (request, response) => {
    const { id } = request.params;
    const result = await categoryService.deleteCategory(Number(id));
    response.status(200).json(result);
};

export { getAll, getById, create, update, remove };
