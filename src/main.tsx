import {createRoot} from 'react-dom/client';
import {registerSW} from 'virtual:pwa-register';
import App from './App.tsx';
import AdminApp from './AdminApp.tsx';
import './index.css';

registerSW({immediate: true});

const isAdminRoute = window.location.pathname.replace(/\/+$/, '') === '/admin';

createRoot(document.getElementById('root')!).render(isAdminRoute ? <AdminApp /> : <App />);
