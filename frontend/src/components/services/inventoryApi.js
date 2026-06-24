const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

export const inventoryApi = {
    /**
     * Fetches paginated inventory list with optional filters.
     * @param {Object} params - Query parameters
     * @param {number} params.page - Page number (default 1)
     * @param {number} params.limit - Items per page (default 10)
     * @param {string} [params.search] - Search by product title
     * @param {string} [params.category] - Filter by category UUID
     * @param {string} [params.family] - Filter by product family UUID
     * @param {string} [params.dateFrom] - Filter by creation date (ISO)
     * @param {string} [params.dateTo] - Filter by creation date (ISO)
     * @param {string} [params.publishFrom] - Filter by publication date (ISO)
     * @param {string} [params.publishTo] - Filter by publication date (ISO)
     */
    getInventory: async (params = {}) => {
        const query = new URLSearchParams();
        Object.entries(params).forEach(([key, value]) => {
            if (value !== undefined && value !== null && value !== '') {
                query.append(key, String(value));
            }
        });
        const queryStr = query.toString();
        const url = `${API_BASE_URL}/inventory${queryStr ? `?${queryStr}` : ''}`;
        const response = await fetch(url, {
            method: 'GET',
            credentials: 'include',
        });
        return response.json();
    },

    /**
     * Creates a new product (book) with optional file upload.
     */
    addBook: async (formData) => {
        const response = await fetch(`${API_BASE_URL}/products`, {
            method: 'POST',
            credentials: 'include',
            body: formData,
        });
        return response.json();
    },

    /**
     * Deletes a product by ID.
     */
    deleteProduct: async (id) => {
        const response = await fetch(`${API_BASE_URL}/products/${id}`, {
            method: 'DELETE',
            credentials: 'include',
        });
        return response.json();
    },

    /**
     * Adds stock to a physical product.
     */
    updateStock: async (productId, quantity) => {
        const response = await fetch(`${API_BASE_URL}/inventory/add-stock`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({ productId, quantity }),
        });
        return response.json();
    },

    /**
     * Fetches paginated orders list with optional filters.
     * @param {Object} params - Query parameters
     * @param {number} params.page - Page number (default 1)
     * @param {number} params.limit - Items per page (default 10)
     * @param {string} [params.search] - Search by customer name
     * @param {string} [params.status] - Filter by order status
     * @param {string} [params.dateFrom] - Filter by date (ISO)
     * @param {string} [params.dateTo] - Filter by date (ISO)
     */
    getOrders: async (params = {}) => {
        const query = new URLSearchParams();
        Object.entries(params).forEach(([key, value]) => {
            if (value !== undefined && value !== null && value !== '') {
                query.append(key, String(value));
            }
        });
        const queryStr = query.toString();
        const url = `${API_BASE_URL}/orders${queryStr ? `?${queryStr}` : ''}`;
        const response = await fetch(url, {
            method: 'GET',
            credentials: 'include',
        });
        return response.json();
    },

    /**
     * Updates an order's status.
     */
    updateOrderStatus: async (orderId, status) => {
        const response = await fetch(`${API_BASE_URL}/orders/${orderId}/status`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({ status }),
        });
        return response.json();
    },
};