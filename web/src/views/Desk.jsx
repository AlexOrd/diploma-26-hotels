import { useEffect, useState } from 'react';
import { Typography, Tabs, Table, Tag, Button, Select, Space, message, Badge } from 'antd';
import dayjs from 'dayjs';
import { agent } from '../http/agent.js';

const { Title } = Typography;

const STATUS = {
  reserved: { color: 'blue', label: 'Заброньовано' },
  checked_in: { color: 'green', label: 'Заселено' },
  checked_out: { color: 'default', label: 'Виїхав' },
  cancelled: { color: 'red', label: 'Скасовано' },
};

function BookingsTab() {
  const [rows, setRows] = useState(null);
  const [status, setStatus] = useState(null);

  function load() {
    setRows(null);
    agent
      .get('/desk/bookings', { params: { status: status || undefined } })
      .then(({ data }) => setRows(data.bookings))
      .catch(() => setRows([]));
  }
  useEffect(load, [status]);

  async function act(id, kind) {
    try {
      await agent.patch(`/desk/bookings/${id}/${kind}`);
      message.success(kind === 'checkin' ? 'Заїзд відмічено' : 'Виїзд відмічено');
      load();
    } catch (e) {
      message.error(e.response?.data?.message || 'Дія недоступна');
    }
  }

  const columns = [
    { title: '№', dataIndex: 'id', width: 64 },
    { title: 'Гість', dataIndex: 'guest_name' },
    { title: 'Номер', dataIndex: 'number', width: 80 },
    { title: 'Категорія', dataIndex: 'title' },
    { title: 'Заїзд', dataIndex: 'check_in', render: (v) => dayjs(v).format('DD.MM.YYYY') },
    { title: 'Виїзд', dataIndex: 'check_out', render: (v) => dayjs(v).format('DD.MM.YYYY') },
    {
      title: 'Статус',
      dataIndex: 'status',
      render: (s) => <Tag color={STATUS[s]?.color}>{STATUS[s]?.label || s}</Tag>,
    },
    {
      title: 'Дії',
      key: 'a',
      render: (_, r) => (
        <Space>
          {r.status === 'reserved' && (
            <Button size="small" type="primary" onClick={() => act(r.id, 'checkin')}>
              Заїзд
            </Button>
          )}
          {r.status === 'checked_in' && (
            <Button size="small" onClick={() => act(r.id, 'checkout')}>
              Виїзд
            </Button>
          )}
        </Space>
      ),
    },
  ];

  return (
    <>
      <Space style={{ marginBottom: 16 }}>
        <span>Фільтр статусу:</span>
        <Select
          allowClear
          placeholder="Усі"
          style={{ width: 200 }}
          value={status}
          onChange={setStatus}
          options={Object.entries(STATUS).map(([v, m]) => ({ value: v, label: m.label }))}
        />
      </Space>
      <Table
        rowKey="id"
        loading={rows === null}
        dataSource={rows || []}
        columns={columns}
        pagination={{ pageSize: 10 }}
        scroll={{ x: 'max-content' }}
      />
    </>
  );
}

function ClientsTab() {
  const [rows, setRows] = useState(null);
  useEffect(() => {
    agent.get('/desk/clients').then(({ data }) => setRows(data.clients)).catch(() => setRows([]));
  }, []);
  const columns = [
    { title: 'Імʼя', dataIndex: 'full_name' },
    { title: 'Пошта', dataIndex: 'email' },
    { title: 'Телефон', dataIndex: 'phone', render: (v) => v || '—' },
    { title: 'Бронювань', dataIndex: 'bookings_total', width: 120 },
    {
      title: 'Зареєстрований',
      dataIndex: 'created_at',
      render: (v) => dayjs(v).format('DD.MM.YYYY'),
    },
  ];
  return (
    <Table
      rowKey="id"
      loading={rows === null}
      dataSource={rows || []}
      columns={columns}
      pagination={{ pageSize: 10 }}
      scroll={{ x: 'max-content' }}
    />
  );
}

function RoomsTab() {
  const [rows, setRows] = useState(null);
  useEffect(() => {
    agent.get('/desk/rooms').then(({ data }) => setRows(data.rooms)).catch(() => setRows([]));
  }, []);
  const columns = [
    { title: 'Номер', dataIndex: 'number', width: 90 },
    { title: 'Категорія', dataIndex: 'title' },
    { title: 'Поверх', dataIndex: 'floor', width: 90 },
    { title: 'Ціна/ніч', dataIndex: 'price_night', render: (v) => `${Number(v).toFixed(0)} грн` },
    {
      title: 'Стан зараз',
      dataIndex: 'occupied_now',
      render: (v) =>
        v ? <Badge status="error" text="Зайнято" /> : <Badge status="success" text="Вільно" />,
    },
  ];
  return (
    <Table
      rowKey="id"
      loading={rows === null}
      dataSource={rows || []}
      columns={columns}
      pagination={false}
      scroll={{ x: 'max-content' }}
    />
  );
}

export default function Desk() {
  return (
    <div>
      <Title level={2}>Робоче місце рецепції</Title>
      <Tabs
        items={[
          { key: 'b', label: 'Бронювання', children: <BookingsTab /> },
          { key: 'r', label: 'Номерний фонд', children: <RoomsTab /> },
          { key: 'c', label: 'Клієнтська база', children: <ClientsTab /> },
        ]}
      />
    </div>
  );
}
