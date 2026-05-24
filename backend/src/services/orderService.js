import prisma from '../lib/prisma.js';
import { notFound, badRequest } from '../utilities/httpError.js';

export const createOrder = async (userId, data) => {
    const { name, phone, addressId } = data;

    const userAddress = await prisma.address.findFirst({
        where: { id: Number(addressId), userId }
    });

    if (!userAddress) {
        throw notFound('Выбранный адрес не найден или не принадлежит вашему аккаунту');
    }

    const fullAddressString = `${userAddress.country}, г. ${userAddress.city}, ${userAddress.addressLine}${userAddress.postalCode ? `, ${userAddress.postalCode}` : ''}`;

    const cart = await prisma.cart.findUnique({
        where: { userId },
        include: {
            items: {
                include: {
                    variant: {
                        include: { product: true }
                    }
                }
            }
        }
    });

    if (!cart || cart.items.length === 0) {
        throw badRequest('Ваша корзина пуста');
    }

    const totalPrice = cart.items.reduce((sum, item) => {
        const itemPrice = Number(item.variant.product.price || 0);
        return sum + (itemPrice * item.quantity);
    }, 0);

    const order = await prisma.$transaction(async (tx) => {
        
        const newOrder = await tx.order.create({
            data: {
                userId,
                addressId: userAddress.id,
                deliveryAddress: fullAddressString,
                totalPrice,
                name,
                phone,
                items: {
                    create: cart.items.map(item => ({
                        variantId: item.variantId,
                        quantity: item.quantity,
                        price: item.variant.product.price
                    }))
                }
            }
        });

        for (const item of cart.items) {
            const variant = item.variant;

            if (variant.stockQuantity < item.quantity) {
                throw badRequest(`Недостаточно товара на складе: "${variant.product.name}" (Размер: ${variant.size}). Доступно: ${variant.stockQuantity} шт.`);
            }

            await tx.productVariant.update({
                where: { id: variant.id },
                data: {
                    stockQuantity: { decrement: item.quantity }
                }
            });

            await tx.product.update({
                where: { id: variant.productId },
                data: {
                    totalStock: { decrement: item.quantity }
                }
            });
        }

        await tx.cartItem.deleteMany({
            where: { cartId: cart.id }
        });

        return newOrder;
    });

    return order;
};

export const getUserOrders = async (userId) => {
    return await prisma.order.findMany({
        where: { userId },
        include: {
            items: {
                include: {
                    variant: {
                        include: { product: true }
                    }
                }
            }
        },
        orderBy: { createdAt: 'desc' }
    });
};

export const cancelOrder = async (userId, orderId) => {
    const order = await prisma.order.findFirst({
        where: { id: Number(orderId), userId },
        include: { items: true }
    });

    if (!order) {
        throw notFound('Заказ не найден');
    }

    if (order.status !== 'PENDING') {
        throw badRequest('Нельзя отменить заказ, который уже начали собирать или доставили');
    }

    return await prisma.$transaction(async (tx) => {
        const updatedOrder = await tx.order.update({
            where: { id: order.id },
            data: { status: 'CANCELLED' }
        });

        for (const item of order.items) {
            await tx.productVariant.update({
                where: { id: item.variantId },
                data: {
                    stockQuantity: { increment: item.quantity }
                }
            });

            const variant = await tx.productVariant.findUnique({
                where: { id: item.variantId },
                select: { productId: true }
            });

            if (variant) {
                await tx.product.update({
                    where: { id: variant.productId },
                    data: {
                        totalStock: { increment: item.quantity }
                    }
                });
            }
        }

        return updatedOrder;
    });
};

export const getAllOrdersForAdmin = async () => {
    return await prisma.order.findMany({
        include: {
            user: {
                select: { id: true, name: true, surname: true, email: true }
            },
            items: {
                include: {
                    variant: {
                        include: { product: true }
                    }
                }
            }
        },
        orderBy: { createdAt: 'desc' } 
    });
};


export const updateOrderStatusByAdmin = async (orderId, newStatus) => {
    const order = await prisma.order.findUnique({
        where: { id: Number(orderId) }
    });

    if (!order) {
        throw notFound('Заказ не найден');
    }

    return await prisma.order.update({
        where: { id: order.id },
        data: { status: newStatus },
        include: {
            items: {
                include: {
                    variant: { include: { product: true } }
                }
            }
        }
    });
};