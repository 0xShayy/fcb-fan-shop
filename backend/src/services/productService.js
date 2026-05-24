import prisma from '../lib/prisma.js';
import { notFound } from '../utilities/httpError.js';

export const getAllProducts = async (query = {}) => {
    const {
        categoryId,
        inStock,
        page,
        limit,
        search,
        minPrice,
        maxPrice,
        sizes,
        tags,
        sortBy
    } = query;

    const where = {};

    let orderBy = [];

    orderBy.push({ totalStock: 'desc' });

    if (sortBy === 'price_asc') {
        orderBy.push({ price: 'asc' });
    } else if (sortBy === 'price_desc') {
        orderBy.push({ price: 'desc' });
    } else {
        orderBy.push({ id: 'desc' }); 
    }

    if (categoryId) {
        where.categoryId = Number(categoryId);
    }

    if (inStock === 'true') {
        where.variants = { some: { stockQuantity: { gt: 0 } } };
    }

    if (search) {
        where.name = {
            contains: search,
            mode: 'insensitive'
        };
    }

    if (minPrice || maxPrice) {
        where.price = {};
        if (minPrice) where.price.gte = Number(minPrice);
        if (maxPrice) where.price.lte = Number(maxPrice);
    }

    if (sizes) {
        const sizeArray = sizes.split(',');
        where.variants = {
            some: {
                size: { in: sizeArray },
                stockQuantity: { gt: 0 }
            }
        };
    }

    if (tags) {
        const tagIdsArray = tags.split(',').map(Number);
        where.tags = {
            some: {
                id: { in: tagIdsArray }
            }
        };
    } else if (query.tagId) {
        where.tags = { some: { id: Number(query.tagId) } };
    }

    const take = limit ? Number(limit) : undefined;
    const skip = (page && limit) ? (Number(page) - 1) * take : undefined;

    const [totalItems, products] = await prisma.$transaction([
        prisma.product.count({ where }),
        prisma.product.findMany({
            where,
            include: {
                category: true,
                variants: true,
                tags: true
            },
            orderBy: orderBy,
            take,
            skip,
        })
    ]);

    products.totalItems = totalItems;
    return products;
};

export const getProductById = async (id) => {
    const product = await prisma.product.findUnique({
        where: { id },
        include: {
            category: true,
            variants: true,
            tags: true
        },
    });
    if (!product) {
        throw notFound('Product not found');
    }
    return product;
};

export const createProduct = async (data) => {
    const { name, description, price, images, categoryId, variants, tagIds } = data;
    const computedTotalStock = (variants || []).reduce((sum, v) => sum + (Number(v.stockQuantity) || 0), 0);

    const product = await prisma.product.create({
        data: {
            name,
            description,
            price,
            images: images || [],
            categoryId,
            totalStock: computedTotalStock,

            variants: {
                create: variants || []
            },

            tags: {
                connect: tagIds ? tagIds.map(id => ({ id: Number(id) })) : []
            }
        },
        include: {
            variants: true,
            tags: true
        }
    });
    return product;
};

export const updateProduct = async (id, data) => {
    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing) {
        throw notFound('Product not found');
    }

    const { name, description, price, images, categoryId, variants, tagIds } = data;
    const computedTotalStock = (variants || []).reduce((sum, v) => sum + (Number(v.stockQuantity) || 0), 0);

    const product = await prisma.product.update({
        where: { id },
        data: {
            name,
            description,
            price,
            images: images || [],
            categoryId,
            totalStock: computedTotalStock,
            variants: {
                deleteMany: {},
                create: variants || []
            },
            tags: {
                set: [],
                connect: tagIds ? tagIds.map(tId => ({ id: Number(tId) })) : []
            }
        },
        include: {
            variants: true,
            tags: true
        }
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