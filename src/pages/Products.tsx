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
  FormControlLabel,
  Switch,
  CircularProgress,
  Snackbar,
  Grid,
} from '@mui/material';
import { Add, Edit, Delete, Refresh } from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../api/client';
import type { ProductDto, ProductCreateDto, ProductUpdateDto } from '../types';
import { ProductCategory } from '../types';
import { useAuth } from '../context/AuthContext';

export const Products: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<ProductDto | null>(null);
  const [formData, setFormData] = useState<ProductCreateDto>({
    name: '',
    description: '',
    weight: 0,
    length: 0,
    width: 0,
    height: 0,
    category: ProductCategory.OTHER,
    isFragile: false,
    requiresColdStorage: false,
    isValuable: false,
    receiverId: 0,
  });
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [successMessage, setSuccessMessage] = useState<string>('');
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const { hasRole, isAuthenticated, user } = useAuth();
  const isAdmin = hasRole('ADMIN' as any);
  const isClient = hasRole('CLIENT' as any);
  const queryClient = useQueryClient();
  
  // Разрешаем создание товара авторизованным пользователям с ролями CLIENT или ADMIN
  // Если роли не определены, разрешаем всем авторизованным (для отладки)
  const canCreateProduct = isAuthenticated && (isClient || isAdmin || !user?.roles?.length);

  const { data: products, isLoading, error } = useQuery({
    queryKey: ['products'],
    queryFn: async () => {
      try {
        // Согласно документации, /products/my-products может возвращать пустой массив
        // Пробуем получить "мои товары"
        const myProducts = await apiClient.getMyProducts();
        console.log('Получены товары через my-products:', myProducts);
        
        // Если получили пустой массив, пробуем получить все товары (если эндпоинт существует)
        if (!myProducts || myProducts.length === 0) {
          try {
            const allProducts = await apiClient.getAllProducts();
            console.log('Получены товары через /products:', allProducts);
            if (allProducts && allProducts.length > 0) {
              return allProducts;
            }
          } catch (err: any) {
            // Эндпоинт /products не существует - это нормально
            if (err.response?.status !== 404) {
              console.error('Ошибка при получении всех товаров:', err);
            }
          }
        }
        
        return myProducts || [];
      } catch (err: any) {
        console.error('Ошибка загрузки товаров:', err);
        throw err;
      }
    },
  });

  const createMutation = useMutation({
    mutationFn: (data: ProductCreateDto) => apiClient.createProduct(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      setOpen(false);
      resetForm();
      setSuccessMessage('Товар успешно создан!');
      setErrorMessage('');
    },
    onError: (error: any) => {
      setErrorMessage(error.response?.data?.message || 'Ошибка при создании товара');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: ProductUpdateDto }) =>
      apiClient.updateProduct(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      setOpen(false);
      setEditingProduct(null);
      resetForm();
      setSuccessMessage('Товар успешно обновлен!');
      setErrorMessage('');
    },
    onError: (error: any) => {
      setErrorMessage(error.response?.data?.message || 'Ошибка при обновлении товара');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => apiClient.deleteProduct(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
    },
  });

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      weight: 0,
      length: 0,
      width: 0,
      height: 0,
      category: ProductCategory.OTHER,
      isFragile: false,
      requiresColdStorage: false,
      isValuable: false,
      receiverId: 0,
    });
  };

  const handleOpen = () => {
    setOpen(true);
    setEditingProduct(null);
    resetForm();
  };

  const handleEdit = (product: ProductDto) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      description: product.description || '',
      weight: product.weight,
      length: product.length,
      width: product.width,
      height: product.height,
      category: product.category,
      isFragile: product.isFragile,
      requiresColdStorage: product.requiresColdStorage,
      isValuable: product.isValuable,
      receiverId: product.receiverId,
    });
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    setEditingProduct(null);
    resetForm();
    setErrorMessage('');
    setFormErrors({});
  };

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};
    
    if (!formData.name.trim()) {
      errors.name = 'Название обязательно';
    }
    
    if (formData.weight <= 0) {
      errors.weight = 'Вес должен быть больше 0';
    }
    
    if (formData.length <= 0) {
      errors.length = 'Длина должна быть больше 0';
    }
    
    if (formData.width <= 0) {
      errors.width = 'Ширина должна быть больше 0';
    }
    
    if (formData.height <= 0) {
      errors.height = 'Высота должна быть больше 0';
    }
    
    if (formData.receiverId <= 0) {
      errors.receiverId = 'ID получателя должен быть больше 0';
    }
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    
    if (!validateForm()) {
      return;
    }
    
    if (editingProduct) {
      updateMutation.mutate({ id: editingProduct.id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  if (isLoading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="200px">
        <CircularProgress />
      </Box>
    );
  }
  
  if (error) {
    return (
      <Alert severity="error" sx={{ mb: 2 }}>
        Ошибка загрузки товаров: {error instanceof Error ? error.message : 'Неизвестная ошибка'}
      </Alert>
    );
  }

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4">Товары</Typography>
        <Box display="flex" gap={1}>
          <Button
            variant="outlined"
            startIcon={<Refresh />}
            onClick={() => queryClient.invalidateQueries({ queryKey: ['products'] })}
            disabled={isLoading}
          >
            Обновить
          </Button>
          {canCreateProduct && (
            <Button variant="contained" startIcon={<Add />} onClick={handleOpen}>
              Добавить товар
            </Button>
          )}
        </Box>
      </Box>
      
      {/* Отладочная информация */}
      {process.env.NODE_ENV === 'development' && (
        <Alert severity="info" sx={{ mb: 2 }}>
          <Typography variant="caption" component="div">
            <strong>Отладка:</strong><br />
            Роли: {user?.roles?.join(', ') || 'нет'} | 
            isClient: {isClient ? 'да' : 'нет'} | 
            isAdmin: {isAdmin ? 'да' : 'нет'}<br />
            Товаров загружено: {products?.length || 0}<br />
            Загрузка: {isLoading ? 'да' : 'нет'}<br />
            Ошибка: {error ? String(error) : 'нет'}
          </Typography>
        </Alert>
      )}

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>ID</TableCell>
              <TableCell>Название</TableCell>
              <TableCell>Вес</TableCell>
              <TableCell>Размеры</TableCell>
              <TableCell>Категория</TableCell>
              <TableCell>Хрупкий</TableCell>
              <TableCell>Холод</TableCell>
              <TableCell>Ценный</TableCell>
              <TableCell align="right">Действия</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {!products || products.length === 0 ? (
              <TableRow>
                <TableCell colSpan={9} align="center">
                  <Box sx={{ py: 3 }}>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      Товары не найдены
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {canCreateProduct && 'Создайте первый товар, нажав кнопку "Добавить товар"'}
                    </Typography>
                    {process.env.NODE_ENV === 'development' && (
                      <Typography variant="caption" color="error" display="block" sx={{ mt: 1 }}>
                        Отладка: products = {JSON.stringify(products)}, 
                        isLoading = {String(isLoading)}, 
                        error = {error ? String(error) : 'нет'}
                      </Typography>
                    )}
                  </Box>
                </TableCell>
              </TableRow>
            ) : (
              products.map((product) => (
              <TableRow key={product.id}>
                <TableCell>{product.id}</TableCell>
                <TableCell>{product.name}</TableCell>
                <TableCell>{product.weight} кг</TableCell>
                <TableCell>
                  {product.length}×{product.width}×{product.height} см
                </TableCell>
                <TableCell>{product.category}</TableCell>
                <TableCell>{product.isFragile ? 'Да' : 'Нет'}</TableCell>
                <TableCell>{product.requiresColdStorage ? 'Да' : 'Нет'}</TableCell>
                <TableCell>{product.isValuable ? 'Да' : 'Нет'}</TableCell>
                <TableCell align="right">
                  {canCreateProduct && (
                    <>
                      <IconButton size="small" onClick={() => handleEdit(product)}>
                        <Edit />
                      </IconButton>
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => {
                          if (window.confirm('Удалить товар?')) {
                            deleteMutation.mutate(product.id);
                          }
                        }}
                      >
                        <Delete />
                      </IconButton>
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
            {editingProduct ? 'Редактировать товар' : 'Добавить товар'}
          </DialogTitle>
          <DialogContent>
            {errorMessage && (
              <Alert severity="error" sx={{ mb: 2 }} onClose={() => setErrorMessage('')}>
                {errorMessage}
              </Alert>
            )}
            <TextField
              autoFocus
              margin="dense"
              label="Название"
              fullWidth
              variant="standard"
              value={formData.name}
              onChange={(e) => {
                setFormData({ ...formData, name: e.target.value });
                if (formErrors.name) setFormErrors({ ...formErrors, name: '' });
              }}
              error={!!formErrors.name}
              helperText={formErrors.name}
              required
            />
            <TextField
              margin="dense"
              label="Описание"
              fullWidth
              multiline
              rows={3}
              variant="standard"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
            <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 2, mt: 2 }}>
              <TextField
                margin="dense"
                label="Вес (кг)"
                type="number"
                fullWidth
                variant="standard"
                value={formData.weight || ''}
                onChange={(e) => {
                  const value = parseFloat(e.target.value) || 0;
                  setFormData({ ...formData, weight: value });
                  if (formErrors.weight) setFormErrors({ ...formErrors, weight: '' });
                }}
                error={!!formErrors.weight}
                helperText={formErrors.weight}
                inputProps={{ min: 0, step: 0.1 }}
                required
              />
              <TextField
                margin="dense"
                label="Категория"
                select
                fullWidth
                variant="standard"
                value={formData.category}
                onChange={(e) =>
                  setFormData({ ...formData, category: e.target.value as ProductCategory })
                }
                required
              >
                {Object.values(ProductCategory).map((category) => (
                  <MenuItem key={category} value={category}>
                    {category}
                  </MenuItem>
                ))}
              </TextField>
            </Box>
            
            <Typography variant="subtitle2" sx={{ mt: 2, mb: 1 }}>
              Размеры (см)
            </Typography>
            <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 2 }}>
              <TextField
                margin="dense"
                label="Длина"
                type="number"
                fullWidth
                variant="standard"
                value={formData.length || ''}
                onChange={(e) => {
                  const value = parseFloat(e.target.value) || 0;
                  setFormData({ ...formData, length: value });
                  if (formErrors.length) setFormErrors({ ...formErrors, length: '' });
                }}
                error={!!formErrors.length}
                helperText={formErrors.length}
                inputProps={{ min: 0, step: 0.1 }}
                required
              />
              <TextField
                margin="dense"
                label="Ширина"
                type="number"
                fullWidth
                variant="standard"
                value={formData.width || ''}
                onChange={(e) => {
                  const value = parseFloat(e.target.value) || 0;
                  setFormData({ ...formData, width: value });
                  if (formErrors.width) setFormErrors({ ...formErrors, width: '' });
                }}
                error={!!formErrors.width}
                helperText={formErrors.width}
                inputProps={{ min: 0, step: 0.1 }}
                required
              />
              <TextField
                margin="dense"
                label="Высота"
                type="number"
                fullWidth
                variant="standard"
                value={formData.height || ''}
                onChange={(e) => {
                  const value = parseFloat(e.target.value) || 0;
                  setFormData({ ...formData, height: value });
                  if (formErrors.height) setFormErrors({ ...formErrors, height: '' });
                }}
                error={!!formErrors.height}
                helperText={formErrors.height}
                inputProps={{ min: 0, step: 0.1 }}
                required
              />
            </Box>
            <TextField
              margin="dense"
              label="ID получателя"
              type="number"
              fullWidth
              variant="standard"
              value={formData.receiverId || ''}
              onChange={(e) => {
                const value = parseInt(e.target.value) || 0;
                setFormData({ ...formData, receiverId: value });
                if (formErrors.receiverId) setFormErrors({ ...formErrors, receiverId: '' });
              }}
              error={!!formErrors.receiverId}
              helperText={formErrors.receiverId || 'Введите ID пользователя-получателя'}
              inputProps={{ min: 1 }}
              required
            />
            <Box sx={{ mt: 2, display: 'flex', flexDirection: 'column', gap: 1 }}>
              <FormControlLabel
                control={
                  <Switch
                    checked={formData.isFragile}
                    onChange={(e) =>
                      setFormData({ ...formData, isFragile: e.target.checked })
                    }
                  />
                }
                label="Хрупкий товар"
              />
              <FormControlLabel
                control={
                  <Switch
                    checked={formData.requiresColdStorage}
                    onChange={(e) =>
                      setFormData({ ...formData, requiresColdStorage: e.target.checked })
                    }
                  />
                }
                label="Требует холодильного хранения"
              />
              <FormControlLabel
                control={
                  <Switch
                    checked={formData.isValuable}
                    onChange={(e) =>
                      setFormData({ ...formData, isValuable: e.target.checked })
                    }
                  />
                }
                label="Ценный товар"
              />
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleClose} disabled={createMutation.isPending || updateMutation.isPending}>
              Отмена
            </Button>
            <Button 
              type="submit" 
              variant="contained"
              disabled={createMutation.isPending || updateMutation.isPending}
              startIcon={(createMutation.isPending || updateMutation.isPending) && <CircularProgress size={16} />}
            >
              {createMutation.isPending || updateMutation.isPending
                ? (editingProduct ? 'Сохранение...' : 'Создание...')
                : (editingProduct ? 'Сохранить' : 'Создать')}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      <Snackbar
        open={!!successMessage}
        autoHideDuration={6000}
        onClose={() => setSuccessMessage('')}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert onClose={() => setSuccessMessage('')} severity="success" sx={{ width: '100%' }}>
          {successMessage}
        </Alert>
      </Snackbar>
    </Box>
  );
};

