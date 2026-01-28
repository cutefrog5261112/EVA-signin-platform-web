import { useState } from 'react';
import { 
  Box, Typography, Grid, Table, TableBody, 
  TableCell, TableContainer, TableHead, TableRow, Stack,
  IconButton, Tooltip, Chip, InputAdornment
} from '@mui/material';
import { useForm } from 'react-hook-form';
import { NeumorphicCard } from '../components/common/NeumorphicCard';
import { NeumorphicButton } from '../components/common/NeumorphicButton';
import { NeumorphicInput } from '../components/common/NeumorphicInput';
import AddIcon from '@mui/icons-material/Add';
import HistoryIcon from '@mui/icons-material/History';
import InventoryIcon from '@mui/icons-material/Inventory';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import SearchIcon from '@mui/icons-material/Search';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../services/api';

interface WarehouseForm {
  itemId: string;
  itemName: string;
  quantity: number;
  date: string;
}

const WarehousePage = () => {
  const queryClient = useQueryClient();
  const { register, handleSubmit, reset, formState: { errors } } = useForm<WarehouseForm>({
    defaultValues: {
      date: format(new Date(), 'yyyy-MM-dd')
    }
  });
  
  const [searchTerm, setSearchTerm] = useState('');

  // Fetch warehouse records
  const { data: records = [], isLoading: isFetching } = useQuery({
    queryKey: ['warehouse'],
    queryFn: api.getWarehouse
  });

  // Add record mutation
  const addMutation = useMutation({
    mutationFn: api.addWarehouse,
    onSuccess: (res) => {
      if (res.success) {
        toast.success('入庫紀錄已儲存');
        queryClient.invalidateQueries({ queryKey: ['warehouse'] });
        reset({
          date: format(new Date(), 'yyyy-MM-dd'),
          itemId: '',
          itemName: '',
          quantity: 0
        });
      } else {
        toast.error(res.error || '儲存失敗');
      }
    },
    onError: () => toast.error('網路錯誤，請稍後再試')
  });

  const onSubmit = (data: WarehouseForm) => {
    addMutation.mutate(data);
  };

  const filteredRecords = (records as WarehouseForm[]).filter(r => 
    r.itemName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.itemId.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Calculate inventory summary
  const inventorySummary = (records as WarehouseForm[]).reduce((acc: Record<string, { name: string, total: number }>, curr) => {
    if (!acc[curr.itemId]) {
      acc[curr.itemId] = { name: curr.itemName, total: 0 };
    }
    acc[curr.itemId].total += Number(curr.quantity);
    return acc;
  }, {});

  const handleDelete = (index: number) => {
    toast.info(`功能開發中：請至 Google Sheets 手動刪除（第 ${index + 1} 筆）`);
  };

  return (
    <Box sx={{ p: { xs: 2, md: 4 } }}>
      <Stack spacing={4}>
        <Box>
          <Typography variant="h4" sx={{ mb: 1, fontWeight: 700, color: 'primary.main' }}>
            倉儲管理
          </Typography>
          <Typography variant="body1" color="text.secondary">
            管理物品入庫紀錄與即時庫存查詢
          </Typography>
        </Box>

        <Grid container spacing={4}>
          <Grid item xs={12} lg={4}>
            <Stack spacing={4}>
              <NeumorphicCard>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                  <Box 
                    sx={{ 
                      p: 1, 
                      borderRadius: 2, 
                      bgcolor: 'rgba(0, 90, 49, 0.1)', 
                      display: 'flex', 
                      mr: 2 
                    }}
                  >
                    <AddIcon color="primary" />
                  </Box>
                  <Typography variant="h6" sx={{ fontWeight: 600 }}>物品入庫</Typography>
                </Box>

                <form onSubmit={handleSubmit(onSubmit)}>
                  <Stack spacing={3}>
                    <NeumorphicInput
                      label="物品編號"
                      {...register('itemId', { required: '請輸入物品編號' })}
                      error={!!errors.itemId}
                      helperText={errors.itemId?.message}
                      placeholder="例如: EVA-001"
                    />
                    <NeumorphicInput
                      label="品項名稱"
                      {...register('itemName', { required: '請輸入品項名稱' })}
                      error={!!errors.itemName}
                      helperText={errors.itemName?.message}
                      placeholder="例如: 飛機餐具組"
                    />
                    <NeumorphicInput
                      label="入庫數量"
                      type="number"
                      {...register('quantity', { 
                        required: '請輸入數量',
                        min: { value: 1, message: '數量必須大於 0' }
                      })}
                      error={!!errors.quantity}
                      helperText={errors.quantity?.message}
                    />
                    <NeumorphicInput
                      label="入庫日期"
                      type="date"
                      InputLabelProps={{ shrink: true }}
                      {...register('date', { required: '請選擇日期' })}
                      error={!!errors.date}
                      helperText={errors.date?.message}
                    />
                    <NeumorphicButton 
                      variant="contained" 
                      type="submit" 
                      color="primary"
                      fullWidth
                      size="large"
                      startIcon={<AddIcon />}
                    >
                      儲存入庫紀錄
                    </NeumorphicButton>
                  </Stack>
                </form>
              </NeumorphicCard>

              <NeumorphicCard>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                  <Box 
                    sx={{ 
                      p: 1, 
                      borderRadius: 2, 
                      bgcolor: 'rgba(144, 158, 143, 0.1)', 
                      display: 'flex', 
                      mr: 2 
                    }}
                  >
                    <InventoryIcon sx={{ color: 'secondary.main' }} />
                  </Box>
                  <Typography variant="h6" sx={{ fontWeight: 600 }}>目前庫存概覽</Typography>
                </Box>

                {isFetching ? (
                  <Box sx={{ textAlign: 'center', py: 4 }}>
                    <Typography color="text.secondary">載入中...</Typography>
                  </Box>
                ) : Object.keys(inventorySummary).length === 0 ? (
                  <Box sx={{ textAlign: 'center', py: 4 }}>
                    <Typography color="text.secondary">尚無庫存資料</Typography>
                  </Box>
                ) : (
                  <Stack spacing={2}>
                    {Object.entries(inventorySummary).map(([id, data]) => (
                      <Box 
                        key={id} 
                        sx={{ 
                          display: 'flex', 
                          justifyContent: 'space-between', 
                          alignItems: 'center',
                          p: 2, 
                          borderRadius: 3,
                          bgcolor: 'rgba(255, 255, 255, 0.4)',
                          border: '1px solid rgba(255, 255, 255, 0.6)'
                        }}
                      >
                        <Box>
                          <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>{data.name}</Typography>
                          <Typography variant="caption" color="text.secondary">{id}</Typography>
                        </Box>
                        <Chip 
                          label={`${data.total} 件`} 
                          color="primary" 
                          variant="outlined" 
                          sx={{ fontWeight: 700, borderRadius: 2 }}
                        />
                      </Box>
                    ))}
                  </Stack>
                )}
              </NeumorphicCard>
            </Stack>
          </Grid>

          <Grid item xs={12} lg={8}>
            <NeumorphicCard sx={{ height: '100%', minHeight: 600 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <Box 
                    sx={{ 
                      p: 1, 
                      borderRadius: 2, 
                      bgcolor: 'rgba(0, 90, 49, 0.1)', 
                      display: 'flex', 
                      mr: 2 
                    }}
                  >
                    <HistoryIcon color="primary" />
                  </Box>
                  <Typography variant="h6" sx={{ fontWeight: 600 }}>最近入庫紀錄</Typography>
                </Box>
                <Box sx={{ width: 250 }}>
                  <NeumorphicInput
                    size="small"
                    placeholder="搜尋編號或品項..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <SearchIcon fontSize="small" color="action" />
                        </InputAdornment>
                      ),
                    }}
                  />
                </Box>
              </Box>

              <TableContainer sx={{ maxHeight: 500 }}>
                <Table stickyHeader>
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 700, bgcolor: 'background.paper' }}>日期</TableCell>
                      <TableCell sx={{ fontWeight: 700, bgcolor: 'background.paper' }}>物品編號</TableCell>
                      <TableCell sx={{ fontWeight: 700, bgcolor: 'background.paper' }}>品項名稱</TableCell>
                      <TableCell sx={{ fontWeight: 700, bgcolor: 'background.paper' }} align="right">入庫數量</TableCell>
                      <TableCell sx={{ fontWeight: 700, bgcolor: 'background.paper' }} align="center">操作</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {filteredRecords.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={5} align="center" sx={{ py: 8 }}>
                          <Typography color="text.secondary">
                            {isFetching
                              ? '載入中...'
                              : searchTerm
                                ? '查無符合條件的紀錄'
                                : '尚無入庫紀錄'}
                          </Typography>
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredRecords.map((row, index) => (
                        <TableRow 
                          key={index}
                          sx={{ 
                            '&:hover': { bgcolor: 'rgba(0, 0, 0, 0.02)' },
                            transition: 'background-color 0.2s'
                          }}
                        >
                          <TableCell>{row.date}</TableCell>
                          <TableCell>
                            <Typography variant="body2" sx={{ fontFamily: 'monospace', fontWeight: 600 }}>
                              {row.itemId}
                            </Typography>
                          </TableCell>
                          <TableCell>{row.itemName}</TableCell>
                          <TableCell align="right">
                            <Typography variant="body2" sx={{ fontWeight: 700, color: 'primary.main' }}>
                              {row.quantity}
                            </Typography>
                          </TableCell>
                          <TableCell align="center">
                            <Tooltip title="刪除紀錄">
                              <IconButton size="small" color="error" onClick={() => handleDelete(index)}>
                                <DeleteOutlineIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </NeumorphicCard>
          </Grid>
        </Grid>
      </Stack>
    </Box>
  );
};

export default WarehousePage;
