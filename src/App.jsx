import React from 'react'
import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import Dashboard from './pages/Dashboard.jsx'
import CityDetail from './pages/CityDetail.jsx'
import Provisions from './pages/Provisions.jsx'
import Analytics from './pages/Analytics.jsx'

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/"              element={<Dashboard />} />
        <Route path="/city/:cityId"  element={<CityDetail />} />
        <Route path="/provisions"    element={<Provisions />} />
        <Route path="/analytics"     element={<Analytics />} />
      </Routes>
    </Layout>
  )
}
