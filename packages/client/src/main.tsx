import React, { useEffect } from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { useThemeStore } from './stores/themeStore';
import './index.css';

function ThemedApp() {
  const theme = useThemeStore((s) => s.theme);

  useEffect(() => {
    if (theme === 'light') {
      document.documentElement.classList.add('light');
    } else {
      document.documentElement.classList.remove('light');
    }
  }, [theme]);

  return <App />;
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ThemedApp />
  </React.StrictMode>,
);
