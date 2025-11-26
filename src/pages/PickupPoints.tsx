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
  Switch,
  FormControlLabel,
} from '@mui/material';
import { Add, Edit, Delete } from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../api/client';
import type {
  PickupPointDto,
  PickupPointCreateDto,
  PickupPointUpdateDto,
} from '../types';
import { PickupPointType } from '../types';
import { useAuth } from '../context/AuthContext';

export const PickupPoints: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [editingPoint, setEditingPoint] = useState<PickupPointDto | null>(null);
  const [formData, setFormData] = useState<PickupPointCreateDto>({
    name: '',
    address: '',
    cityId: 0,
    phone: '',
    workingHours: '',
    latitude: 0,
    longitude: 0,
    maxCapacity: 0,
    maxPackageWeight: 0,
    hasColdStorage: false,
    type: PickupPointType.WAREHOUSE,
  });
  const { hasRole } = useAuth();
  const isAdmin = hasRole('ADMIN' as any);
  const isManager = hasRole('MANAGER' as any);
  const queryClient = useQueryClient();

  const { data: pickupPoints, isLoading, error } = useQuery({
    queryKey: ['pickupPoints'],
    queryFn: () => apiClient.getAllPickupPoints(),
  });

  const { data: cities } = useQuery({
    queryKey: ['cities'],
    queryFn: () => apiClient.getAllCities(),
  });

  const createMutation = useMutation({
    mutationFn: (data: PickupPointCreateDto) => apiClient.createPickupPoint(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pickupPoints'] });
      setOpen(false);
      resetForm();
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: PickupPointUpdateDto }) =>
      apiClient.updatePickupPoint(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pickupPoints'] });
      setOpen(false);
      setEditingPoint(null);
      resetForm();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => apiClient.deletePickupPoint(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pickupPoints'] });
    },
  });

  const resetForm = () => {
    setFormData({
      name: '',
      address: '',
      cityId: 0,
      phone: '',
      workingHours: '',
      latitude: 0,
      longitude: 0,
      maxCapacity: 0,
      maxPackageWeight: 0,
      hasColdStorage: false,
      type: PickupPointType.WAREHOUSE,
    });
  };

  const handleOpen = () => {
    setOpen(true);
    setEditingPoint(null);
    resetForm();
  };

  const handleEdit = (point: PickupPointDto) => {
    setEditingPoint(point);
    setFormData({
      name: point.name,
      address: point.address,
      cityId: point.cityId,
      phone: point.phone,
      workingHours: point.workingHours,
      latitude: point.latitude,
      longitude: point.longitude,
      maxCapacity: point.maxCapacity,
      maxPackageWeight: point.maxPackageWeight,
      hasColdStorage: point.hasColdStorage,
      type: point.type,
    });
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    setEditingPoint(null);
    resetForm();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingPoint) {
      updateMutation.mutate({ id: editingPoint.id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  if (isLoading) return <Typography>Загрузка...</Typography>;
  if (error) return <Alert severity="error">Ошибка загрузки пунктов выдачи</Alert>;

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4">Пункты выдачи</Typography>
        {(isAdmin || isManager) && (
          <Button variant="contained" startIcon={<Add />} onClick={handleOpen}>
            Добавить пункт выдачи
          </Button>
        )}
      </Box>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>ID</TableCell>
              <TableCell>Название</TableCell>
              <TableCell>Адрес</TableCell>
              <TableCell>Город</TableCell>
              <TableCell>Тип</TableCell>
              <TableCell>Загрузка</TableCell>
              <TableCell>Активен</TableCell>
              <TableCell align="right">Действия</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {!pickupPoints || pickupPoints.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} align="center">
                  <Typography variant="body2" color="text.secondary">
                    Пункты выдачи не найдены
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              pickupPoints.map((point) => (
              <TableRow key={point.id}>
                <TableCell>{point.id}</TableCell>
                <TableCell>{point.name}</TableCell>
                <TableCell>{point.address}</TableCell>
                <TableCell>
                  {cities?.find((c) => c.id === point.cityId)?.name || point.cityId}
                </TableCell>
                <TableCell>{point.type}</TableCell>
                <TableCell>
                  {point.currentLoad} / {point.maxCapacity}
                </TableCell>
                <TableCell>{point.isActive ? 'Да' : 'Нет'}</TableCell>
                <TableCell align="right">
                  {(isAdmin || isManager) && (
                    <>
                      <IconButton size="small" onClick={() => handleEdit(point)}>
                        <Edit />
                      </IconButton>
                      {isAdmin && (
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() => {
                            if (window.confirm('Удалить пункт выдачи?')) {
                              deleteMutation.mutate(point.id);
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
            {editingPoint ? 'Редактировать пункт выдачи' : 'Добавить пункт выдачи'}
          </DialogTitle>
          <DialogContent>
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
              label="Адрес"
              fullWidth
              variant="standard"
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              required
            />
            <TextField
              margin="dense"
              select
              label="Город"
              fullWidth
              variant="standard"
              value={formData.cityId}
              onChange={(e) =>
                setFormData({ ...formData, cityId: parseInt(e.target.value) })
              }
              required
            >
              {cities?.map((city) => (
                <MenuItem key={city.id} value={city.id}>
                  {city.name}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              margin="dense"
              label="Телефон"
              fullWidth
              variant="standard"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              required
            />
            <TextField
              margin="dense"
              label="Часы работы"
              fullWidth
              variant="standard"
              value={formData.workingHours}
              onChange={(e) => setFormData({ ...formData, workingHours: e.target.value })}
              required
            />
            <TextField
              margin="dense"
              label="Широта"
              type="number"
              fullWidth
              variant="standard"
              value={formData.latitude}
              onChange={(e) =>
                setFormData({ ...formData, latitude: parseFloat(e.target.value) })
              }
              required
            />
            <TextField
              margin="dense"
              label="Долгота"
              type="number"
              fullWidth
              variant="standard"
              value={formData.longitude}
              onChange={(e) =>
                setFormData({ ...formData, longitude: parseFloat(e.target.value) })
              }
              required
            />
            <TextField
              margin="dense"
              label="Максимальная вместимость"
              type="number"
              fullWidth
              variant="standard"
              value={formData.maxCapacity}
              onChange={(e) =>
                setFormData({ ...formData, maxCapacity: parseInt(e.target.value) })
              }
              required
            />
            <TextField
              margin="dense"
              label="Максимальный вес посылки"
              type="number"
              fullWidth
              variant="standard"
              value={formData.maxPackageWeight}
              onChange={(e) =>
                setFormData({ ...formData, maxPackageWeight: parseFloat(e.target.value) })
              }
              required
            />
            <TextField
              margin="dense"
              select
              label="Тип"
              fullWidth
              variant="standard"
              value={formData.type}
              onChange={(e) =>
                setFormData({ ...formData, type: e.target.value as PickupPointType })
              }
              required
            >
              {Object.values(PickupPointType).map((type) => (
                <MenuItem key={type} value={type}>
                  {type}
                </MenuItem>
              ))}
            </TextField>
            <FormControlLabel
              control={
                <Switch
                  checked={formData.hasColdStorage}
                  onChange={(e) =>
                    setFormData({ ...formData, hasColdStorage: e.target.checked })
                  }
                />
              }
              label="Холодильное хранилище"
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={handleClose}>Отмена</Button>
            <Button type="submit" variant="contained">
              {editingPoint ? 'Сохранить' : 'Создать'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
};

