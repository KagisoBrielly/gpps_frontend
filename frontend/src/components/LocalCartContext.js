import React, { createContext, useState, useContext, useEffect } from 'react';
import { cartApi } from './services/cartApi';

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
        loadCartFromLocalStorage();
    }, []);

    
    useEffect(() => {
        saveCartToLocalStorage();
        updateCartCount();
    }, [cartItems]);

    const loadCartFromLocalStorage = async () => {
        const token = localStorage.getItem('token');
        if (token) {
            try {
                const response = await cartApi.getCart();
                if (response.status === 'success' && response.data?.items) {
                    // Map backend items to frontend format
                    const backendItems = response.data.items.map(item => ({
                        id: item.productId,
                        title: item.product.title,
                        price: item.product.price,
                        quantity: item.quantity,
                        isbn: item.product.isbn,
                        genre: item.product.genre
                    }));
                    setCartItems(backendItems);
                    return;
                }
            } catch (err) {
                console.error('Failed to load cart from backend', err);
            }
        }

        // Fallback to local storage
        const savedCart = localStorage.getItem('bookstore_cart');
        if (savedCart) {
            try {
                setCartItems(JSON.parse(savedCart));
            } catch (error) {
                console.error('Error loading cart:', error);
                setCartItems([]);
            }
        } else {
            setCartItems([]);
        }
    };

    const saveCartToLocalStorage = () => {
        localStorage.setItem('bookstore_cart', JSON.stringify(cartItems));
    };

    const updateCartCount = () => {
        const totalCount = cartItems.reduce((sum, item) => sum + (item.quantity || 1), 0);
        setCartCount(totalCount);
    };

    
    const addToCart = async (book, quantity = 1) => {
        const token = localStorage.getItem('token');
        if (token) {
            try {
                await cartApi.addItem(book.id, quantity);
            } catch (err) {
                console.error('Failed to add item to backend cart', err);
            }
        }

        setCartItems(prev => {
            const existingItem = prev.find(item => item.id === book.id);
            if (existingItem) {
                return prev.map(item =>
                    item.id === book.id
                        ? { ...item, quantity: item.quantity + quantity }
                        : item
                );
            } else {
                return [...prev, { 
                    ...book, 
                    quantity: quantity,
                    addedAt: new Date().toISOString()
                }];
            }
        });
        console.log(`✅ Added to cart: ${book.title} (${quantity})`);
    };

    // Remove item from cart
    const removeFromCart = async (bookId) => {
        const token = localStorage.getItem('token');
        if (token) {
            try {
                await cartApi.removeItem(bookId);
            } catch (err) {
                console.error('Failed to remove item from backend cart', err);
            }
        }

        const removedItem = cartItems.find(item => item.id === bookId);
        setCartItems(prev => prev.filter(item => item.id !== bookId));
        if (removedItem) {
            console.log(`❌ Removed from cart: ${removedItem.title}`);
        }
    };

    // Update quantity
    const updateQuantity = async (bookId, quantity) => {
        if (quantity < 1) return;

        const token = localStorage.getItem('token');
        if (token) {
            try {
                await cartApi.updateItem(bookId, quantity);
            } catch (err) {
                console.error('Failed to update item quantity in backend cart', err);
            }
        }

        setCartItems(prev => prev.map(item =>
            item.id === bookId
                ? { ...item, quantity }
                : item
        ));
        console.log(`🔄 Updated quantity for item ID ${bookId} to ${quantity}`);
    };

    // Clear cart
    const clearCart = async () => {
        const token = localStorage.getItem('token');
        if (token) {
            try {
                await cartApi.clearCart();
            } catch (err) {
                console.error('Failed to clear backend cart', err);
            }
        }

        setCartItems([]);
        console.log('🗑️ Cart cleared');
    };

    // Get total price
    const getCartTotal = () => {
        return cartItems.reduce((sum, item) => sum + ((item.price || 0) * (item.quantity || 1)), 0);
    };

    return (
        <CartContext.Provider value={{
            cartItems,
            cartCount,
            loading,
            addToCart,
            removeFromCart,
            updateQuantity,
            clearCart,
            getCartTotal
        }}>
            {children}
        </CartContext.Provider>
    );
};