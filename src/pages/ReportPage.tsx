import { useState } from 'react';
import { 
  Box, Typography, MenuItem, Grid, Stack, 
  Divider
} from '@mui/material';
import { NeumorphicCard } from '../components/common/NeumorphicCard';
import { NeumorphicButton } from '../components/common/NeumorphicButton';
import { NeumorphicInput } from '../components/common/NeumorphicInput';
import AssessmentIcon from '@mui/icons-material/Assessment';
import ListAltIcon from '@mui/icons-material/ListAlt';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import HourglassEmptyIcon from '@mui/icons-material/HourglassEmpty';
import { toast } from 'sonner';
import { useQuery } from '@tanstack/react-query';
import { api } from '../services/api';

const ReportPage = () => {
  const [selectedItem, setSelectedItem] = useState('');
  const [isExporting, setIsExporting] = useState(false);

  // Fetch real data for stats and export
  const { data: allRecords = [], isLoading: isFetchingRecords } = useQuery({
    queryKey: ['reports'],
    queryFn: api.getReports
  });

  const { data: allMembers = [] } = useQuery({
    queryKey: ['lists'],
    queryFn: async () => {
      const res = await api.getLists();
      return res.members || [];
    }
  });

  const todayStr = new Date().toISOString().split('T')[0];
  const receivedToday = (allRecords as any[]).filter(r => 
    r.itemId === selectedItem && r.signedAt && r.signedAt.startsWith(todayStr)
  );

  const pendingToday = (allMembers as any[]).filter(m => {
    const isReceived = (allRecords as any[]).some(r => 
      r.itemId === selectedItem && r.userId === m.userId && r.signedAt && r.signedAt.startsWith(todayStr)
    );
    return !isReceived;
  });

  const handleExport = (type: 'received' | 'pending') => {
    if (!selectedItem) {
      toast.warning('請先選擇品項');
      return;
    }

    setIsExporting(true);
    toast.info(`正在準備 ${selectedItem} 的報表...`);

    // Prepare data based on type
    const headers = type === 'received' 
      ? ['品項', '人事代號', '組員姓名', '狀態', '簽收時間', '發放人員']
      : ['品項', '人事代號', '組員姓名', '單位'];
    
    const exportData = type === 'received' ? receivedToday : pendingToday;
    
    const rows = exportData.map((d: any) => 
      type === 'received'
        ? [selectedItem, d.userId, d.userName, '已領取', d.signedAt, d.staffName]
        : [selectedItem, d.userId, d.userName, d.department || '']
    );

    const csvData = [headers, ...rows];
    const BOM = '\uFEFF';
    const csvContent = BOM + csvData.map(e => e.join(",")).join("\n");
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    
    const fileName = `${selectedItem}_${type === 'received' ? '今日已領取' : '今日未領取'}_${todayStr}.csv`;
    
    link.setAttribute("href", url);
    link.setAttribute("download", fileName);
    document.body.appendChild(link);
    
    setTimeout(() => {
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      setIsExporting(false);
      toast.success('報表已成功下載');
    }, 800);
  };

  return (
    <Box sx={{ p: { xs: 2, md: 4 } }}>
      <Stack spacing={4}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 700, color: 'primary.main' }}>
            報表匯出
          </Typography>
          <Typography variant="body1" color="text.secondary">
            依品項匯出每日領取與未領取明細 (CSV 格式)
          </Typography>
        </Box>

        <Grid container spacing={4}>
          <Grid item xs={12} lg={7}>
            <NeumorphicCard sx={{ height: '100%' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 4 }}>
                <Box sx={{ p: 1.5, bgcolor: 'rgba(0, 90, 49, 0.1)', borderRadius: 2, mr: 2 }}>
                  <AssessmentIcon color="primary" />
                </Box>
                <Typography variant="h6" sx={{ fontWeight: 700 }}>匯出設定</Typography>
              </Box>

              <Stack spacing={4}>
                <Box>
                  <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 700 }}>1. 選擇品項</Typography>
                  <NeumorphicInput
                    select
                    fullWidth
                    label="選擇查詢品項"
                    value={selectedItem}
                    onChange={(e) => setSelectedItem(e.target.value)}
                  >
                    <MenuItem value="反光背心">反光背心</MenuItem>
                    <MenuItem value="安全手套">安全手套</MenuItem>
                    <MenuItem value="工作帽">工作帽</MenuItem>
                    <MenuItem value="RFID 識別證">RFID 識別證</MenuItem>
                  </NeumorphicInput>
                </Box>

                <Box>
                  <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 700 }}>2. 選擇匯出類型</Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={12} sm={6}>
                      <NeumorphicButton 
                        variant="contained" 
                        color="primary"
                        startIcon={<CheckCircleOutlineIcon />}
                        onClick={() => handleExport('received')}
                        fullWidth
                        size="large"
                        disabled={!selectedItem || isExporting || isFetchingRecords}
                        sx={{ py: 2 }}
                      >
                        匯出今日已領取筆數
                      </NeumorphicButton>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <NeumorphicButton 
                        variant="contained" 
                        color="secondary"
                        startIcon={<HourglassEmptyIcon />}
                        onClick={() => handleExport('pending')}
                        fullWidth
                        size="large"
                        disabled={!selectedItem || isExporting || isFetchingRecords}
                        sx={{ py: 2 }}
                      >
                        匯出今日未領取筆數
                      </NeumorphicButton>
                    </Grid>
                  </Grid>
                </Box>

                <Divider />

                <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2, p: 2, bgcolor: 'rgba(0, 0, 0, 0.02)', borderRadius: 3 }}>
                  <InfoOutlinedIcon color="action" fontSize="small" sx={{ mt: 0.3 }} />
                  <Typography variant="body2" color="text.secondary">
                    報表將以 UTF-8 編碼匯出，支援 Excel 與 Google Sheets 直接開啟。
                    若 CSV 在 Excel 中出現亂碼，請確保匯入時選擇 UTF-8 編碼。
                  </Typography>
                </Box>
              </Stack>
            </NeumorphicCard>
          </Grid>

          <Grid item xs={12} lg={5}>
            <Stack spacing={4}>
              <NeumorphicCard>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                  <Box sx={{ p: 1.5, bgcolor: 'rgba(144, 158, 143, 0.1)', borderRadius: 2, mr: 2 }}>
                    <ListAltIcon sx={{ color: 'secondary.main' }} />
                  </Box>
                  <Typography variant="h6" sx={{ fontWeight: 700 }}>今日概況</Typography>
                </Box>

                <Stack spacing={2}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 2, borderRadius: 3, bgcolor: 'rgba(255, 255, 255, 0.5)' }}>
                    <Typography variant="body2" color="text.secondary">今日已領取</Typography>
                    <Typography variant="h5" sx={{ fontWeight: 800, color: 'primary.main' }}>
                      {selectedItem ? receivedToday.length : '-'}
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 2, borderRadius: 3, bgcolor: 'rgba(255, 255, 255, 0.5)' }}>
                    <Typography variant="body2" color="text.secondary">今日未領取</Typography>
                    <Typography variant="h5" sx={{ fontWeight: 800, color: 'secondary.main' }}>
                      {selectedItem ? pendingToday.length : '-'}
                    </Typography>
                  </Box>
                  <Typography variant="caption" color="text.disabled" align="right" sx={{ mt: 1 }}>
                    資料為即時從 Google Sheets 同步
                  </Typography>
                </Stack>
              </NeumorphicCard>

              <NeumorphicCard>
                <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 2 }}>常用操作說明</Typography>
                <Stack spacing={2}>
                  <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: 'primary.main' }} />
                    已領取報表：含組員編號、姓名與發放人員資訊。
                  </Typography>
                  <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: 'secondary.main' }} />
                    未領取報表：僅列出名單內但無領取紀錄者。
                  </Typography>
                  <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: 'text.disabled' }} />
                    資料庫同步：GAS 自動定時同步 Google Sheets 資料。
                  </Typography>
                </Stack>
              </NeumorphicCard>
            </Stack>
          </Grid>
        </Grid>
      </Stack>
    </Box>
  );
};

export default ReportPage;
