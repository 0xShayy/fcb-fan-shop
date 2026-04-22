import * as categoryService from '../services/categoryService.js';
import { asyncHandler } from '../utilities/asyncHandler.js';

const getAll = asyncHandler(async (request, response) => {
    const categories = await categoryService.getAllCategories();
    response.status(200).json({ categories });
});

const getById = asyncHandler(async (request, response) => {
    const { id } = request.params;
    const category = await categoryService.getCategoryById(Number(id));
    response.status(200).json({ category });
});

const create = asyncHandler(async (request, response) => {
    const { name, description } = request.body;
    const category = await categoryService.createCategory({ name, description });
    response.status(201).json({ category });
});

const update = asyncHandler(async (request, response) => {
    const { id } = request.params;
    const { name, description } = request.body;
    const category = await categoryService.updateCategory(Number(id), { name, description });
    response.status(200).json({ category });
});

const remove = asyncHandler(async (request, response) => {
    const { id } = request.params;
    const result = await categoryService.deleteCategory(Number(id));
    response.status(200).json(result);
});

export { getAll, getById, create, update, remove };
