import { useState, useCallback } from 'react';
import axios from 'axios';

const useShoppingList = () => {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const fetchShoppingList = useCallback(async () => {
        setLoading(true);
        setError(null);

        try {
            const response = await axios.get('/api/shopping-list');
            setItems(response.data.items || []);
        } catch (error) {
            setError(error.response?.data?.message || 'Failed to fetch shopping list');
            console.error('Shopping list fetch error:', error);
        } finally {
            setLoading(false);
        }
    }, []);

    const addItem = useCallback(async (itemData) => {
        try {
            const response = await axios.post('/api/shopping-list/add-item', itemData);
            setItems(response.data.items);
            return { success: true };
        } catch (error) {
            return { 
                success: false, 
                message: error.response?.data?.message || 'Failed to add item' 
            };
        }
    }, []);

    const toggleItem = useCallback(async (itemId) => {
        try {
            const response = await axios.put(`/api/shopping-list/toggle/${itemId}`);
            setItems(response.data.items);
            return { success: true };
        } catch (error) {
            return { 
                success: false, 
                message: error.response?.data?.message || 'Failed to update item' 
            };
        }
    }, []);

    const removeItem = useCallback(async (itemId) => {
        try {
            const response = await axios.delete(`/api/shopping-list/remove/${itemId}`);
            setItems(response.data.items);
            return { success: true };
        } catch (error) {
            return { 
                success: false, 
                message: error.response?.data?.message || 'Failed to remove item' 
            };
        }
    }, []);

    const clearCompleted = useCallback(async () => {
        try {
            const response = await axios.delete('/api/shopping-list/clear-completed');
            setItems(response.data.items);
            return { success: true };
        } catch (error) {
            return { 
                success: false, 
                message: error.response?.data?.message || 'Failed to clear completed items' 
            };
        }
    }, []);

    return {
        items,
        loading,
        error,
        fetchShoppingList,
        addItem,
        toggleItem,
        removeItem,
        clearCompleted
    };
};

export default useShoppingList;