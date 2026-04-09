import prisma from '../lib/prisma.js';
import { notFound, badRequest } from '../utilities/httpError.js';

export const getAllProducts = async (query = {}) => {
    const { categoryId, inStock } = query;
    const where = {};
    if (categoryId) {
        where.categoryId = Number(categoryId);
    }
    if (inStock === 'true') {
        where.stockQuantity = { gt: 0 };
    }

    const products = await prisma.product.findMany({
        where,
        include: { category: true },
        orderBy: { createdAt: 'desc' },
    });
    return products;
};

export const getProductById = async (id) => {
    const product = await prisma.product.findUnique({
        where: { id },
        include: { category: true },
    });
    if (!product) {
        throw notFound('Product not found');
    }
    return product;
};

export const createProduct = async (data) => {
    const { name, description, price, stockQuantity, images, categoryId } = data;
    const product = await prisma.product.create({
        data: {
            name,
            description,
            price,
            stockQuantity: stockQuantity || 0,
            images: images || [],
            categoryId,
        },
    });
    return product;
};

export const updateProduct = async (id, data) => {
    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing) {
        throw notFound('Product not found');
    }
    const product = await prisma.product.update({
        where: { id },
        data,
    });
    return product;
};

export const deleteProduct = async (id) => {
    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing) {
        throw notFound('Product not found');
    }
    await prisma.product.delete({ where: { id } });
    return { message: 'Product deleted successfully' };
};
