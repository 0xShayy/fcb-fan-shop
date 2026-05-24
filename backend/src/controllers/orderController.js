import * as orderService from '../services/orderService.js';
import { asyncHandler } from '../utilities/asyncHandler.js';

const checkout = asyncHandler(async (request, response) => {
    const userId = request.userId; 
    const { name, phone, addressId } = request.body;

    if (!name || !phone || !addressId) {
        return response.status(400).json({ message: 'Заполните имя, телефон и выберите адрес доставки' });
    }

    const order = await orderService.createOrder(userId, { name, phone, addressId });

    response.status(201).json({ 
        success: true, 
        message: 'Заказ успешно оформлен', 
        order 
    });
});

const getMyOrders = asyncHandler(async (request, response) => {
    const userId = request.userId;
    const orders = await orderService.getUserOrders(userId);
    
    response.status(200).json({ orders });
});

const cancel = asyncHandler(async (request, response) => {
    const userId = request.userId;
    const { id } = request.params; 

    const updatedOrder = await orderService.cancelOrder(userId, id);

    response.status(200).json({
        success: true,
        message: 'Заказ успешно отменён. Остатки возвращены на склад.',
        order: updatedOrder
    });
});

const getAllAdminOrders = asyncHandler(async (request, response) => {
    const orders = await orderService.getAllOrdersForAdmin();
    response.status(200).json({ success: true, orders });
});

const updateAdminOrderStatus = asyncHandler(async (request, response) => {
    const { id } = request.params;
    const { status } = request.body;

    const updatedOrder = await orderService.updateOrderStatusByAdmin(id, status);

    response.status(200).json({
        success: true,
        message: `Статус заказа №${id} успешно изменен на ${status}`,
        order: updatedOrder
    });
});

export { checkout, getMyOrders, cancel, getAllAdminOrders, updateAdminOrderStatus };