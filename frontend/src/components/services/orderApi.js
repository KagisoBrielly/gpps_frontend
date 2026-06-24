import api from '../../api';

export const orderApi = {
    getMyOrders: async (page = 1, limit = 10) => {
        try {
            const response = await api.get(`/api/orders/me?page=${page}&limit=${limit}`);
            return response.data;
        } catch (error) {
            console.error('Error fetching my orders:', error);
            throw error;
        }
    },
    
    getOrderById: async (orderId) => {
        try {
            const response = await api.get(`/api/orders/${orderId}`);
            return response.data;
        } catch (error) {
            console.error(`Error fetching order ${orderId}:`, error);
            throw error;
        }
    }
};
