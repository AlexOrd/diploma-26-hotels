import { useState } from 'react';
import { useLocation, useNavigate, useParams, Link } from 'react-router-dom';
import {
  Card,
  Typography,
  Descriptions,
  InputNumber,
  Button,
  Result,
  Alert,
  Space,
  Tag,
} from 'antd';
import dayjs from 'dayjs';
import { agent } from '../http/agent.js';
import { useSession } from '../store/session.jsx';

const { Title, Paragraph } = Typography;

export default function RoomDetails() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { account } = useSession();

  const room = location.state?.room;
  const from = location.state?.from;
  const to = location.state?.to;

  const [count, setCount] = useState(1);
  const [notice, setNotice] = useState('');
  const [done, setDone] = useState(null);
  const [loading, setLoading] = useState(false);

  if (!room || !from || !to) {
    return (
      <Result
        status="info"
        title="Оберіть номер у каталозі"
        subTitle="Щоб забронювати, спочатку підберіть номер на потрібні дати."
        extra={
          <Button type="primary" onClick={() => navigate('/catalog')}>
            До каталогу
          </Button>
        }
      />
    );
  }

  const nights = dayjs(to).diff(dayjs(from), 'day');
  const total = (Number(room.price_night) * nights).toFixed(0);

  async function confirm() {
    if (!account) {
      navigate('/signin');
      return;
    }
    setLoading(true);
    setNotice('');
    try {
      const { data } = await agent.post('/bookings', {
        roomId: Number(id),
        checkIn: from,
        checkOut: to,
        guests: count,
      });
      setDone(data);
    } catch (e) {
      setNotice(e.response?.data?.message || 'Не вдалося забронювати');
    } finally {
      setLoading(false);
    }
  }

  if (done) {
    return (
      <Result
        status="success"
        title={`Бронювання №${done.id} створено`}
        subTitle={`До сплати при заїзді: ${done.total} грн за ${done.nights} ноч.`}
        extra={[
          <Button type="primary" key="my" onClick={() => navigate('/bookings')}>
            Мої бронювання
          </Button>,
          <Button key="more" onClick={() => navigate('/catalog')}>
            Забронювати ще
          </Button>,
        ]}
      />
    );
  }

  return (
    <Card style={{ maxWidth: 720, margin: '0 auto' }}>
      <Space style={{ marginBottom: 8 }}>
        <Title level={3} style={{ margin: 0 }}>
          {room.title}
        </Title>
        <Tag color="gold">№ {room.number}</Tag>
      </Space>
      <Paragraph type="secondary">{room.description}</Paragraph>

      <Descriptions bordered column={1} size="middle" style={{ marginBottom: 24 }}>
        <Descriptions.Item label="Заїзд">{dayjs(from).format('DD.MM.YYYY')}</Descriptions.Item>
        <Descriptions.Item label="Виїзд">{dayjs(to).format('DD.MM.YYYY')}</Descriptions.Item>
        <Descriptions.Item label="Ночей">{nights}</Descriptions.Item>
        <Descriptions.Item label="Ціна за ніч">{room.price_night} грн</Descriptions.Item>
        <Descriptions.Item label="Максимум гостей">{room.capacity}</Descriptions.Item>
        <Descriptions.Item label="Гостей">
          <InputNumber min={1} max={room.capacity} value={count} onChange={(v) => setCount(v || 1)} />
        </Descriptions.Item>
        <Descriptions.Item label="Орієнтовна сума">
          <strong style={{ color: '#14283f', fontSize: 18 }}>{total} грн</strong>
        </Descriptions.Item>
      </Descriptions>

      {notice && <Alert type="error" message={notice} showIcon style={{ marginBottom: 16 }} />}

      {!account && (
        <Alert
          type="info"
          showIcon
          style={{ marginBottom: 16 }}
          message={
            <>
              Щоб завершити бронювання, <Link to="/signin">увійдіть</Link> або{' '}
              <Link to="/signup">зареєструйтесь</Link>.
            </>
          }
        />
      )}

      <Button type="primary" size="large" block loading={loading} onClick={confirm}>
        Підтвердити бронювання
      </Button>
    </Card>
  );
}
