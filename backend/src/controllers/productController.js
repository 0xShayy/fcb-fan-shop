import * as productService from '../services/productService.js';
import { asyncHandler } from '../utilities/asyncHandler.js';

const getAll = asyncHandler(async (request, response) => {
    const { 
        categoryId, 
        inStock, 
        tagId, 
        page, 
        limit, 
        search, 
        minPrice, 
        maxPrice, 
        sizes,
        tags,
        sortBy
    } = request.query;
    
    const products = await productService.getAllProducts({ 
        categoryId, 
        inStock, 
        tagId, 
        page, 
        limit, 
        search, 
        minPrice, 
        maxPrice, 
        sizes,
        tags,
        sortBy
    });
    
    response.setHeader('X-Total-Count', products.totalItems || products.length);
    response.setHeader('Access-Control-Expose-Headers', 'X-Total-Count');

    response.status(200).json({ products });
});

const getById = asyncHandler(async (request, response) => {
    const { id } = request.params;
    const product = await productService.getProductById(Number(id));
    response.status(200).json({ product });
});

const create = asyncHandler(async (request, response) => {
    const { name, description, price, images, categoryId, variants, tagIds } = request.body;
    const product = await productService.createProduct({
        name,
        description,
        price,
        images,
        categoryId,
        variants,
        tagIds
    });
    response.status(201).json({ product });
});

const update = asyncHandler(async (request, response) => {
    const { id } = request.params;
    const { name, description, price, images, categoryId, variants, tagIds } = request.body;
    const product = await productService.updateProduct(Number(id), {
        name,
        description,
        price,
        images,
        categoryId,
        variants,
        tagIds
    });
    response.status(200).json({ product });
});

const remove = asyncHandler(async (request, response) => {
    const { id } = request.params;
    const result = await productService.deleteProduct(Number(id));
    response.status(200).json(result);
});

export { getAll, getById, create, update, remove };