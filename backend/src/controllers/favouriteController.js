import * as favoriteService from '../services/favouriteService.js';
import { asyncHandler } from '../utilities/asyncHandler.js'; 

export const getMyFavorites = asyncHandler(async (request, response) => {
    const userId = request.userId;
    const products = await favoriteService.getFavorites(userId);
    response.status(200).json({ products });
});

export const handleToggleFavorite = asyncHandler(async (request, response) => {
    const userId = request.userId;
    const { productId } = request.body;

    const result = await favoriteService.toggleFavorite(userId, Number(productId));
    response.status(200).json(result);
});