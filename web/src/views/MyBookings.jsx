import { useEffect, useState } from 'react';
import { Typography, Table, Tag, Button, Popconfirm, message, Empty } from 'antd';
import dayjs from 'dayjs';
import { agent } from '../http/agent.js';

const { Title } = Typography;

const STATUS = {
  reserved: { color: 'blue', label: 'Заброньовано' },
  checked_in: { color: 'green', label: 'Заселено' },
  checked_out: { color: 'default', label: 'Виїхав' },
  cancelled: { color: 'red', label: 'Скасовано' },
};

export default function MyBookings() {
  const [rows, setRows] = useState(null);

  function load() {
    agent.get('/bookings/mine').then(({ data }) => setRows(data.bookings)).catch(() => setRows([]));
  }
  useEffect(load, []);

  async function cancel(id) {
    try {
      await agent.patch(`/bookings/${id}/cancel`);
      message.success('Бронювання скасовано');
      load();
    } catch (e) {
      message.error(e.response?.data?.message || 'Не вдалося скасувати');
    }
  }

  const columns = [
    { title: '№', dataIndex: 'id', width: 70 },
    { title: 'Номер', dataIndex: 'number' },
    { title: 'Категорія', dataIndex: 'title' },
    {
      title: 'Заїзд',
      dataIndex: 'check_in',
      render: (v) => dayjs(v).format('DD.MM.YYYY'),
    },
    {
      title: 'Виїзд',
      dataIndex: 'check_out',
      render: (v) => dayjs(v).format('DD.MM.YYYY'),
    },
    { title: 'Гостей', dataIndex: 'guests_cnt', width: 80 },
    {
      title: 'Сума',
      dataIndex: 'total_price',
      render: (v) => `${Number(v).toFixed(0)} грн`,
    },
    {
      title: 'Статус',
      dataIndex: 'status',
      render: (s) => <Tag color={STATUS[s]?.color}>{STATUS[s]?.label || s}</Tag>,
    },
    {
      title: '',
      key: 'actions',
      render: (_, row) =>
        row.status === 'reserved' ? (
          <Popconfirm title="Скасувати бронювання?" onConfirm={() => cancel(row.id)} okText="Так" cancelText="Ні">
            <Button danger size="small">
              Скасувати
            </Button>
          </Popconfirm>
        ) : null,
    },
  ];

  return (
    <div>
      <Title level={2}>Мої бронювання</Title>
      {rows && rows.length === 0 ? (
        <Empty description="У вас ще немає бронювань" />
      ) : (
        <Table
          rowKey="id"
          loading={rows === null}
          dataSource={rows || []}
          columns={columns}
          pagination={{ pageSize: 8 }}
          scroll={{ x: 'max-content' }}
        />
      )}
    </div>
  );
}
