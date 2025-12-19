import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Dashboard from './components/Dashboard'
import TemplateLibrary from './components/TemplateLibrary'
import AddTemplate from './components/AddTemplate'
import CategoryManager from './components/CategoryManager'
import './App.css'

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/templates" element={<TemplateLibrary />} />
        <Route path="/templates/new" element={<AddTemplate />} />
        <Route path="/templates/categories" element={<CategoryManager />} />
      </Routes>
    </Router>
  )
}

export default App
