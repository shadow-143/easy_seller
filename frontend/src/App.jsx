import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import Home from '../pages/Home';
import Login from '../pages/Login';
import Signup from '../pages/Signup';
import SellItem from '../pages/SellItem';
import Profile from '../pages/Profile';
import MyPosts from '../pages/MyPosts';
import Favourites from '../pages/Favourites';
import ViewItem from '../pages/ViewItem';
import EditItem from '../pages/EditItem';
import SearchResults from '../pages/SearchResults';

export default function App(){
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 container mx-auto px-4 py-6">
        <Routes>
          <Route path="/" element={<Home/>} />
          <Route path="/login" element={<Login/>} />
          <Route path="/signup" element={<Signup/>} />
          <Route path="/sell" element={<SellItem/>} />
          <Route path="/profile" element={<Profile/>} />
          <Route path="/my-posts" element={<MyPosts/>} />
          <Route path="/favourites" element={<Favourites/>} />
          <Route path="/item/:id" element={<ViewItem/>} />
          <Route path="/item/:id/edit" element={<EditItem/>} />
          <Route path="/search" element={<SearchResults/>} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}
