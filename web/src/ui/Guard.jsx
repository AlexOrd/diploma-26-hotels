import { Navigate } from 'react-router-dom';
import { Spin } from 'antd';
import { useSession } from '../store/session.jsx';

// Компонент-вартовий: захищає маршрути від неавторизованого доступу
// та (опційно) обмежує їх лише для персоналу рецепції.
export default function Guard({ children, staffOnly = false }) {
  const { account, ready, isStaff } = useSession();

  if (!ready) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}>
        <Spin size="large" />
      </div>
    );
  }
  if (!account) return <Navigate to="/signin" replace />;
  if (staffOnly && !isStaff) return <Navigate to="/" replace />;
  return children;
}
