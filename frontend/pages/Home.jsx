import React, { useEffect, useState, useContext } from 'react';
import api from '../api/axios';
import ItemCard from '../components/ItemCard';
import { AuthContext } from '../src/context/AuthContext';

export default function Home(){
  const [items, setItems] = useState([]);
  const { refreshUser } = useContext(AuthContext);

  async function load(){
    try {
      const res = await api.get('/api/items');
      setItems(res.data.items || []);
    } catch (e) { console.error(e); }
  }

  useEffect(()=> { load(); }, []);

  return (
    <div>
      <h1 className='font-semibold w-auto text-2xl py-6'>Featured Items:</h1>
      {items.length === 0 ? <div className="text-center text-gray-500">No items found</div> : (
        <div className="grid md:grid-cols-3 lg:grid-cols-4 gap-6">
          {items.map(it => <ItemCard key={it._id} item={it} onRefresh={load} />)}
        </div>
      )}
    </div>
  );
}
