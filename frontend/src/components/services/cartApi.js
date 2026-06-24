const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

export const cartApi = {
    /**
     * Gets the current user's cart
     */
    getCart: async () => {
        const response = await fetch(`${API_BASE_URL}/cart`, {
            method: 'GET',
            credentials: 'include',
        });
        return response.json();
    },

    /**
     * Adds an item to the cart
     */
    addItem: async (productId, quantity = 1) => {
        const response = await fetch(`${API_BASE_URL}/cart/items`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({ productId, quantity }),
        });
        return response.json();
    },

    /**
     * Updates an item's quantity
     */
    updateItem: async (productId, quantity) => {
        const response = await fetch(`${API_BASE_URL}/cart/items/${productId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({ quantity }),
        });
        return response.json();
    },

    /**
     * Removes an item from the cart
     */
    removeItem: async (productId) => {
        const response = await fetch(`${API_BASE_URL}/cart/items/${productId}`, {
            method: 'DELETE',
            credentials: 'include',
        });
        return response.json();
    },

    /**
     * Clears the cart
     */
    clearCart: async () => {
        const response = await fetch(`${API_BASE_URL}/cart`, {
            method: 'DELETE',
            credentials: 'include',
        });
        return response.json();
    },

    /**
     * Checks out the cart
     */
    checkout: async () => {
        const response = await fetch(`${API_BASE_URL}/cart/checkout`, {
            method: 'POST',
            credentials: 'include',
        });
        return response.json();
    }
};
