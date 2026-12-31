import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/index.css';
import App from './App.jsx';

// Mount the root React component into index.html (#root element-ലേക്ക് React App ലോഡ് ചെയ്യുന്നു)
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);
