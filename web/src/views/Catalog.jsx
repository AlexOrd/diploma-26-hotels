import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Typography,
  Card,
  Row,
  Col,
  DatePicker,
  Select,
  Button,
  Empty,
  Tag,
  Spin,
  Alert,
  Space,
} from 'antd';
import { EnvironmentOutlined, TeamOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { agent } from '../http/agent.js';

const { Title, Paragraph } = Typography;
const { RangePicker } = DatePicker;

export default function Catalog() {
  const navigate = useNavigate();
  const [types, setTypes] = useState([]);
  const [range, setRange] = useState([dayjs(), dayjs().add(1, 'day')]);
  const [typeId, setTypeId] = useState(null);
  const [rooms, setRooms] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    agent.get('/catalog').then(({ data }) => setTypes(data.types)).catch(() => {});
  }, []);

  async function search() {
    if (!range || !range[0] || !range[1]) {
      setError('Оберіть дати заїзду та виїзду');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const { data } = await agent.get('/rooms/available', {
        params: {
          from: range[0].format('YYYY-MM-DD'),
          to: range[1].format('YYYY-MM-DD'),
          typeId: typeId || undefined,
        },
      });
      setRooms(data.rooms);
    } catch (e) {
      setError(e.response?.data?.message || 'Помилка пошуку');
    } finally {
      setLoading(false);
    }
  }

  const nights =
    range?.[0] && range?.[1] ? range[1].diff(range[0], 'day') : 0;

  return (
    <div>
      <Title level={2}>Підбір номера</Title>
      <Card style={{ marginBottom: 24 }}>
        <Space wrap size="middle" align="end">
          <div>
            <Paragraph style={{ marginBottom: 4 }}>Дати проживання</Paragraph>
            <RangePicker
              value={range}
              onChange={setRange}
              format="DD.MM.YYYY"
              disabledDate={(d) => d && d < dayjs().startOf('day')}
            />
          </div>
          <div style={{ minWidth: 200 }}>
            <Paragraph style={{ marginBottom: 4 }}>Категорія</Paragraph>
            <Select
              allowClear
              placeholder="Будь-яка"
              style={{ width: '100%' }}
              value={typeId}
              onChange={setTypeId}
              options={types.map((t) => ({ value: t.id, label: t.title }))}
            />
          </div>
          <Button type="primary" size="large" onClick={search}>
            Знайти вільні номери
          </Button>
        </Space>
      </Card>

      {error && <Alert type="error" message={error} showIcon style={{ marginBottom: 16 }} />}

      {loading ? (
        <div style={{ textAlign: 'center', padding: 48 }}>
          <Spin size="large" />
        </div>
      ) : rooms === null ? (
        <Empty description="Оберіть дати та натисніть «Знайти вільні номери»" />
      ) : rooms.length === 0 ? (
        <Empty description="На обрані дати вільних номерів не знайдено" />
      ) : (
        <Row gutter={[24, 24]}>
          {rooms.map((r) => (
            <Col xs={24} sm={12} lg={8} key={r.id}>
              <Card
                hoverable
                title={r.title}
                extra={<Tag color="gold">№ {r.number}</Tag>}
                actions={[
                  <Button
                    type="link"
                    key="book"
                    onClick={() =>
                      navigate(`/rooms/${r.id}`, {
                        state: {
                          room: r,
                          from: range[0].format('YYYY-MM-DD'),
                          to: range[1].format('YYYY-MM-DD'),
                        },
                      })
                    }
                  >
                    Забронювати →
                  </Button>,
                ]}
              >
                <Paragraph type="secondary" ellipsis={{ rows: 2 }}>
                  {r.description}
                </Paragraph>
                <Space split="·" wrap>
                  <span>
                    <TeamOutlined /> до {r.capacity} гостей
                  </span>
                  <span>
                    <EnvironmentOutlined /> поверх {r.floor}
                  </span>
                </Space>
                <Title level={4} style={{ marginTop: 12, marginBottom: 0, color: '#14283f' }}>
                  {r.price_night} грн{' '}
                  <span style={{ fontSize: 14, color: '#8c8c8c', fontWeight: 400 }}>/ ніч</span>
                </Title>
                {nights > 0 && (
                  <Paragraph style={{ marginBottom: 0 }} type="secondary">
                    {nights} ноч. ≈ {(Number(r.price_night) * nights).toFixed(0)} грн
                  </Paragraph>
                )}
              </Card>
            </Col>
          ))}
        </Row>
      )}
    </div>
  );
}
