import React, { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { AuthContext } from '../src/context/AuthContext';

export default function ItemCard({ item, onRefresh }) {
  const nav = useNavigate();
  const { user, refreshUser } = useContext(AuthContext);
  const API = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

  const imageUrl = item.images && item.images.length
    ? (item.images[0].startsWith('/uploads') ? `${API}${item.images[0]}` : item.images[0])
    : `https://picsum.photos/seed/${item._id}/600/400`;

  const isFav = user?.favourites?.some(f => f._id === item._id);

  async function toggleFav(e){
    e.stopPropagation();
    try {
      await api.post(`/api/items/${item._id}/favourite`);
      // refresh user favourites in context and optionally parent
      await refreshUser();
      if (onRefresh) onRefresh();
    } catch (err) { console.error(err); }
  }

  return (
    <div onClick={()=>nav('/item/'+item._id)} className="bg-white rounded overflow-hidden border cursor-pointer transform transition hover:-translate-y-1 hover:shadow-lg">
      <div className="relative w-full h-48 bg-gray-100">
        <img src={imageUrl} alt={item.title} className="w-full h-full object-cover" />
        <button onClick={toggleFav} style={{cursor:'pointer'}} className="absolute top-2 right-2 w-9 h-9 bg-white/90 rounded-full flex items-center justify-center hover:scale-105">
          <svg xmlns="http://www.w3.org/2000/svg" className={`w-5 h-5 ${isFav ? 'text-red-500' : 'text-gray-500'}`} fill={isFav ? 'currentColor' : 'none'} viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11.998 21s-6.978-4.35-9.324-7.198A5.843 5.843 0 012 6.75C2 4.58 3.79 3 5.98 3c1.6 0 3.09.9 3.99 2.2A6.064 6.064 0 0115.02 3C17.21 3 19 4.58 19 6.75c0 2.35-1.98 4.57-3.674 6.922C18.986 16.65 11.998 21 11.998 21z" />
          </svg>
        </button>
      </div>
      <div className="p-3">
        <div className="text-sm font-semibold truncate">{item.title}</div>
        <div className="text-indigo-600 font-bold mt-1">₹{item.price}</div>
        <div className="text-xs text-gray-500 mt-2">{item.location}</div>
        <div className="text-xs text-gray-700 mt-1">Owner: {item.seller?.fullName || 'Unknown'}</div>
      </div>
    </div>
  );
}
