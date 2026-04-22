import * as productService from '../services/productService.js';
import { asyncHandler } from '../utilities/asyncHandler.js';

const getAll = asyncHandler(async (request, response) => {
    const { categoryId, inStock } = request.query;
    const products = await productService.getAllProducts({ categoryId, inStock });
    response.status(200).json({ products });
});

const getById = asyncHandler(async (request, response) => {
    const { id } = request.params;
    const product = await productService.getProductById(Number(id));
    response.status(200).json({ product });
});

const create = asyncHandler(async (request, response) => {
    const { name, description, price, stockQuantity, images, categoryId } = request.body;
    const product = await productService.createProduct({
        name,
        description,
        price,
        stockQuantity,
        images,
        categoryId,
    });
    response.status(201).json({ product });
});

const update = asyncHandler(async (request, response) => {
    const { id } = request.params;
    const { name, description, price, stockQuantity, images, categoryId } = request.body;
    const product = await productService.updateProduct(Number(id), {
        name,
        description,
        price,
        stockQuantity,
        images,
        categoryId,
    });
    response.status(200).json({ product });
});

const remove = asyncHandler(async (request, response) => {
    const { id } = request.params;
    const result = await productService.deleteProduct(Number(id));
    response.status(200).json(result);
});

export { getAll, getById, create, update, remove };
