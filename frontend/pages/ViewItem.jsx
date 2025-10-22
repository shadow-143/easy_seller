import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../api/axios';

export default function ViewItem(){
  const { id } = useParams();
  const [item, setItem] = useState(null);
  const API = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

  useEffect(()=> {
    async function load(){ try { const res = await api.get('/api/items/'+id); setItem(res.data); } catch(e){ console.error(e); } }
    load();
  },[id]);

  if (!item) return <div>Loading...</div>;
  const owner = item.seller || {};
  const images = item.images || [];

  return (
    <div className="max-w-5xl mx-auto mt-8 bg-white p-6 rounded shadow">
      <div className="grid md:grid-cols-2 gap-6">
        <div>
          <img src={images[0] ? (images[0].startsWith('/uploads') ? `${API}${images[0]}` : images[0]) : `https://picsum.photos/seed/${id}/800/600`} className="w-full h-96 object-cover rounded" alt=""/>
          <div className="flex gap-2 mt-2">{images.map((im,i)=> <img key={i} src={im.startsWith('/uploads') ? `${API}${im}` : im} className="w-20 h-16 object-cover rounded" alt="thumb" />)}</div>
        </div>
        <div>
          <h1 className="text-2xl font-semibold">{item.title}</h1>
          <div className="text-2xl text-indigo-600 font-bold mt-2">₹{item.price}</div>
          <div className="text-sm text-gray-500 mt-2">{item.location}</div>
          <div className="mt-4"><h3 className="font-semibold">Description</h3><p className="text-gray-700 mt-2">{item.description}</p></div>

          <div className="mt-6 p-4 border rounded">
            <div className="flex items-center gap-3">
              <img src={owner.profilePic ? (owner.profilePic.startsWith('/uploads') ? `${API}${owner.profilePic}` : owner.profilePic) : '/default-profile.png'} className="w-12 h-12 rounded-full object-cover" alt="owner"/>
              <div>
                <div className="font-medium">{owner.fullName}</div>
                <div className="text-sm text-gray-600">{owner.mobile || owner.email}</div>
              </div>
            </div>
            <div className="mt-4">
              <button className="w-full bg-indigo-600 text-white py-2 rounded">Contact Seller</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
