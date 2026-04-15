import axios from 'axios';

const API_BASE_URL = 'http://127.0.0.1:5000';

const api = axios.create({
    baseURL: API_BASE_URL,
});

export const getAttendance = async () => {
    try {
        const response = await api.get('/attendance');
        return response.data;
    } catch (error) {
        console.error('Error fetching attendance:', error);
        throw error;
    }
};

export const getStats = async () => {
    try {
        const response = await api.get('/stats');
        return response.data;
    } catch (error) {
        console.error('Error fetching stats:', error);
        throw error;
    }
};

export const markAttendance = async (name) => {
    try {
        const response = await api.post('/attendance', { name });
        return response.data;
    } catch (error) {
        console.error('Error marking attendance:', error);
        throw error;
    }
};

export const resetAttendance = async () => {
    try {
        const response = await api.delete('/attendance');
        return response.data;
    } catch (error) {
        console.error('Error resetting attendance:', error);
        throw error;
    }
};

export const downloadCSV = () => {
    // Open the download URL in a new window/tab to trigger download
    window.open(`${API_BASE_URL}/download`, '_blank');
};

export default api;
