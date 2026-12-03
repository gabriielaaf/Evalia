import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import AuthProvider from './context/AuthProvider';
import ExamProvider from './context/ExamProvider';
import ConfirmProvider from './context/ConfirmProvider';
import App from './App';
import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/700.css';
import '@fontsource/libre-baskerville/400.css';
import '@fontsource/libre-baskerville/700.css';
import './index.css';

createRoot(document.getElementById('root')!).render(
    <StrictMode>
        <BrowserRouter>
            <AuthProvider>
                <ExamProvider>
                    <ConfirmProvider>
                        <App />
                    </ConfirmProvider>
                </ExamProvider>
            </AuthProvider>
        </BrowserRouter>
    </StrictMode>
);