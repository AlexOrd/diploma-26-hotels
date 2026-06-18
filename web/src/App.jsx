import { Routes, Route } from 'react-router-dom';
import { Layout } from 'antd';
import NavBar from './ui/NavBar.jsx';
import Guard from './ui/Guard.jsx';
import Landing from './views/Landing.jsx';
import SignIn from './views/SignIn.jsx';
import SignUp from './views/SignUp.jsx';
import Catalog from './views/Catalog.jsx';
import RoomDetails from './views/RoomDetails.jsx';
import MyBookings from './views/MyBookings.jsx';
import Desk from './views/Desk.jsx';

const { Content, Footer } = Layout;

export default function App() {
  return (
    <Layout style={{ minHeight: '100vh', background: '#f4f6f9' }}>
      <NavBar />
      <Content style={{ padding: '32px 24px', maxWidth: 1180, width: '100%', margin: '0 auto' }}>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/signin" element={<SignIn />} />
          <Route path="/signup" element={<SignUp />} />
          <Route path="/catalog" element={<Catalog />} />
          <Route path="/rooms/:id" element={<RoomDetails />} />
          <Route
            path="/bookings"
            element={
              <Guard>
                <MyBookings />
              </Guard>
            }
          />
          <Route
            path="/desk"
            element={
              <Guard staffOnly>
                <Desk />
              </Guard>
            }
          />
        </Routes>
      </Content>
      <Footer style={{ textAlign: 'center', background: '#14283f', color: '#9fb0c4' }}>
        GrandStay · Система управління номерним фондом готельного комплексу · {new Date().getFullYear()}
      </Footer>
    </Layout>
  );
}
