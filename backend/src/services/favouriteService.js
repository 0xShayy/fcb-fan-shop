import prisma from '../lib/prisma.js';
import { notFound } from '../utilities/httpError.js';

export const getFavorites = async (userId) => {
    const favorites = await prisma.favorite.findMany({
        where: { userId },
        include: {
            product: {
                include: {
                    variants: true,
                    tags: true
                }
            }
        },
        orderBy: { createdAt: 'desc' }
    });
    
    return favorites.map(fav => fav.product);
};

export const toggleFavorite = async (userId, productId) => {
    const product = await prisma.product.findUnique({ where: { id: productId } });
    if (!product) throw notFound('Product not found');

    const existing = await prisma.favorite.findUnique({
        where: {
            userId_productId: { userId, productId }
        }
    });

    if (existing) {
        await prisma.favorite.delete({
            where: { id: existing.id }
        });
        return { isFavorite: false, message: 'Удалено из избранного' };
    } else {
        await prisma.favorite.create({
            data: { userId, productId }
        });
        return { isFavorite: true, message: 'Добавлено в избранное' };
    }
};