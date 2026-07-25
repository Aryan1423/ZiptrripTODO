import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '../styles/global.css';
import { AppProviders } from '../components/AppProviders.tsx';
import { DetailPage } from '../pages/todo-detail/DetailPage.tsx';

const container = document.getElementById('root');
if (!container) throw new Error('Root element #root not found in todo.html');

createRoot(container).render(
  <StrictMode>
    <AppProviders>
      <DetailPage />
    </AppProviders>
  </StrictMode>
);
