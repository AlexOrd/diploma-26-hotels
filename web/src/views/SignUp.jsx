import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Card, Form, Input, Button, Typography, Alert } from 'antd';
import { agent } from '../http/agent.js';
import { useSession } from '../store/session.jsx';

const { Title, Paragraph } = Typography;

export default function SignUp() {
  const navigate = useNavigate();
  const { signIn } = useSession();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function onFinish(values) {
    setLoading(true);
    setError('');
    try {
      const { data } = await agent.post('/accounts/signup', values);
      signIn(data.token, data.account);
      navigate('/catalog');
    } catch (e) {
      setError(e.response?.data?.message || 'Не вдалося зареєструватися');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card style={{ maxWidth: 460, margin: '24px auto' }}>
      <Title level={3}>Реєстрація гостя</Title>
      {error && <Alert type="error" message={error} style={{ marginBottom: 16 }} showIcon />}
      <Form layout="vertical" onFinish={onFinish}>
        <Form.Item
          label="Повне імʼя"
          name="fullName"
          rules={[{ required: true, message: 'Введіть імʼя та прізвище' }]}
        >
          <Input placeholder="Олександр Орлинський" size="large" />
        </Form.Item>
        <Form.Item
          label="Електронна пошта"
          name="email"
          rules={[{ required: true, type: 'email', message: 'Введіть коректну пошту' }]}
        >
          <Input placeholder="you@example.com" size="large" />
        </Form.Item>
        <Form.Item label="Телефон" name="phone">
          <Input placeholder="+380…" size="large" />
        </Form.Item>
        <Form.Item
          label="Пароль"
          name="password"
          rules={[{ required: true, min: 6, message: 'Мінімум 6 символів' }]}
        >
          <Input.Password size="large" />
        </Form.Item>
        <Button type="primary" htmlType="submit" block size="large" loading={loading}>
          Зареєструватися
        </Button>
      </Form>
      <Paragraph style={{ marginTop: 16, textAlign: 'center' }}>
        Вже маєте акаунт? <Link to="/signin">Увійти</Link>
      </Paragraph>
    </Card>
  );
}
