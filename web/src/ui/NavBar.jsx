import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Layout, Menu, Button, Space, Typography } from 'antd';
import {
  HomeOutlined,
  AppstoreOutlined,
  ProfileOutlined,
  DashboardOutlined,
  LogoutOutlined,
  CrownOutlined,
} from '@ant-design/icons';
import { useSession } from '../store/session.jsx';

const { Header } = Layout;
const { Text } = Typography;

export default function NavBar() {
  const { account, isStaff, signOut } = useSession();
  const location = useLocation();
  const navigate = useNavigate();

  const items = [
    { key: '/', icon: <HomeOutlined />, label: <Link to="/">Головна</Link> },
    { key: '/catalog', icon: <AppstoreOutlined />, label: <Link to="/catalog">Номери</Link> },
  ];
  if (account && !isStaff) {
    items.push({
      key: '/bookings',
      icon: <ProfileOutlined />,
      label: <Link to="/bookings">Мої бронювання</Link>,
    });
  }
  if (isStaff) {
    items.push({
      key: '/desk',
      icon: <DashboardOutlined />,
      label: <Link to="/desk">Рецепція</Link>,
    });
  }

  const selected = items.map((i) => i.key).filter((k) => location.pathname.startsWith(k) && k !== '/');
  const activeKey = location.pathname === '/' ? '/' : selected[0] || '';

  return (
    <Header
      style={{
        display: 'flex',
        alignItems: 'center',
        background: '#14283f',
        paddingInline: 24,
        position: 'sticky',
        top: 0,
        zIndex: 10,
      }}
    >
      <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 8, marginRight: 32 }}>
        <CrownOutlined style={{ color: '#c8a24b', fontSize: 24 }} />
        <Text strong style={{ color: '#fff', fontSize: 20, letterSpacing: 0.5 }}>
          GrandStay
        </Text>
      </Link>

      <Menu
        theme="dark"
        mode="horizontal"
        selectedKeys={[activeKey]}
        items={items}
        style={{ flex: 1, minWidth: 0, background: 'transparent' }}
      />

      <Space>
        {account ? (
          <>
            <Text style={{ color: '#cfd8e3' }} className="nav-greeting">
              {account.full_name}
            </Text>
            <Button
              icon={<LogoutOutlined />}
              onClick={() => {
                signOut();
                navigate('/');
              }}
            >
              Вийти
            </Button>
          </>
        ) : (
          <>
            <Button onClick={() => navigate('/signin')}>Увійти</Button>
            <Button type="primary" onClick={() => navigate('/signup')}>
              Реєстрація
            </Button>
          </>
        )}
      </Space>
    </Header>
  );
}
