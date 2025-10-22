import React, { useContext, useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../src/context/AuthContext';
import api from '../api/axios';
import debounce from 'lodash.debounce';

export default function Navbar(){
  const { user, refreshUser, logout } = useContext(AuthContext);
  const nav = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const ref = useRef();
  const API = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

  useEffect(() => {
    function handler(e) { if (ref.current && !ref.current.contains(e.target)) setMenuOpen(false); }
    window.addEventListener('click', handler);
    return () => window.removeEventListener('click', handler);
  }, []);

  const fetchSuggestions = async (q) => {
    if (!q) { setSuggestions([]); return; }
    try {
      const res = await api.get('/api/items/suggest?q=' + encodeURIComponent(q));
      setSuggestions(res.data);
    } catch (e) {}
  };
  const deb = debounce(fetchSuggestions, 300);

  function onChange(e){ setQuery(e.target.value); deb(e.target.value); }

  function getImgUrl(p){
    if (!p) return '/default-profile.png';
    return p.startsWith('/uploads') ? `${API}${p}` : p;
  }

  return (
    <nav className="bg-white border-b sticky top-0 z-40">
      <div className="container mx-auto px-4 py-3 flex items-center gap-4" ref={ref}>
          <div className='heading px-0 py-0 flex flex-row'>
            <Link to="/" className="text-2xl font-bold">
              <img src="../images/logo.png" alt='Easy Seller' className='w-16 h-12 mt-2'/>
            </Link>
            <h4 className='font-semibold text-2xl pr-12'>Easy<br/>Seller</h4>
          </div>
        <div className="flex-1 relative max-w-3xl">
          <input value={query} onChange={onChange} placeholder="Find Cars, Mobile Phones & more" className="w-full border rounded-full px-4 py-2" />
          {suggestions.length>0 && (
            <div className="absolute left-0 right-0 bg-white border mt-1 rounded shadow max-h-64 overflow-auto z-50">
              {suggestions.map(s=>(
                <div key={s._id} className="flex items-center gap-3 p-2 hover:bg-gray-50 cursor-pointer" onClick={()=>nav('/item/'+s._id)}>
                  <img src={s.images?.[0] ? (s.images[0].startsWith('/uploads') ? `${API}${s.images[0]}` : s.images[0]) : `https://picsum.photos/seed/${s._id}/80/60`} className="w-14 h-10 object-cover rounded" alt=""/>
                  <div>
                    <div className="text-sm">{s.title}</div>
                    <div className="text-xs text-gray-500">₹{s.price}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center gap-3 ml-auto">
          {!user ? (
            <>
              <Link to="/login" className="px-4 py-2 text-sm">Login</Link>
              <Link to="/signup" className="px-4 py-2 bg-indigo-600 text-white rounded text-sm">Sign up</Link>
            </>
          ) : (
            <>
              <div className="hidden sm:block text-sm">Hello, <span className="font-medium">{user.fullName.split(' ')[0]}</span></div>

              <div className="relative">
                <button onClick={()=>setMenuOpen(!menuOpen)} title="Account" className="w-10 h-10 rounded-full overflow-hidden border flex items-center justify-center cursor-pointer">
                  <img src={getImgUrl(user.profilePic)} alt="pf" className="w-full h-full object-cover" />
                </button>

                {menuOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-white border rounded shadow py-1 z-50">
                    <button onClick={() => { setMenuOpen(false); nav('/profile'); }} className="w-full text-left px-3 py-2 hover:bg-gray-50">Profile</button>
                    <button onClick={() => { setMenuOpen(false); nav('/my-posts'); }} className="w-full text-left px-3 py-2 hover:bg-gray-50">Posted items</button>
                    <button onClick={() => { setMenuOpen(false); nav('/favourites'); }} className="w-full text-left px-3 py-2 hover:bg-gray-50">Favourites</button>
                    <button onClick={() => { setMenuOpen(false); logout(); nav('/'); }} className="w-full text-left px-3 py-2 hover:bg-gray-50 text-red-600">Logout</button>
                  </div>
                )}
              </div>

              <Link to="/sell" className="ml-2 px-6 py-2 font-semibold bg-yellow-400 text-black rounded text-base"> Sell</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
