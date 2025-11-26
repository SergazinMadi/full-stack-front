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
} from '@mui/material';
import { Add, Edit, Delete } from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../api/client';
import type { CityDto, CityCreateDto } from '../types';
import { useAuth } from '../context/AuthContext';

export const Cities: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [editingCity, setEditingCity] = useState<CityDto | null>(null);
  const [formData, setFormData] = useState<CityCreateDto>({ name: '', country: '' });
  const { hasRole } = useAuth();
  const isAdmin = hasRole('ADMIN' as any);
  const queryClient = useQueryClient();

  const { data: cities, isLoading, error } = useQuery({
    queryKey: ['cities'],
    queryFn: () => apiClient.getAllCities(),
  });

  const [errorMessage, setErrorMessage] = useState<string>('');

  const createMutation = useMutation({
    mutationFn: (data: CityCreateDto) => apiClient.createCity(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cities'] });
      setOpen(false);
      setFormData({ name: '', country: '' });
      setErrorMessage('');
    },
    onError: (error: any) => {
      setErrorMessage(error.response?.data?.message || 'Ошибка при создании города');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: CityCreateDto }) =>
      apiClient.updateCity(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cities'] });
      setOpen(false);
      setEditingCity(null);
      setFormData({ name: '', country: '' });
      setErrorMessage('');
    },
    onError: (error: any) => {
      setErrorMessage(error.response?.data?.message || 'Ошибка при обновлении города');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => apiClient.deleteCity(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cities'] });
    },
  });

  const handleOpen = () => {
    setOpen(true);
    setEditingCity(null);
    setFormData({ name: '', country: '' });
  };

  const handleEdit = (city: CityDto) => {
    setEditingCity(city);
    setFormData({ name: city.name, country: city.country });
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    setEditingCity(null);
    setFormData({ name: '', country: '' });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingCity) {
      updateMutation.mutate({ id: editingCity.id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  if (isLoading) return <Typography>Загрузка...</Typography>;
  if (error) return <Alert severity="error">Ошибка загрузки городов</Alert>;

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4">Города</Typography>
        <Button variant="contained" startIcon={<Add />} onClick={handleOpen}>
          Добавить город
        </Button>
      </Box>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>ID</TableCell>
              <TableCell>Название</TableCell>
              <TableCell>Страна</TableCell>
              <TableCell align="right">Действия</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {!cities || cities.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} align="center">
                  <Typography variant="body2" color="text.secondary">
                    Города не найдены
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              cities.map((city) => (
              <TableRow key={city.id}>
                <TableCell>{city.id}</TableCell>
                <TableCell>{city.name}</TableCell>
                <TableCell>{city.country}</TableCell>
                <TableCell align="right">
                  <IconButton size="small" onClick={() => handleEdit(city)}>
                    <Edit />
                  </IconButton>
                  {isAdmin && (
                    <IconButton
                      size="small"
                      color="error"
                      onClick={() => {
                        if (window.confirm('Удалить город?')) {
                          deleteMutation.mutate(city.id);
                        }
                      }}
                    >
                      <Delete />
                    </IconButton>
                  )}
                </TableCell>
              </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
        <form onSubmit={handleSubmit}>
          <DialogTitle>{editingCity ? 'Редактировать город' : 'Добавить город'}</DialogTitle>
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
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
            <TextField
              margin="dense"
              label="Страна"
              fullWidth
              variant="standard"
              value={formData.country}
              onChange={(e) => setFormData({ ...formData, country: e.target.value })}
              required
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={handleClose}>Отмена</Button>
            <Button type="submit" variant="contained">
              {editingCity ? 'Сохранить' : 'Создать'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
};

