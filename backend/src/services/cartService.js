import prisma from '../lib/prisma.js';
import { notFound, badRequest } from '../utilities/httpError.js';

export const getOrCreateCart = async (userId) => {
    let cart = await prisma.cart.findUnique({
        where: { userId },
        include: {
            items: {
                include: {
                    variant: {
                        include: {
                            product: true 
                        }
                    }
                }
            }
        }
    });

    if (!cart) {
        cart = await prisma.cart.create({
            data: { userId },
            include: {
                items: {
                    include: {
                        variant: { include: { product: true } }
                    }
                }
            }
        });
    }

    return cart;
};

export const addItemToCart = async (userId, { productId, size, quantity = 1 }) => {
    const cart = await getOrCreateCart(userId);

    const variant = await prisma.productVariant.findUnique({
        where: {
            productId_size: { productId: Number(productId), size }
        }
    });

    if (!variant) {
        throw notFound('Товар с указанным размером не найден');
    }

    if (variant.stockQuantity < quantity) {
        throw badRequest(`Недостаточно товара на складе. Доступно: ${variant.stockQuantity}`);
    }

    const existingItem = await prisma.cartItem.findUnique({
        where: {
            cartId_variantId: { cartId: cart.id, variantId: variant.id }
        }
    });

    if (existingItem) {
        const newQuantity = existingItem.quantity + quantity;
        if (variant.stockQuantity < newQuantity) {
            throw badRequest(`Невозможно добавить больше. На складе всего: ${variant.stockQuantity}`);
        }

        return await prisma.cartItem.update({
            where: { id: existingItem.id },
            data: { quantity: newQuantity },
            include: { variant: { include: { product: true } } }
        });
    }

    return await prisma.cartItem.create({
        data: {
            cartId: cart.id,
            variantId: variant.id,
            quantity
        },
        include: { variant: { include: { product: true } } }
    });
};

export const updateItemQuantity = async (userId, cartItemId, quantity) => {
    if (quantity <= 0) {
        return await deleteCartItem(userId, cartItemId);
    }

    const cartItem = await prisma.cartItem.findUnique({
        where: { id: Number(cartItemId) },
        include: { variant: true, cart: true }
    });

    if (!cartItem || cartItem.cart.userId !== userId) {
        throw notFound('Элемент корзины не найден');
    }

    if (cartItem.variant.stockQuantity < quantity) {
        throw badRequest(`Доступно только ${cartItem.variant.stockQuantity} шт.`);
    }

    return await prisma.cartItem.update({
        where: { id: Number(cartItemId) },
        data: { quantity: Number(quantity) },
        include: { variant: { include: { product: true } } }
    });
};

export const deleteCartItem = async (userId, cartItemId) => {
    const cartItem = await prisma.cartItem.findUnique({
        where: { id: Number(cartItemId) },
        include: { cart: true }
    });

    if (!cartItem || cartItem.cart.userId !== userId) {
        throw notFound('Элемент корзины не найден');
    }

    await prisma.cartItem.delete({
        where: { id: Number(cartItemId) }
    });

    return { message: 'Товар удален из корзины' };
};