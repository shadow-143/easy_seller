import React, { useEffect, useState } from 'react';
import api from '../api/axios';
import { useNavigate } from 'react-router-dom';

export default function MyPosts() {
  const [items, setItems] = useState([]);
  const navigate = useNavigate();

  // ✅ Load user’s posted items
  const load = async () => {
    try {
      const res = await api.get('/api/items/user/mine');
      setItems(res.data || []);
    } catch (error) {
      console.error('Failed to load items:', error);
    }
  };

  useEffect(() => {
    load();
  }, []);

  // ✅ Delete an item
  const deleteItem = async (id) => {
    if (!window.confirm('Are you sure you want to delete this item?')) return;

    try {
      await api.delete(`/api/items/${id}`);
      setItems((prev) => prev.filter((i) => i._id !== id));
    } catch (error) {
      console.error('Delete failed:', error);
      alert('Failed to delete item. Please try again.');
    }
  };

  // ✅ Get base URL safely
  const baseURL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

  return (
    <div className="max-w-6xl mx-auto mt-6">
      <h2 className="text-xl font-semibold mb-4">My Posted Items</h2>

      {items.length === 0 ? (
        <div className="text-gray-500 text-center py-6">No items found</div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((it) => {
            const imageSrc =
              it.images?.[0]
                ? `${baseURL}${it.images[0]}`
                : `https://picsum.photos/seed/${it._id}/600/400`;

            return (
              <div
                key={it._id}
                className="border rounded-lg overflow-hidden bg-white shadow-sm hover:shadow-md transition-shadow"
              >
                <img
                  src={imageSrc}
                  alt={it.title || 'Item image'}
                  className="w-full h-48 object-cover"
                />
                <div className="p-3">
                  <h3 className="font-semibold truncate">{it.title}</h3>
                  <p className="text-gray-600">₹{it.price}</p>
                  <div className="mt-3 flex gap-2">
                    <button
                      onClick={() => navigate(`/item/${it._id}`)}
                      className="px-3 py-1 border rounded hover:bg-gray-100"
                    >
                      View
                    </button>
                    <button
                      onClick={() => navigate(`/item/${it._id}/edit`)}
                      className="px-3 py-1 border rounded hover:bg-gray-100"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => deleteItem(it._id)}
                      className="px-3 py-1 border rounded text-red-600 hover:bg-red-50"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
