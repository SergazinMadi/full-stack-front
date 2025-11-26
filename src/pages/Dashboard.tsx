import React from 'react';
import { Typography, Box, Paper, Card, CardContent } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '../api/client';
import { useAuth } from '../context/AuthContext';

export const Dashboard: React.FC = () => {
  const { user } = useAuth();

  // Заказы будут загружены на странице Orders
  const ordersCount = 0;

  const { data: cities } = useQuery({
    queryKey: ['cities'],
    queryFn: () => apiClient.getAllCities(),
  });

  const { data: pickupPoints } = useQuery({
    queryKey: ['pickupPoints'],
    queryFn: () => apiClient.getAllPickupPoints(),
  });

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Добро пожаловать, {user?.sub}!
      </Typography>
      <Typography variant="body1" color="text.secondary" paragraph>
        Панель управления логистической системой
      </Typography>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' }, gap: 3, mt: 2 }}>
        <Card>
          <CardContent>
            <Typography color="text.secondary" gutterBottom>
              Города
            </Typography>
            <Typography variant="h4">{cities?.length || 0}</Typography>
          </CardContent>
        </Card>
        <Card>
          <CardContent>
            <Typography color="text.secondary" gutterBottom>
              Пункты выдачи
            </Typography>
            <Typography variant="h4">{pickupPoints?.length || 0}</Typography>
          </CardContent>
        </Card>
        <Card>
          <CardContent>
            <Typography color="text.secondary" gutterBottom>
              Заказы
            </Typography>
            <Typography variant="h4">{ordersCount}</Typography>
          </CardContent>
        </Card>
        <Card>
          <CardContent>
            <Typography color="text.secondary" gutterBottom>
              Товары
            </Typography>
            <Typography variant="h4">-</Typography>
          </CardContent>
        </Card>
      </Box>

      <Paper sx={{ p: 3, mt: 3 }}>
        <Typography variant="h6" gutterBottom>
          Информация о системе
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Используйте меню навигации для доступа к различным разделам системы.
        </Typography>
      </Paper>
    </Box>
  );
};

