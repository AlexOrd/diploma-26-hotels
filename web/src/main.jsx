import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { ConfigProvider } from 'antd';
import ukUA from 'antd/locale/uk_UA';
import 'dayjs/locale/uk';
import App from './App.jsx';
import { SessionProvider } from './store/session.jsx';

// Тема Ant Design під готельний бренд GrandStay.
const theme = {
  token: {
    colorPrimary: '#14283f',
    colorLink: '#1e3a5f',
    colorInfo: '#1e3a5f',
    borderRadius: 10,
    fontFamily: "'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
  },
  components: {
    Button: { colorPrimary: '#c8a24b', colorPrimaryHover: '#b8923b', algorithm: true },
  },
};

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ConfigProvider locale={ukUA} theme={theme}>
      <BrowserRouter>
        <SessionProvider>
          <App />
        </SessionProvider>
      </BrowserRouter>
    </ConfigProvider>
  </React.StrictMode>,
);
