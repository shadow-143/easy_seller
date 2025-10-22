import React, { useEffect, useState, useContext } from 'react';
import api from '../api/axios';
import Cookies from 'js-cookie';
import { AuthContext } from '../src/context/AuthContext';

export default function Profile(){
  const { user, refreshUser } = useContext(AuthContext);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ fullName:'', address:'', mobile:'' });
  const [profileFile, setProfileFile] = useState(null);
  const [preview, setPreview] = useState('');
  const API = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

  useEffect(()=> {
    if (user) {
      setForm({ fullName: user.fullName || '', address: user.address || '', mobile: user.mobile || '' });
    }
  }, [user]);

  function onChange(e){ setForm({...form, [e.target.name]: e.target.value}); }
  function onProfileChange(e){ const f = e.target.files[0]; if(!f) return; setProfileFile(f); setPreview(URL.createObjectURL(f)); }

  async function save(){
    try {
      const data = new FormData();
      data.append('fullName', form.fullName);
      data.append('address', form.address);
      data.append('mobile', form.mobile);
      if (profileFile) data.append('profilePic', profileFile);
      await api.put('/api/auth/me', data, { headers: { 'Content-Type': 'multipart/form-data' }});
      await refreshUser();
      setEditing(false);
    } catch (e) { console.error(e); alert('Update failed'); }
  }

  if (!user) return <div className="p-6">Loading...</div>;

  return (
    <div className="max-w-3xl mx-auto mt-8 bg-white p-6 rounded shadow">
      <div className="flex items-center gap-6">
        <img src={(profileFile && preview) ? preview : (user.profilePic ? (user.profilePic.startsWith('/uploads') ? `${API}${user.profilePic}` : user.profilePic) : '/default-profile.png')} className="w-24 h-24 rounded-full object-cover border" alt="pf"/>
        <div>
          <h2 className="text-2xl font-semibold">{user.fullName}</h2>
          <div className="text-sm text-gray-600">Email: {user.email}</div>
          <div className="text-sm text-gray-600">Mobile: {user.mobile}</div>
          <div className="text-sm text-gray-600">Address: {user.address}</div>
        </div>
      </div>

      <div className="mt-6">
        {!editing ? (
          <div>
            <button onClick={()=>setEditing(true)} className="px-3 py-1 bg-indigo-600 text-white rounded">Edit Profile</button>
          </div>
        ) : (
          <div className="mt-3 space-y-3">
            <input name="fullName" value={form.fullName} onChange={onChange} className="w-full border p-2 rounded" />
            <input name="mobile" value={form.mobile} onChange={onChange} className="w-full border p-2 rounded" />
            <textarea name="address" value={form.address} onChange={onChange} className="w-full border p-2 rounded" />
            <div>
              <label className="block mb-1">Change Profile Picture</label>
              <input type="file" accept="image/*" onChange={onProfileChange} />
            </div>
            <div className="flex gap-2">
              <button onClick={save} className="px-3 py-1 bg-green-600 text-white rounded">Save</button>
              <button onClick={()=>setEditing(false)} className="px-3 py-1 border rounded">Cancel</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
