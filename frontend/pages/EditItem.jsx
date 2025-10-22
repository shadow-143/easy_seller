import React, { useEffect, useState } from 'react';
import api from '../api/axios';
import { useNavigate, useParams } from 'react-router-dom';

export default function EditItem(){
  const { id } = useParams();
  const [form, setForm] = useState({ title:'', description:'', price:'', category:'', location:'' });
  const [files, setFiles] = useState([]);
  const [item, setItem] = useState(null);
  const nav = useNavigate();

  useEffect(()=>{
    async function load(){ try { const res = await api.get('/api/items/'+id); setItem(res.data); setForm({ title:res.data.title, description: res.data.description, price: res.data.price, category: res.data.category, location: res.data.location }); } catch(e){ console.error(e); } }
    load();
  },[id]);

  function onChange(e){ setForm({...form, [e.target.name]: e.target.value}); }
  function onFileChange(e){ setFiles(Array.from(e.target.files)); }

  async function onSubmit(e){
    e.preventDefault();
    try {
      const data = new FormData();
      Object.keys(form).forEach(k => data.append(k, form[k]));
      files.forEach(f => data.append('images', f));
      await api.put('/api/items/'+id, data, { headers: { 'Content-Type': 'multipart/form-data' }});
      nav('/my-posts');
    } catch (e) { console.error(e); alert('Update failed'); }
  }

  if (!item) return <div>Loading...</div>;

  return (
    <div className="max-w-2xl mx-auto bg-white p-6 rounded shadow mt-8">
      <h2 className="text-xl font-semibold mb-4">Edit Item</h2>
      <form onSubmit={onSubmit} className="space-y-3">
        <input name="title" value={form.title} onChange={onChange} className="w-full border px-3 py-2 rounded" />
        <textarea name="description" value={form.description} onChange={onChange} className="w-full border px-3 py-2 rounded" />
        <div className="grid grid-cols-2 gap-3">
          <input name="price" value={form.price} onChange={onChange} className="border px-3 py-2 rounded" />
          <input name="category" value={form.category} onChange={onChange} className="border px-3 py-2 rounded" />
        </div>
        <input name="location" value={form.location} onChange={onChange} className="w-full border px-3 py-2 rounded" />
        <div>
          <label>Upload more images (optional)</label>
          <input type="file" multiple accept="image/*" onChange={onFileChange} />
        </div>
        <button className="w-full bg-indigo-600 text-white py-2 rounded">Save</button>
      </form>
    </div>
  );
}
