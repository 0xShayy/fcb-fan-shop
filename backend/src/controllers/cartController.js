import * as cartService from '../services/cartService.js';
import { asyncHandler } from '../utilities/asyncHandler.js';

export const getCart = asyncHandler(async (request, response) => {
    const userId = request.userId; 
    
    if (!userId) {
        return response.status(401).json({ message: 'Пользователь не авторизован' });
    }

    const cart = await cartService.getOrCreateCart(userId);
    response.status(200).json({ cart });
});

export const addToCart = asyncHandler(async (request, response) => {
    const userId = request.userId; 
    const { productId, size, quantity } = request.body;
    
    const item = await cartService.addItemToCart(userId, { productId, size, quantity });
    response.status(201).json({ item });
});

export const updateQuantity = asyncHandler(async (request, response) => {
    const userId = request.userId; 
    const { id } = request.params; 
    const { quantity } = request.body;

    const item = await cartService.updateItemQuantity(userId, id, quantity);
    response.status(200).json({ item });
});

export const removeFromCart = asyncHandler(async (request, response) => {
    const userId = request.userId; 
    const { id } = request.params;

    const result = await cartService.deleteCartItem(userId, id);
    response.status(200).json(result);
});