import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import api from '../api/axios';
import ItemCard from '../components/ItemCard';

function useQuery(){ return new URLSearchParams(useLocation().search); }

export default function SearchResults(){
  const q = useQuery().get('q') || '';
  const [items, setItems] = useState([]);

  useEffect(()=> {
    async function load(){ try { const res = await api.get('/api/items?q=' + encodeURIComponent(q)); setItems(res.data.items || []); } catch(e){ console.error(e); } }
    load();
  },[q]);

  return (
    <div>
      <h2 className="text-xl mb-4">Search results for "{q}"</h2>
      {items.length === 0 ? <div className="text-gray-500">No items</div> : (
        <div className="grid md:grid-cols-3 lg:grid-cols-4 gap-4">
          {items.map(it => <ItemCard key={it._id} item={it} />)}
        </div>
      )}
    </div>
  );
}
