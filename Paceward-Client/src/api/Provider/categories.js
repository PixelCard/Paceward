import axios from 'axios';

const API_HOST = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';
const BASE_URL = `${API_HOST}/api/categories`;

export const getAllCategories = async () => {
    const response = await axios.get(`${BASE_URL}/all`);
    return response.data; 
};

export const createCategory = async (categoryData) => {
    const response = await axios.post(BASE_URL, categoryData);
    return response.data;
};

export const updateCategory = async (id, categoryData) => {
    const response = await axios.put(`${BASE_URL}/${id}`, categoryData);
    return response.data;
};

export const deleteCategory = async (id) => {
    const response = await axios.delete(`${BASE_URL}/${id}`);
    return response.data;
};
