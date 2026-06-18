import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Typography, Button, Row, Col, Card, Statistic, Spin } from 'antd';
import {
  AppstoreOutlined,
  SafetyCertificateOutlined,
  ClockCircleOutlined,
} from '@ant-design/icons';
import { agent } from '../http/agent.js';

const { Title, Paragraph } = Typography;

export default function Landing() {
  const navigate = useNavigate();
  const [types, setTypes] = useState(null);

  useEffect(() => {
    agent.get('/catalog').then(({ data }) => setTypes(data.types)).catch(() => setTypes([]));
  }, []);

  const minPrice = types?.length ? Math.min(...types.map((t) => Number(t.price_night))) : null;

  return (
    <div>
      <div
        style={{
          background: 'linear-gradient(135deg, #14283f 0%, #1e3a5f 100%)',
          borderRadius: 16,
          padding: '56px 40px',
          color: '#fff',
          marginBottom: 32,
        }}
      >
        <Title style={{ color: '#fff', marginBottom: 8 }}>Готельний комплекс GrandStay</Title>
        <Paragraph style={{ color: '#cfd8e3', fontSize: 18, maxWidth: 640 }}>
          Підберіть вільний номер на потрібні дати та забронюйте його онлайн за лічені хвилини.
          Жодних подвійних бронювань — система гарантує актуальну доступність кожного номера.
        </Paragraph>
        <Button
          type="primary"
          size="large"
          icon={<AppstoreOutlined />}
          onClick={() => navigate('/catalog')}
        >
          Переглянути номери{minPrice ? ` — від ${minPrice} грн/ніч` : ''}
        </Button>
      </div>

      <Row gutter={[24, 24]} style={{ marginBottom: 32 }}>
        <Col xs={24} md={8}>
          <Card>
            <Statistic
              title="Категорій номерів"
              value={types ? types.length : '—'}
              prefix={<AppstoreOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} md={8}>
          <Card>
            <Statistic title="Бронювання онлайн" value="24/7" prefix={<ClockCircleOutlined />} />
          </Card>
        </Col>
        <Col xs={24} md={8}>
          <Card>
            <Statistic
              title="Захист бронювань"
              value="Гарантовано"
              prefix={<SafetyCertificateOutlined />}
            />
          </Card>
        </Col>
      </Row>

      <Title level={3}>Категорії номерів</Title>
      {!types ? (
        <Spin />
      ) : (
        <Row gutter={[24, 24]}>
          {types.map((t) => (
            <Col xs={24} sm={12} lg={6} key={t.id}>
              <Card
                hoverable
                onClick={() => navigate('/catalog')}
                title={t.title}
                extra={<span style={{ color: '#c8a24b', fontWeight: 600 }}>{t.price_night} грн</span>}
              >
                <Paragraph type="secondary" ellipsis={{ rows: 3 }}>
                  {t.description}
                </Paragraph>
                <Paragraph style={{ marginBottom: 0 }}>До {t.capacity} гостей · ніч</Paragraph>
              </Card>
            </Col>
          ))}
        </Row>
      )}
    </div>
  );
}
