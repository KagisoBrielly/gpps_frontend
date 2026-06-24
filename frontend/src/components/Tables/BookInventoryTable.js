import React, { useState } from 'react';
import { DataGrid } from '@mui/x-data-grid';
import Paper from '@mui/material/Paper';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import DeleteIcon from '@mui/icons-material/Delete';
import VisibilityIcon from '@mui/icons-material/Visibility';
import CircularProgress from '@mui/material/CircularProgress';
import Typography from '@mui/material/Typography';

function BookInventoryTable({ rows = [], loading = false, onDelete, onView, paginationModel, onPaginationModelChange, rowCount }) {

    const columns = [
        {
            field: 'title',
            headerName: 'Title',
            flex: 1.5,
            minWidth: 220,
            renderCell: (params) => (
                <Box sx={{ fontWeight: 500, color: '#f0e8dc' }}>
                    {params.value}
                </Box>
            )
        },
        {
            field: 'isbn',
            headerName: 'ISBN',
            width: 140,
        },
        {
            field: 'department_name',
            headerName: 'Department',
            width: 150,
            renderCell: (params) => (
                <Chip
                    label={params.value || '—'}
                    size="small"
                    sx={{
                        backgroundColor: 'rgba(90,158,201,0.1)',
                        color: '#5a9ec9',
                        fontSize: '0.7rem',
                        height: 24
                    }}
                />
            )
        },
        {
            field: 'category_name',
            headerName: 'Category',
            width: 140,
            renderCell: (params) => (
                <Chip
                    label={params.value || '—'}
                    size="small"
                    sx={{
                        backgroundColor: 'rgba(212,160,74,0.1)',
                        color: '#d4a04a',
                        fontSize: '0.7rem',
                        height: 24
                    }}
                />
            )
        },
        {
            field: 'family_name',
            headerName: 'Family',
            width: 130,
            renderCell: (params) => params.value ? (
                <Chip
                    label={params.value}
                    size="small"
                    sx={{
                        backgroundColor: 'rgba(156,114,203,0.1)',
                        color: '#9c72cb',
                        fontSize: '0.7rem',
                        height: 24
                    }}
                />
            ) : <Typography variant="caption" sx={{ color: '#555' }}>—</Typography>
        },
        {
            field: 'product_type',
            headerName: 'Type',
            width: 110,
            renderCell: (params) => (
                <Chip
                    label={params.value || '—'}
                    size="small"
                    variant="outlined"
                    sx={{
                        borderColor: params.value === 'PHYSICAL' ? '#4caf50' : '#2196f3',
                        color: params.value === 'PHYSICAL' ? '#4caf50' : '#2196f3',
                        fontSize: '0.65rem',
                        height: 22
                    }}
                />
            )
        },
        {
            field: 'format',
            headerName: 'Format',
            width: 100,
        },
        {
            field: 'price',
            headerName: 'Price (P)',
            width: 100,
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
            field: 'available_stock',
            headerName: 'Available',
            width: 100,
            type: 'number',
            headerAlign: 'center',
            align: 'center',
            renderCell: (params) => {
                const stock = parseInt(params.value) || 0;
                let color = '#4caf50';
                if (stock === 0) color = '#f44336';
                else if (stock <= 10) color = '#ff9800';

                return (
                    <Chip
                        label={stock}
                        size="small"
                        sx={{
                            backgroundColor: `${color}20`,
                            color: color,
                            fontWeight: 600,
                            minWidth: 50
                        }}
                    />
                );
            }
        },
        {
            field: 'reserved_stock',
            headerName: 'Reserved',
            width: 90,
            type: 'number',
            headerAlign: 'center',
            align: 'center',
            renderCell: (params) => {
                const reserved = parseInt(params.value) || 0;
                return (
                    <Chip
                        label={reserved}
                        size="small"
                        sx={{
                            backgroundColor: reserved > 0 ? 'rgba(255,152,0,0.15)' : 'rgba(255,255,255,0.05)',
                            color: reserved > 0 ? '#ff9800' : '#555',
                            fontWeight: 600,
                            minWidth: 40
                        }}
                    />
                );
            }
        },
        {
            field: 'actions',
            headerName: 'Actions',
            width: 100,
            sortable: false,
            headerAlign: 'center',
            align: 'center',
            renderCell: (params) => (
                <Box sx={{ display: 'flex', gap: 0.5 }}>
                    <IconButton
                        size="small"
                        onClick={() => onView && onView(params.row)}
                        sx={{ color: '#5a9ec9', '&:hover': { color: '#6fb3de' } }}
                    >
                        <VisibilityIcon fontSize="small" />
                    </IconButton>
                    <IconButton
                        size="small"
                        onClick={() => onDelete && onDelete(params.row.id)}
                        sx={{ color: '#c94f4f', '&:hover': { color: '#e06060' } }}
                    >
                        <DeleteIcon fontSize="small" />
                    </IconButton>
                </Box>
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
                    checkboxSelection
                    disableRowSelectionOnClick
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
                        }
                    }}
                />
            )}
        </Paper>
    );
}

export default BookInventoryTable;