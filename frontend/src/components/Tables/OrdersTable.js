import React from 'react';
import { DataGrid } from '@mui/x-data-grid';
import Paper from '@mui/material/Paper';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import VisibilityIcon from '@mui/icons-material/Visibility';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import CircularProgress from '@mui/material/CircularProgress';
import Typography from '@mui/material/Typography';

const STATUS_COLORS = {
    PENDING: '#ff9800',
    PAID: '#4caf50',
    PROCESSING: '#2196f3',
    COMPLETED: '#8bc34a',
    CANCELLED: '#f44336',
};

const ALL_STATUSES = ['PENDING', 'PAID', 'PROCESSING', 'COMPLETED', 'CANCELLED'];

function OrdersTable({ rows = [], loading = false, onView, onStatusChange, paginationModel, onPaginationModelChange, rowCount }) {

    const columns = [
        {
            field: 'id',
            headerName: 'Order ID',
            width: 130,
            renderCell: (params) => (
                <Typography variant="body2" sx={{ color: '#d4a04a', fontFamily: 'monospace', fontSize: '0.75rem' }}>
                    {params.value?.substring(0, 8)}…
                </Typography>
            )
        },
        {
            field: 'customer_name',
            headerName: 'Customer',
            flex: 1,
            minWidth: 180,
            renderCell: (params) => (
                <Box>
                    <Typography variant="body2" sx={{ fontWeight: 500, color: '#f0e8dc' }}>
                        {params.value || 'Unknown'}
                    </Typography>
                    <Typography variant="caption" sx={{ color: '#9a9088' }}>
                        {params.row.customer_email || ''}
                    </Typography>
                </Box>
            )
        },
        {
            field: 'total_amount',
            headerName: 'Total (P)',
            width: 120,
            type: 'number',
            headerAlign: 'right',
            align: 'right',
            renderCell: (params) => (
                <Box sx={{ fontWeight: 600, color: '#d4a04a' }}>
                    P {parseFloat(params.value || 0).toFixed(2)}
                </Box>
            )
        },
        {
            field: 'item_count',
            headerName: 'Items',
            width: 80,
            type: 'number',
            headerAlign: 'center',
            align: 'center',
            renderCell: (params) => (
                <Chip
                    label={params.value || 0}
                    size="small"
                    sx={{
                        backgroundColor: 'rgba(212,160,74,0.1)',
                        color: '#d4a04a',
                        fontWeight: 600,
                        minWidth: 36
                    }}
                />
            )
        },
        {
            field: 'status',
            headerName: 'Status',
            width: 160,
            renderCell: (params) => {
                const status = params.value || 'PENDING';
                const color = STATUS_COLORS[status] || '#9e9e9e';

                if (!onStatusChange) {
                    return (
                        <Chip
                            label={status}
                            size="small"
                            sx={{ backgroundColor: `${color}20`, color: color, fontWeight: 600 }}
                        />
                    );
                }

                return (
                    <Select
                        value={status}
                        size="small"
                        onChange={(e) => onStatusChange(params.row.id, e.target.value)}
                        sx={{
                            color: color,
                            fontWeight: 600,
                            fontSize: '0.75rem',
                            height: 30,
                            '.MuiOutlinedInput-notchedOutline': { borderColor: `${color}40` },
                            '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: color },
                            '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: color },
                            '.MuiSvgIcon-root': { color: color },
                        }}
                        MenuProps={{
                            PaperProps: {
                                sx: {
                                    backgroundColor: '#1a1918',
                                    border: '1px solid #332f2b',
                                    '& .MuiMenuItem-root': {
                                        color: '#f0e8dc',
                                        fontSize: '0.8rem',
                                        '&:hover': { backgroundColor: 'rgba(212,160,74,0.1)' },
                                        '&.Mui-selected': { backgroundColor: 'rgba(212,160,74,0.15)' },
                                    }
                                }
                            }
                        }}
                    >
                        {ALL_STATUSES.map((s) => (
                            <MenuItem key={s} value={s}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <Box sx={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: STATUS_COLORS[s] }} />
                                    {s}
                                </Box>
                            </MenuItem>
                        ))}
                    </Select>
                );
            }
        },
        {
            field: 'payment_ref',
            headerName: 'Payment Ref',
            width: 130,
            renderCell: (params) => (
                <Typography variant="caption" sx={{ color: params.value ? '#f0e8dc' : '#555' }}>
                    {params.value || '—'}
                </Typography>
            )
        },
        {
            field: 'created_at',
            headerName: 'Date',
            width: 150,
            renderCell: (params) => {
                const date = params.value ? new Date(params.value) : null;
                return (
                    <Typography variant="caption" sx={{ color: '#9a9088' }}>
                        {date ? date.toLocaleDateString('en-GB', {
                            day: '2-digit', month: 'short', year: 'numeric',
                            hour: '2-digit', minute: '2-digit'
                        }) : '—'}
                    </Typography>
                );
            }
        },
        {
            field: 'actions',
            headerName: '',
            width: 60,
            sortable: false,
            headerAlign: 'center',
            align: 'center',
            renderCell: (params) => (
                <IconButton
                    size="small"
                    onClick={() => onView && onView(params.row)}
                    sx={{ color: '#5a9ec9', '&:hover': { color: '#6fb3de' } }}
                >
                    <VisibilityIcon fontSize="small" />
                </IconButton>
            )
        }
    ];

    return (
        <Paper sx={{
            height: 600,
            width: '100%',
            backgroundColor: '#0f0e0e',
            borderRadius: 2,
            overflow: 'hidden',
            '& .MuiDataGrid-root': {
                border: 'none',
                color: '#f0e8dc',
            },
            '& .MuiDataGrid-cell': {
                borderBottomColor: '#1a1918',
            },
            '& .MuiDataGrid-columnHeaders': {
                backgroundColor: '#87CEEB',
                color: '#111111',
                borderBottomColor: '#332f2b',
                fontWeight: 700,
                fontSize: '0.85rem',
                '& .MuiDataGrid-columnHeaderTitle': {
                    fontWeight: 700,
                    color: '#111111'
                }
            },
            '& .MuiDataGrid-footerContainer': {
                backgroundColor: '#111010',
                borderTopColor: '#332f2b',
                color: '#9a9088'
            },
            '& .MuiTablePagination-root': {
                color: '#9a9088'
            },
            '& .MuiDataGrid-row': {
                '&:hover': {
                    backgroundColor: '#000000 !important',
                }
            },
            '& .MuiDataGrid-selectedRowCount': {
                color: '#d4a04a'
            },
            '& .MuiCheckbox-root': {
                color: '#9a9088',
                '&.Mui-checked': {
                    color: '#d4a04a'
                }
            },
            '& .MuiDataGrid-overlay': {
                backgroundColor: 'rgba(17, 16, 16, 0.8)',
            }
        }}>
            {loading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
                    <CircularProgress sx={{ color: '#d4a04a' }} />
                </Box>
            ) : (
                <DataGrid
                    rows={rows}
                    columns={columns}
                    paginationModel={paginationModel}
                    onPaginationModelChange={onPaginationModelChange}
                    pageSizeOptions={[5, 10, 25, 50]}
                    rowCount={rowCount}
                    paginationMode="server"
                    disableRowSelectionOnClick
                    getRowHeight={() => 'auto'}
                    sx={{
                        border: 0,
                        '& .MuiDataGrid-virtualScroller': {
                            backgroundColor: '#1a1918'
                        },
                        '& .MuiDataGrid-row.Mui-hovered': {
                            backgroundColor: '#000000 !important',
                        },
                        '& .MuiDataGrid-row:hover': {
                            backgroundColor: '#000000 !important',
                        },
                        '& .MuiDataGrid-cell': {
                            display: 'flex',
                            alignItems: 'center',
                            py: 1,
                        }
                    }}
                />
            )}
        </Paper>
    );
}

export default OrdersTable;
