import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import LogSession from './components/LogSession';
import Toast from './components/Toast';
import Dashboard from './pages/Dashboard';
import Progress from './pages/Progress';
import Admin from './pages/Admin';

function App() {
  const [isLogOpen, setIsLogOpen] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    const handleShowToast = (e) => {
      setToast(e.detail);
    };
    window.addEventListener('show-toast', handleShowToast);
    return () => window.removeEventListener('show-toast', handleShowToast);
  }, []);

  return (
    <HashRouter>
      <Layout onOpenLogModal={() => setIsLogOpen(true)}>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/progress" element={<Progress onOpenLogModal={() => setIsLogOpen(true)} />} />
          <Route path="/admin" element={<Admin />} />
        </Routes>
      </Layout>

      {/* Session Logger Modal */}
      <LogSession isOpen={isLogOpen} onClose={() => setIsLogOpen(false)} />

      {/* Toast Notification */}
      {toast && (
        <Toast
          message={toast.message}
          subMessage={toast.subMessage}
          onClose={() => setToast(null)}
        />
      )}
    </HashRouter>
  );
}

export default App;
