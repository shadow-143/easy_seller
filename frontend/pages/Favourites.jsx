import React, { useEffect, useState } from 'react';
import api from '../api/axios';
import ItemCard from '../components/ItemCard';

export default function Favourites(){
  const [favs, setFavs] = useState([]);
  const [user, setUser] = useState(null);

  async function load(){
    try {
      const res = await api.get('/api/items/favourites/me');
      setFavs(res.data.favourites || []);
      const me = await api.get('/api/auth/me');
      setUser(me.data);
    } catch (e){ console.error(e); }
  }

  useEffect(()=>{ load(); }, []);

  return (
    <div className="max-w-6xl mx-auto mt-6">
      <h2 className="text-xl font-semibold mb-4">Your favourites</h2>
      {favs.length === 0 ? <div className="text-gray-500">No items</div> : (
        <div className="grid md:grid-cols-3 lg:grid-cols-4 gap-4">
          {favs.map(f => <ItemCard key={f._id} item={f} onRefresh={load} />)}
        </div>
      )}
    </div>
  );
}
