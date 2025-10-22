import React, { useState } from 'react';
import api from '../api/axios';
import { useNavigate } from 'react-router-dom';
import Cookies from 'js-cookie';

export default function SellItem(){
  const [form, setForm] = useState({ title:'', description:'', price:'', category:'', location:'' });
  const [files, setFiles] = useState([]);
  const [msg, setMsg] = useState('');
  const nav = useNavigate();

  function onChange(e){ setForm({...form, [e.target.name]: e.target.value}); }
  function onFileChange(e){ setFiles(Array.from(e.target.files)); }

  async function onSubmit(e){
    e.preventDefault(); setMsg('');
    const token = Cookies.get('token'); if(!token) return setMsg('Please login to post an item');
    try {
      const data = new FormData();
      Object.keys(form).forEach(k=>data.append(k, form[k]));
      files.forEach(f=>data.append('images', f));
      const res = await api.post('/api/items', data, { headers: { 'Content-Type': 'multipart/form-data' }});
      nav('/');
    } catch (err) { setMsg(err.response?.data?.msg || 'Error posting item'); }
  }

  return (
    <div className="max-w-2xl mx-auto bg-white p-6 rounded shadow mt-8">
      <h2 className="text-xl font-semibold mb-4">Post an item</h2>
      {msg && <div className="mb-2 text-sm text-red-600">{msg}</div>}
      <form onSubmit={onSubmit} className="space-y-3">
        <input name="title" value={form.title} onChange={onChange} placeholder="Title" className="w-full border px-3 py-2 rounded" required />
        <textarea name="description" value={form.description} onChange={onChange} placeholder="Description" className="w-full border px-3 py-2 rounded" />
        <div className="grid grid-cols-2 gap-3">
          <input name="price" value={form.price} onChange={onChange} placeholder="Price" className="border px-3 py-2 rounded" required />
          <input name="category" value={form.category} onChange={onChange} placeholder="Category" className="border px-3 py-2 rounded" />
        </div>
        <input name="location" value={form.location} onChange={onChange} placeholder="Location" className="w-full border px-3 py-2 rounded" />
        <div>
          <label className="block mb-1">Upload images (at least one)</label>
          <input type="file" multiple accept="image/*" onChange={onFileChange} />
        </div>
        <button className="w-full bg-indigo-600 text-white py-2 rounded">Post</button>
      </form>
    </div>
  );
}
