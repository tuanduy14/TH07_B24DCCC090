import React, { useMemo } from 'react';
import {
  Card,
  Col,
  Row,
  Table,
  Tag,
  Typography,
  Progress,
  Empty,
  Statistic,
} from 'antd';
import {
  CheckCircleOutlined,
  SyncOutlined,
  ClockCircleOutlined,
  TeamOutlined,
  FireOutlined,
  WarningOutlined,
} from '@ant-design/icons';
import { useModel } from 'umi';
import type { ColumnsType } from 'antd/es/table';
import { MUC_DO_CONFIG, TRANG_THAI_CONFIG } from '../types';
import type { MucDoUuTien } from '../types';

const { Title, Text } = Typography;

interface ThongKeNguoi {
  ten: string;
  tong: number;
  chuaLam: number;
  dangLam: number;
  daXong: number;
  tiLe: number; // % hoàn thành
}

const ThongKePage: React.FC = () => {
  const { danhSachCongViec, tinhThongKe, danhSachNguoi } = useModel('congviec.congviec');

  const tk = tinhThongKe(); // ThongKeCongViec toàn bộ

  const tiLeHoanThanh = tk.tongSo > 0 ? Math.round((tk.daXong / tk.tongSo) * 100) : 0;

  // Thống kê từng người
  const thongKeNguoi = useMemo((): ThongKeNguoi[] => {
    return danhSachNguoi.map(ten => {
      const ds = danhSachCongViec.filter(cv => cv.nguoiDuocGiao === ten);
      const daXong = ds.filter(cv => cv.trangThai === 'DaXong').length;
      return {
        ten,
        tong: ds.length,
        chuaLam: ds.filter(cv => cv.trangThai === 'ChuaLam').length,
        dangLam: ds.filter(cv => cv.trangThai === 'DangLam').length,
        daXong,
        tiLe: ds.length > 0 ? Math.round((daXong / ds.length) * 100) : 0,
      };
    });
  }, [danhSachCongViec, danhSachNguoi]);

  // Phân bổ ưu tiên
  const uuTienStats = useMemo(() => {
    return (Object.keys(MUC_DO_CONFIG) as MucDoUuTien[]).map(k => ({
      key: k,
      label: MUC_DO_CONFIG[k].label,
      color: MUC_DO_CONFIG[k].color,
      count: danhSachCongViec.filter(cv => cv.mucDoUuTien === k).length,
    }));
  }, [danhSachCongViec]);

  const columnsNguoi: ColumnsType<ThongKeNguoi> = [
    {
      title: 'Thành viên',
      dataIndex: 'ten',
      key: 'ten',
      render: val => <Text strong>👤 {val}</Text>,
    },
    {
      title: 'Tổng',
      dataIndex: 'tong',
      key: 'tong',
      align: 'center',
      sorter: (a, b) => a.tong - b.tong,
    },
    {
      title: 'Chưa làm',
      dataIndex: 'chuaLam',
      key: 'chuaLam',
      align: 'center',
      render: val => <Tag color="default">{val}</Tag>,
    },
    {
      title: 'Đang làm',
      dataIndex: 'dangLam',
      key: 'dangLam',
      align: 'center',
      render: val => <Tag color="blue">{val}</Tag>,
    },
    {
      title: 'Đã xong',
      dataIndex: 'daXong',
      key: 'daXong',
      align: 'center',
      render: val => <Tag color="green">{val}</Tag>,
    },
    {
      title: 'Tiến độ',
      dataIndex: 'tiLe',
      key: 'tiLe',
      sorter: (a, b) => a.tiLe - b.tiLe,
      render: val => (
        <Progress
          percent={val}
          size="small"
          strokeColor={val === 100 ? '#52c41a' : '#1677ff'}
          style={{ minWidth: 120 }}
        />
      ),
    },
  ];

  return (
    <div style={{ padding: 24, maxWidth: 1100, margin: '0 auto' }}>
      <Title level={3} style={{ marginBottom: 24 }}>📊 Thống kê tổng quan</Title>

      {tk.tongSo === 0 ? (
        <Empty description="Chưa có dữ liệu công việc" />
      ) : (
        <>
          {/* ── Hàng 1: 6 thẻ số liệu ── */}
          <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
            {[
              {
                title: 'Tổng công việc',
                value: tk.tongSo,
                color: '#1677ff',
                icon: <TeamOutlined />,
              },
              {
                title: 'Chưa làm',
                value: tk.chuaLam,
                color: '#8c8c8c',
                icon: <ClockCircleOutlined style={{ color: '#8c8c8c' }} />,
              },
              {
                title: 'Đang làm',
                value: tk.dangLam,
                color: '#1677ff',
                icon: <SyncOutlined spin style={{ color: '#1677ff' }} />,
              },
              {
                title: 'Đã xong',
                value: tk.daXong,
                color: '#52c41a',
                icon: <CheckCircleOutlined style={{ color: '#52c41a' }} />,
              },
              {
                title: 'Quá hạn',
                value: tk.quaHan,
                color: '#ff4d4f',
                icon: <WarningOutlined style={{ color: '#ff4d4f' }} />,
              },
              {
                title: 'Sắp hết hạn',
                value: tk.sapHetHan,
                color: '#fa8c16',
                icon: <FireOutlined style={{ color: '#fa8c16' }} />,
              },
            ].map(item => (
              <Col xs={12} sm={8} md={4} key={item.title}>
                <Card
                  size="small"
                  style={{ textAlign: 'center', borderTop: `3px solid ${item.color}` }}
                >
                  <Statistic
                    title={item.title}
                    value={item.value}
                    prefix={item.icon}
                    valueStyle={{
                      color: item.value > 0 && ['Quá hạn', 'Sắp hết hạn'].includes(item.title)
                        ? item.color
                        : undefined,
                    }}
                  />
                </Card>
              </Col>
            ))}
          </Row>

          {/* ── Hàng 2: Tiến độ tổng + Phân bổ ưu tiên ── */}
          <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
            <Col xs={24} md={12}>
              <Card title="🎯 Tiến độ tổng thể">
                <div style={{ textAlign: 'center', padding: '16px 0' }}>
                  <Progress
                    type="circle"
                    percent={tiLeHoanThanh}
                    size={140}
                    strokeColor={tiLeHoanThanh === 100 ? '#52c41a' : '#1677ff'}
                    format={p => (
                      <div>
                        <div style={{ fontSize: 28, fontWeight: 700 }}>{p}%</div>
                        <div style={{ fontSize: 12, color: '#8c8c8c' }}>hoàn thành</div>
                      </div>
                    )}
                  />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-around', marginTop: 8 }}>
                  {(Object.keys(TRANG_THAI_CONFIG) as Array<keyof typeof TRANG_THAI_CONFIG>).map(k => {
                    const count =
                      k === 'DaXong' ? tk.daXong : k === 'DangLam' ? tk.dangLam : tk.chuaLam;
                    const cfg = TRANG_THAI_CONFIG[k];
                    return (
                      <div key={k} style={{ textAlign: 'center' }}>
                        <Tag color={cfg.color === 'default' ? undefined : cfg.color}>
                          {cfg.label}
                        </Tag>
                        <div>
                          <Text strong>{count}</Text>
                          <Text type="secondary" style={{ fontSize: 11 }}>
                            {' '}({tk.tongSo > 0 ? Math.round((count / tk.tongSo) * 100) : 0}%)
                          </Text>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </Card>
            </Col>

            <Col xs={24} md={12}>
              <Card title="🔥 Phân bổ theo mức ưu tiên">
                <div style={{ padding: '8px 0' }}>
                  {uuTienStats.map(item => {
                    const phan = tk.tongSo > 0 ? Math.round((item.count / tk.tongSo) * 100) : 0;
                    return (
                      <div key={item.key} style={{ marginBottom: 18 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                          <Tag color={item.color}>{item.label}</Tag>
                          <Text type="secondary">
                            {item.count} công việc ({phan}%)
                          </Text>
                        </div>
                        <Progress
                          percent={phan}
                          showInfo={false}
                          size="small"
                          strokeColor={
                            item.key === 'Cao'
                              ? '#ff4d4f'
                              : item.key === 'TrungBinh'
                              ? '#fa8c16'
                              : '#52c41a'
                          }
                        />
                      </div>
                    );
                  })}
                </div>
              </Card>
            </Col>
          </Row>

          {/* ── Hàng 3: Bảng theo thành viên ── */}
          <Card title="👥 Thống kê theo thành viên">
            <Table
              dataSource={thongKeNguoi}
              columns={columnsNguoi}
              rowKey="ten"
              pagination={false}
              size="middle"
            />
          </Card>
        </>
      )}
    </div>
  );
};

export default ThongKePage;