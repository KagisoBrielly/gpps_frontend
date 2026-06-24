import React from 'react';
import IconButton from '@mui/material/IconButton';
import Badge from '@mui/material/Badge';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import { useCart } from '../LocalCartContext';
import { useNavigate } from 'react-router-dom';

const CartIcon = () => {
    const { cartCount } = useCart();
    const navigate = useNavigate();

    return (
        <IconButton
            onClick={() => navigate('/cart')}
            sx={{
                color: '#000000',
                '&:hover': {
                    backgroundColor: 'rgba(0, 0, 0, 0.04)',
                },
                marginRight: 2
            }}
        >
            <Badge
                badgeContent={cartCount}
                color="error"
                sx={{
                    '& .MuiBadge-badge': {
                        backgroundColor: '#f44336',
                        color: '#fff',
                        fontSize: '0.7rem',
                        height: 18,
                        minWidth: 18,
                    }
                }}
            >
                <ShoppingCartIcon />
            </Badge>
        </IconButton>
    );
};

export default CartIcon;