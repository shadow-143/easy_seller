import React, { useContext, useState } from 'react';
import api from '../api/axios';
import Cookies from 'js-cookie';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../src/context/AuthContext';

export default function Login(){
  const { refreshUser } = useContext(AuthContext);
  const [form, setForm] = useState({ login:'', password:'' });
  const [err, setErr] = useState('');
  const nav = useNavigate();

  function onChange(e){ setForm({...form, [e.target.name]: e.target.value}); }

  async function onSubmit(e){
    e.preventDefault(); setErr('');
    try {
      const res = await api.post('/api/auth/login', form);
      Cookies.set('token', res.data.token); // session cookie
      await refreshUser();
      nav('/');
    } catch (error) {
      setErr(error.response?.data?.msg || 'Login failed');
    }
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100 px-4">
      <div className="bg-white p-6 rounded shadow w-full max-w-sm">
        <h2 className="text-2xl font-semibold mb-4 text-center">Login</h2>
        {err && <div className="text-red-600 mb-2">{err}</div>}
        <form onSubmit={onSubmit} className="space-y-3">
          <input name="login" value={form.login} onChange={onChange} placeholder="Email or Mobile" className="border w-full p-2 rounded" required />
          <input name="password" value={form.password} onChange={onChange} placeholder="Password" type="password" className="border w-full p-2 rounded" required />
          <button className="w-full bg-indigo-600 text-white py-2 rounded">Login</button>
        </form>
        <div className="text-center mt-4 text-sm text-gray-600">
          Don't have an account? <Link to="/signup" className="text-indigo-600">Create one</Link>
        </div>
      </div>
    </div>
  );
}
