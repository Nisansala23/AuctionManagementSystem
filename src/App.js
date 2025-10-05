// src/App.js

import React from 'react';
import { Routes, Route } from 'react-router-dom'; // <-- Import Routes and Route
import Navbar from './components/Navbar';
import Login from './components/Login';
import Register from './components/Register';
import AuctionList from './components/AuctionList';
import Logout from './components/Logout';
import CreateAuction from './components/CreateAuction';


function App() {
  return (
    <div className="App">
      <Navbar />
      <div className="content">
        <Routes> {/* <-- The Routes container */}
          {/* Define a Route for each page */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/auctions" element={<AuctionList />} />
          <Route path="/logout" element={<Logout />} />
          <Route path="/auctions/create" element={<CreateAuction />} />
          {/* You can set a default page here, e.g., the AuctionList */}
          <Route path="/" element={<AuctionList />} />
        </Routes>
      </div>
    </div>
  );
}

export default App;