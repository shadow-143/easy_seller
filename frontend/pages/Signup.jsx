import React, { useState, useContext } from 'react';
import api from '../api/axios';
import { useNavigate } from 'react-router-dom';
import Cookies from 'js-cookie';
import { AuthContext } from '../src/context/AuthContext';

export default function Signup() {
  const { refreshUser } = useContext(AuthContext);
  const [form, setForm] = useState({ fullName:'', email:'', password:'', mobile:'', address:'' });
  const [profilePicFile, setProfilePicFile] = useState(null);
  const [profilePicPreview, setProfilePicPreview] = useState('');
  const [addressProofFile, setAddressProofFile] = useState(null);
  const [addressProofPreview, setAddressProofPreview] = useState('');
  const [otp, setOtp] = useState('');
  const [otpVerified, setOtpVerified] = useState(false);
  const [msg, setMsg] = useState('');
  const nav = useNavigate();

  function onChange(e){ setForm({...form, [e.target.name]: e.target.value}); }

  function onProfileChange(e){ const f = e.target.files[0]; if(!f) return; setProfilePicFile(f); setProfilePicPreview(URL.createObjectURL(f)); }
  function onAddressChange(e){ const f = e.target.files[0]; if(!f) return; setAddressProofFile(f); setAddressProofPreview(URL.createObjectURL(f)); }

  async function sendOtp(){
    setMsg('');
    if(!form.email) return setMsg('Enter email to send OTP');
    try { await api.post('/api/auth/send-otp', { email: form.email }); setMsg('OTP sent (30s)'); }
    catch(e){ setMsg(e.response?.data?.msg || 'Error'); }
  }

  async function verifyOtp(){
    setMsg('');
    if (!form.email || !otp) return setMsg('Enter OTP and email');
    try { await api.post('/api/auth/verify-otp', { email: form.email, code: otp }); setOtpVerified(true); setMsg('OTP verified'); }
    catch(e){ setMsg(e.response?.data?.msg || 'Invalid OTP'); }
  }

  async function onSubmit(e){
    e.preventDefault(); setMsg('');
    if (!otpVerified) return setMsg('Please verify OTP first');
    try {
      const data = new FormData();
      Object.keys(form).forEach(k => data.append(k, form[k]));
      if(profilePicFile) data.append('profilePic', profilePicFile);
      if(addressProofFile) data.append('addressProof', addressProofFile);
      const res = await api.post('/api/auth/register', data, { headers: { 'Content-Type': 'multipart/form-data' }});
      Cookies.set('token', res.data.token); // session cookie (no expires) -> cleared on browser close
      await refreshUser(); // populate context
      nav('/');
    } catch (err) {
      setMsg(err.response?.data?.msg || 'Registration failed');
    }
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100 py-8">
      <div className="bg-white p-6 rounded shadow w-full max-w-md">
        <h2 className="text-xl font-semibold mb-4">Sign up</h2>
        {msg && <div className="text-red-600 mb-2">{msg}</div>}
        <form onSubmit={onSubmit} className="space-y-3">
          <input name="fullName" value={form.fullName} onChange={onChange} placeholder="Full Name" className="border w-full p-2 rounded" required />
          <input name="email" value={form.email} onChange={onChange} placeholder="Email" className="border w-full p-2 rounded" required />
          <input name="mobile" value={form.mobile} onChange={onChange} placeholder="Mobile number" className="border w-full p-2 rounded" required />
          <input name="password" type="password" value={form.password} onChange={onChange} placeholder="Password" className="border w-full p-2 rounded" required />
          <textarea name="address" value={form.address} onChange={onChange} placeholder="Address" className="border w-full p-2 rounded"></textarea>

          <div>
            <label className="block mb-1">Profile Picture</label>
            <input type="file" accept="image/*" onChange={onProfileChange} />
            {profilePicPreview && <img src={profilePicPreview} className="w-24 h-24 mt-2 object-cover rounded-full border" alt="preview" />}
          </div>

          <div>
            <label className="block mb-1">Address Proof</label>
            <input type="file" accept="image/*" onChange={onAddressChange} />
            {addressProofPreview && <img src={addressProofPreview} className="w-28 h-20 mt-2 object-cover rounded" alt="preview" />}
          </div>

          <div className="flex gap-2">
            <button type="button" onClick={sendOtp} className="px-3 py-2 bg-indigo-600 text-white rounded">Send OTP</button>
            <input value={otp} onChange={(e)=>setOtp(e.target.value)} className="flex-1 border p-2 rounded" placeholder="Enter OTP" />
            <button type="button" onClick={verifyOtp} className="px-3 py-2 bg-green-600 text-white rounded">Verify</button>
          </div>

          <button disabled={!otpVerified} className={`w-full py-2 rounded ${otpVerified ? 'bg-indigo-600 text-white' : 'bg-gray-300 text-gray-600 cursor-not-allowed'}`}>Create account</button>
        </form>
      </div>
    </div>
  );
}
