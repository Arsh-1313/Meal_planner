import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { FaCheck, FaTrash, FaPlus, FaPrint } from 'react-icons/fa';

const ShoppingList = () => {
    const [items, setItems] = useState([]);
    const [newItem, setNewItem] = useState({ name: '', quantity: '', unit: '' });
    const [categoryFilter, setCategoryFilter] = useState('all');
    const { authToken } = useAuth();

    const categories = [
        { value: 'all', label: 'All Items' },
        { value: 'produce', label: 'Produce' },
        { value: 'dairy', label: 'Dairy' },
        { value: 'meat', label: 'Meat & Fish' },
        { value: 'pantry', label: 'Pantry' },
        { value: 'other', label: 'Other' }
    ];

    const fetchShoppingList = async () => {
        try {
            const response = await axios.get('/api/shopping-list', {
                headers: { Authorization: `Bearer ${authToken}` }
            });
            setItems(response.data.items || []);
        } catch (error) {
            console.error('Error fetching shopping list:', error);
        }
    };

    const addItem = async () => {
        if (!newItem.name.trim()) return;
        
        try {
            await axios.post('/api/shopping-list/add-item', newItem, {
                headers: { Authorization: `Bearer ${authToken}` }
            });
            setNewItem({ name: '', quantity: '', unit: '' });
            fetchShoppingList();
        } catch (error) {
            console.error('Error adding item:', error);
        }
    };

    const toggleItem = async (itemId) => {
        try {
            await axios.put(`/api/shopping-list/toggle/${itemId}`, {}, {
                headers: { Authorization: `Bearer ${authToken}` }
            });
            fetchShoppingList();
        } catch (error) {
            console.error('Error toggling item:', error);
        }
    };

    const removeItem = async (itemId) => {
        try {
            await axios.delete(`/api/shopping-list/remove/${itemId}`, {
                headers: { Authorization: `Bearer ${authToken}` }
            });
            fetchShoppingList();
        } catch (error) {
            console.error('Error removing item:', error);
        }
    };

    const clearCompleted = async () => {
        try {
            await axios.delete('/api/shopping-list/clear-completed', {
                headers: { Authorization: `Bearer ${authToken}` }
            });
            fetchShoppingList();
        } catch (error) {
            console.error('Error clearing completed:', error);
        }
    };

    const printList = () => {
        const printContent = items
            .filter(item => categoryFilter === 'all' || item.category === categoryFilter)
            .map(item => `${item.purchased ? '✓' : '□'} ${item.quantity} ${item.unit || ''} ${item.name}`)
            .join('\n');
        
        const printWindow = window.open('', '_blank');
        printWindow.document.write(`<pre>${printContent}</pre>`);
        printWindow.print();
    };

    useEffect(() => {
        fetchShoppingList();
    }, []);

    const filteredItems = items.filter(item => 
        categoryFilter === 'all' || item.category === categoryFilter
    );

    return (
        <div className="shopping-list-page">
            <div className="shopping-header">
                <h1>🛒 Shopping List</h1>
                <div className="shopping-actions">
                    <button onClick={printList} className="btn btn-secondary">
                        <FaPrint /> Print
                    </button>
                    <button onClick={clearCompleted} className="btn btn-danger">
                        <FaTrash /> Clear Completed
                    </button>
                </div>
            </div>

            {/* Category Filter */}
            <div className="category-filter">
                {categories.map(cat => (
                    <button
                        key={cat.value}
                        onClick={() => setCategoryFilter(cat.value)}
                        className={`filter-chip ${categoryFilter === cat.value ? 'active' : ''}`}
                    >
                        {cat.label}
                    </button>
                ))}
            </div>

            {/* Add Item Form */}
            <div className="add-item-form">
                <input
                    type="text"
                    value={newItem.name}
                    onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
                    placeholder="Add new item..."
                    className="form-control"
                />
                <input
                    type="text"
                    value={newItem.quantity}
                    onChange={(e) => setNewItem({ ...newItem, quantity: e.target.value })}
                    placeholder="Qty"
                    className="form-control qty-input"
                />
                <input
                    type="text"
                    value={newItem.unit}
                    onChange={(e) => setNewItem({ ...newItem, unit: e.target.value })}
                    placeholder="Unit"
                    className="form-control unit-input"
                />
                <select
                    value={newItem.category}
                    onChange={(e) => setNewItem({ ...newItem, category: e.target.value })}
                    className="form-control category-select"
                >
                    <option value="">Category</option>
                    {categories.slice(1).map(cat => (
                        <option key={cat.value} value={cat.value}>
                            {cat.label}
                        </option>
                    ))}
                </select>
                <button onClick={addItem} className="btn btn-primary">
                    <FaPlus /> Add
                </button>
            </div>

            {/* Shopping List Items */}
            <div className="shopping-items">
                {filteredItems.length === 0 ? (
                    <p className="empty-list">No items in your shopping list</p>
                ) : (
                    filteredItems.map(item => (
                        <div key={item._id} className={`list-item ${item.purchased ? 'purchased' : ''}`}>
                            <div className="item-left">
                                <input
                                    type="checkbox"
                                    checked={item.purchased}
                                    onChange={() => toggleItem(item._id)}
                                    className="item-checkbox"
                                />
                                <span className="item-name">{item.name}</span>
                            </div>
                            <div className="item-right">
                                <span className="item-quantity">
                                    {item.quantity} {item.unit}
                                </span>
                                <button 
                                    onClick={() => removeItem(item._id)}
                                    className="btn btn-sm btn-danger"
                                >
                                    <FaTrash />
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default ShoppingList;