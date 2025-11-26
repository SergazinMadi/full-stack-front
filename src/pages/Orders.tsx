import React, { useState } from 'react';
import {
  Box,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Alert,
  MenuItem,
  Chip,
} from '@mui/material';
import { Add, Edit, Delete, Visibility } from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../api/client';
import type { OrderDto, OrderCreateDto, OrderUpdateDto } from '../types';
import { OrderStatus, PaymentMethod } from '../types';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export const Orders: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [editingOrder, setEditingOrder] = useState<OrderDto | null>(null);
  const [formData, setFormData] = useState<OrderCreateDto>({
    driverId: 0,
    fromPointId: 0,
    toPointId: 0,
    pickupDatePlanned: '',
    deliveryDatePlanned: '',
    deliveryCost: 0,
    paymentMethod: PaymentMethod.CASH,
  });
  const { hasRole } = useAuth();
  const isAdmin = hasRole('ADMIN' as any);
  const isManager = hasRole('MANAGER' as any);
  const isClient = hasRole('CLIENT' as any);
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const isDriver = hasRole('DRIVER' as any);

  const { data: orders = [], isLoading, error } = useQuery({
    queryKey: ['orders', isDriver],
    queryFn: async () => {
      if (isDriver) {
        return apiClient.getDriverOrders();
      }
      // Для других ролей в API нет эндпоинта для получения всех заказов
      // Можно использовать фильтрацию по статусу или другим параметрам
      return [];
    },
    enabled: true,
  });

  const { data: pickupPoints } = useQuery({
    queryKey: ['pickupPoints'],
    queryFn: () => apiClient.getAllPickupPoints(),
  });

  const createMutation = useMutation({
    mutationFn: (data: OrderCreateDto) => apiClient.createOrder(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      setOpen(false);
      resetForm();
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: OrderUpdateDto }) =>
      apiClient.updateOrder(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      setOpen(false);
      setEditingOrder(null);
      resetForm();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => apiClient.deleteOrder(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['orders'] });
    },
  });

  const resetForm = () => {
    setFormData({
      driverId: 0,
      fromPointId: 0,
      toPointId: 0,
      pickupDatePlanned: '',
      deliveryDatePlanned: '',
      deliveryCost: 0,
      paymentMethod: PaymentMethod.CASH,
    });
  };

  const handleOpen = () => {
    setOpen(true);
    setEditingOrder(null);
    resetForm();
  };

  const handleEdit = (order: OrderDto) => {
    setEditingOrder(order);
    setFormData({
      driverId: order.driverId || 0,
      fromPointId: order.fromPointId,
      toPointId: order.toPointId,
      pickupDatePlanned: order.pickupDatePlanned,
      deliveryDatePlanned: order.deliveryDatePlanned,
      deliveryCost: order.deliveryCost,
      paymentMethod: order.paymentMethod,
    });
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    setEditingOrder(null);
    resetForm();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingOrder) {
      updateMutation.mutate({ id: editingOrder.id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const getStatusColor = (status: OrderStatus) => {
    const colors: Record<OrderStatus, 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning'> = {
      [OrderStatus.CREATED]: 'info',
      [OrderStatus.ASSIGNED_TO_DRIVER]: 'primary',
      [OrderStatus.PICKUP_IN_PROGRESS]: 'warning',
      [OrderStatus.PICKED_UP]: 'primary',
      [OrderStatus.IN_TRANSIT]: 'info',
      [OrderStatus.AT_PICKUP_POINT]: 'info',
      [OrderStatus.OUT_FOR_DELIVERY]: 'warning',
      [OrderStatus.DELIVERED]: 'success',
      [OrderStatus.RETURNED_TO_SENDER]: 'error',
      [OrderStatus.CANCELLED]: 'error',
      [OrderStatus.LOST]: 'error',
      [OrderStatus.DAMAGED]: 'error',
    };
    return colors[status] || 'default';
  };

  if (isLoading) return <Typography>Загрузка...</Typography>;
  if (error) return <Alert severity="error">Ошибка загрузки заказов</Alert>;

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4">Заказы</Typography>
        {(isClient || isAdmin) && (
          <Button variant="contained" startIcon={<Add />} onClick={handleOpen}>
            Создать заказ
          </Button>
        )}
      </Box>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Номер заказа</TableCell>
              <TableCell>Статус</TableCell>
              <TableCell>Откуда</TableCell>
              <TableCell>Куда</TableCell>
              <TableCell>Стоимость</TableCell>
              <TableCell>Оплачен</TableCell>
              <TableCell align="right">Действия</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {orders.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} align="center">
                  <Typography variant="body2" color="text.secondary">
                    {isDriver
                      ? 'У вас пока нет заказов'
                      : 'Заказы не найдены. Используйте фильтры для поиска.'}
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              orders.map((order) => (
              <TableRow key={order.id}>
                <TableCell>{order.orderNumber}</TableCell>
                <TableCell>
                  <Chip label={order.status} color={getStatusColor(order.status)} size="small" />
                </TableCell>
                <TableCell>{order.fromPointId}</TableCell>
                <TableCell>{order.toPointId}</TableCell>
                <TableCell>{order.deliveryCost} ₽</TableCell>
                <TableCell>{order.isPaid ? 'Да' : 'Нет'}</TableCell>
                <TableCell align="right">
                  <IconButton
                    size="small"
                    onClick={() => navigate(`/orders/${order.id}`)}
                  >
                    <Visibility />
                  </IconButton>
                  {(isAdmin || isManager) && (
                    <>
                      <IconButton size="small" onClick={() => handleEdit(order)}>
                        <Edit />
                      </IconButton>
                      {isAdmin && (
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() => {
                            if (window.confirm('Удалить заказ?')) {
                              deleteMutation.mutate(order.id);
                            }
                          }}
                        >
                          <Delete />
                        </IconButton>
                      )}
                    </>
                  )}
                </TableCell>
              </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
        <form onSubmit={handleSubmit}>
          <DialogTitle>
            {editingOrder ? 'Редактировать заказ' : 'Создать заказ'}
          </DialogTitle>
          <DialogContent>
            <TextField
              margin="dense"
              label="ID водителя"
              type="number"
              fullWidth
              variant="standard"
              value={formData.driverId}
              onChange={(e) =>
                setFormData({ ...formData, driverId: parseInt(e.target.value) })
              }
              required
            />
            <TextField
              margin="dense"
              select
              label="Откуда (пункт выдачи)"
              fullWidth
              variant="standard"
              value={formData.fromPointId}
              onChange={(e) =>
                setFormData({ ...formData, fromPointId: parseInt(e.target.value) })
              }
              required
            >
              {pickupPoints?.map((point) => (
                <MenuItem key={point.id} value={point.id}>
                  {point.name}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              margin="dense"
              select
              label="Куда (пункт выдачи)"
              fullWidth
              variant="standard"
              value={formData.toPointId}
              onChange={(e) =>
                setFormData({ ...formData, toPointId: parseInt(e.target.value) })
              }
              required
            >
              {pickupPoints?.map((point) => (
                <MenuItem key={point.id} value={point.id}>
                  {point.name}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              margin="dense"
              label="Дата забора (планируемая)"
              type="datetime-local"
              fullWidth
              variant="standard"
              value={formData.pickupDatePlanned}
              onChange={(e) =>
                setFormData({ ...formData, pickupDatePlanned: e.target.value })
              }
              InputLabelProps={{ shrink: true }}
              required
            />
            <TextField
              margin="dense"
              label="Дата доставки (планируемая)"
              type="datetime-local"
              fullWidth
              variant="standard"
              value={formData.deliveryDatePlanned}
              onChange={(e) =>
                setFormData({ ...formData, deliveryDatePlanned: e.target.value })
              }
              InputLabelProps={{ shrink: true }}
              required
            />
            <TextField
              margin="dense"
              label="Стоимость доставки"
              type="number"
              fullWidth
              variant="standard"
              value={formData.deliveryCost}
              onChange={(e) =>
                setFormData({ ...formData, deliveryCost: parseFloat(e.target.value) })
              }
              required
            />
            <TextField
              margin="dense"
              select
              label="Способ оплаты"
              fullWidth
              variant="standard"
              value={formData.paymentMethod}
              onChange={(e) =>
                setFormData({ ...formData, paymentMethod: e.target.value as PaymentMethod })
              }
              required
            >
              {Object.values(PaymentMethod).map((method) => (
                <MenuItem key={method} value={method}>
                  {method}
                </MenuItem>
              ))}
            </TextField>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleClose}>Отмена</Button>
            <Button type="submit" variant="contained">
              {editingOrder ? 'Сохранить' : 'Создать'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
};

