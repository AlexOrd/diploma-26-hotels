import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Card, Form, Input, Button, Typography, Alert } from 'antd';
import { agent } from '../http/agent.js';
import { useSession } from '../store/session.jsx';

const { Title, Paragraph } = Typography;

export default function SignIn() {
  const navigate = useNavigate();
  const { signIn } = useSession();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function onFinish(values) {
    setLoading(true);
    setError('');
    try {
      const { data } = await agent.post('/accounts/signin', values);
      signIn(data.token, data.account);
      navigate(data.account.role === 'staff' ? '/desk' : '/bookings');
    } catch (e) {
      setError(e.response?.data?.message || 'Не вдалося увійти');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card style={{ maxWidth: 420, margin: '24px auto' }}>
      <Title level={3}>Вхід</Title>
      {error && <Alert type="error" message={error} style={{ marginBottom: 16 }} showIcon />}
      <Form layout="vertical" onFinish={onFinish}>
        <Form.Item
          label="Електронна пошта"
          name="email"
          rules={[{ required: true, type: 'email', message: 'Введіть коректну пошту' }]}
        >
          <Input placeholder="you@example.com" size="large" />
        </Form.Item>
        <Form.Item
          label="Пароль"
          name="password"
          rules={[{ required: true, message: 'Введіть пароль' }]}
        >
          <Input.Password size="large" />
        </Form.Item>
        <Button type="primary" htmlType="submit" block size="large" loading={loading}>
          Увійти
        </Button>
      </Form>
      <Paragraph style={{ marginTop: 16, textAlign: 'center' }}>
        Немає акаунта? <Link to="/signup">Зареєструватися</Link>
      </Paragraph>
    </Card>
  );
}
