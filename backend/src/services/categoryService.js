import prisma from '../lib/prisma.js';
import { notFound, badRequest } from '../utilities/httpError.js';

export const getAllCategories = async () => {
    const categories = await prisma.category.findMany({
        orderBy: { createdAt: 'desc' },
    });
    return categories;
};

export const getCategoryById = async (id) => {
    const category = await prisma.category.findUnique({
        where: { id },
        include: { products: true },
    });
    if (!category) {
        throw notFound('Category not found');
    }
    return category;
};

export const createCategory = async (data) => {
    const category = await prisma.category.create({
        data,
    });
    return category;
};

export const updateCategory = async (id, data) => {
    const existing = await prisma.category.findUnique({ where: { id } });
    if (!existing) {
        throw notFound('Category not found');
    }
    const category = await prisma.category.update({
        where: { id },
        data,
    });
    return category;
};

export const deleteCategory = async (id) => {
    const existing = await prisma.category.findUnique({ where: { id } });
    if (!existing) {
        throw notFound('Category not found');
    }
    await prisma.category.delete({ where: { id } });
    return { message: 'Category deleted successfully' };
};
