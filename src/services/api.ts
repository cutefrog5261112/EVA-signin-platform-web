import axios from 'axios';

// Replace with your Google Apps Script Web App URL
const GAS_URL = 'https://script.google.com/macros/s/AKfycbyL6OG1dC-hpen0XsR_W0bbphkDP1svN9i5w9SiNxFdGRMSH7yykhRCeBZx89dlslGjsg/exec';

export const api = {
  // Warehouse
  getWarehouse: async () => {
    const response = await axios.get(`${GAS_URL}?action=getWarehouse`);
    return response.data;
  },
  addWarehouse: async (data: any) => {
    const response = await axios.post(GAS_URL, JSON.stringify({
      action: 'addWarehouse',
      ...data
    }), {
      headers: {
        'Content-Type': 'text/plain;charset=utf-8'
      }
    });
    return response.data;
  },

  // Distribution
  getLists: async () => {
    const response = await axios.get(`${GAS_URL}?action=getLists`);
    return response.data;
  },
  submitDistribution: async (data: any) => {
    const response = await axios.post(GAS_URL, JSON.stringify({
      action: 'submitDistribution',
      ...data
    }), {
      headers: {
        'Content-Type': 'text/plain;charset=utf-8'
      }
    });
    return response.data;
  },

  // Reports
  getReports: async () => {
    const response = await axios.get(`${GAS_URL}?action=getReports`);
    return response.data;
  }
};
