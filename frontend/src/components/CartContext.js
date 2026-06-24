import React, { createContext, useState, useContext, useEffect } from 'react';
import api from '../api';

const CartContext = createContext();

export const useCart = () => {
    const context = useContext(CartContext);
    if (!context) {
        throw new Error('useCart must be used within a CartProvider');
    }
    return context;
};

export const CartProvider = ({ children }) => {
    const [cartItems, setCartItems] = useState([]);
    const [cartCount, setCartCount] = useState(0);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        fetchCart();
    }, []);

    useEffect(() => {
        const totalCount = cartItems.reduce((sum, item) => sum + (item.quantity || 1), 0);
        setCartCount(totalCount);
    }, [cartItems]);


    const fetchCart = async () => {
        setLoading(true);
        try {
            // Replace with endpoint
            const response = await api.get('/api/cart');
            setCartItems(response.data);
        } catch (error) {
            console.error('Error fetching cart:', error);
            // Fallback
            const savedCart = localStorage.getItem('cart');
            if (savedCart) {
                setCartItems(JSON.parse(savedCart));
            }
        } finally {
            setLoading(false);
        }
    };


    const addToCart = async (book, quantity = 1) => {
        try {
            // Send to db
            const response = await api.post('/api/cart', {
                bookId: book.id,
                title: book.title,
                price: book.price,
                quantity: quantity,
                cover: book.cover
            });

            //setCartItems(cart);(test basis)

            // Update local state
            setCartItems(prev => {
                const existingItem = prev.find(item => item.bookId === book.id);
                if (existingItem) {
                    return prev.map(item =>
                        item.bookId === book.id
                            ? { ...item, quantity: item.quantity + quantity }
                            : item
                    );
                } else {
                    return [...prev, { ...book, bookId: book.id, quantity }];
                }
            });

            return response.data;
        } catch (error) {
            console.error('Error adding to cart:', error);
            // Fallback
            const savedCart = localStorage.getItem('cart');
            let cart = savedCart ? JSON.parse(savedCart) : [];
            const existingItem = cart.find(item => item.id === book.id);
            if (existingItem) {
                existingItem.quantity += quantity;
            } else {
                cart.push({ ...book, quantity });
            }
            localStorage.setItem('cart', JSON.stringify(cart));
            setCartItems(cart);
        }
    };


    const removeFromCart = async (bookId) => {
        try {
            await api.delete(`/api/cart/${bookId}`);
            setCartItems(prev => prev.filter(item => item.bookId !== bookId));
        } catch (error) {
            console.error('Error removing from cart:', error);
            const savedCart = localStorage.getItem('cart');
            let cart = savedCart ? JSON.parse(savedCart) : [];
            cart = cart.filter(item => item.id !== bookId);
            localStorage.setItem('cart', JSON.stringify(cart));
            setCartItems(cart);
        }
    };

    const updateQuantity = async (bookId, quantity) => {
        try {
            // Send to db
            const response = await api.put(`/api/cart/${bookId}`, { quantity });

            // Update local state
            setCartItems(prev => prev.map(item =>
                item.bookId === bookId || item.id === bookId
                    ? { ...item, quantity }
                    : item
            ));

            return response.data;
        } catch (error) {
            console.error('Error updating quantity:', error);
            // Fallback
            const savedCart = localStorage.getItem('cart');
            let cart = savedCart ? JSON.parse(savedCart) : [];
            cart = cart.map(item =>
                item.id === bookId ? { ...item, quantity } : item
            );
            localStorage.setItem('cart', JSON.stringify(cart));
            setCartItems(cart);
        }
    };

    const clearCart = async () => {
        try {
            await api.delete('/api/cart/clear');
            setCartItems([]);
        } catch (error) {
            console.error('Error clearing cart:', error);
            localStorage.removeItem('cart');
            setCartItems([]);
        }
    };

    return (
        <CartContext.Provider value={{
            cartItems,
            cartCount,
            loading,
            updateQuantity,
            addToCart,
            removeFromCart,
            clearCart,
            fetchCart
        }}>
            {children}
        </CartContext.Provider>
    );
};