import React, { useState } from 'react';
import {
  Card,
  Table,
  Tag,
  Button,
  Select,
  Space,
  Typography,
  Empty,
  Modal,
  Form,
  Input,
  DatePicker,
  message,
  Tooltip,
  Badge,
} from 'antd';
import {
  EditOutlined,
  LogoutOutlined,
  WarningOutlined,
  ClockCircleOutlined,
} from '@ant-design/icons';
import { useModel, history } from 'umi';
import type { ColumnsType } from 'antd/es/table';
import dayjs from 'dayjs';
import {
  MUC_DO_CONFIG,
  TRANG_THAI_CONFIG,
  kiemTraQuaHan,
  kiemTraSapHetHan,
  demSoNgayConLai,
} from '../types';
import type { CongViec, TrangThaiCongViec, MucDoUuTien } from '../types';

const { Title, Text } = Typography;
const { TextArea } = Input;

const CongViecCuaToiPage: React.FC = () => {
  const { nguoiDungHienTai, dangXuat } = useModel('congviec.auth');
  const { danhSachCongViec, suaCongViec, capNhatTrangThai, tinhThongKe } =
    useModel('congviec.congviec');

  const [filterTrangThai, setFilterTrangThai] = useState<TrangThaiCongViec | 'TatCa'>('TatCa');
  const [modalSua, setModalSua] = useState(false);
  const [cvDangSua, setCvDangSua] = useState<CongViec | null>(null);
  const [form] = Form.useForm();

  // Chỉ lấy CV của người đang đăng nhập
  const cvCuaToi = danhSachCongViec.filter(cv => cv.nguoiDuocGiao === nguoiDungHienTai);

  const cvHienThi =
    filterTrangThai === 'TatCa'
      ? cvCuaToi
      : cvCuaToi.filter(cv => cv.trangThai === filterTrangThai);

  const thongKe = tinhThongKe(cvCuaToi);

  const handleDangXuat = () => {
    dangXuat();
    history.push('/quan-ly-cong-viec/dang-nhap');
  };

  const moCuaSua = (cv: CongViec) => {
    setCvDangSua(cv);
    form.setFieldsValue({ ...cv, thoiHan: dayjs(cv.thoiHan) });
    setModalSua(true);
  };

  const handleSua = async () => {
    try {
      const values = await form.validateFields();
      suaCongViec(cvDangSua!._id, {
        ...values,
        thoiHan: (values.thoiHan as dayjs.Dayjs).format('YYYY-MM-DD'),
      });
      message.success('Cập nhật thành công!');
      setModalSua(false);
    } catch {}
  };

  const handleDoiTrangThai = (id: string, ts: TrangThaiCongViec) => {
    capNhatTrangThai(id, ts);
    message.success('Đã cập nhật trạng thái!');
  };

  const renderHanChot = (thoiHan: string, trangThai: TrangThaiCongViec) => {
    const qua = trangThai !== 'DaXong' && kiemTraQuaHan(thoiHan);
    const sap = trangThai !== 'DaXong' && kiemTraSapHetHan(thoiHan);
    const ngayConLai = demSoNgayConLai(thoiHan);
    const tooltip = qua
      ? `Quá hạn ${Math.abs(ngayConLai)} ngày`
      : sap
      ? `Còn ${ngayConLai} ngày`
      : '';

    return (
      <Tooltip title={tooltip}>
        <Text type={qua ? 'danger' : sap ? 'warning' : undefined}>
          {qua && <WarningOutlined style={{ marginRight: 4 }} />}
          {sap && !qua && <ClockCircleOutlined style={{ marginRight: 4 }} />}
          {dayjs(thoiHan).format('DD/MM/YYYY')}
        </Text>
      </Tooltip>
    );
  };

  const columns: ColumnsType<CongViec> = [
    {
      title: 'Tên công việc',
      dataIndex: 'tenCongViec',
      key: 'tenCongViec',
      render: (text, record) => (
        <Space direction="vertical" size={2}>
          <Text strong>{text}</Text>
          {record.moTa && (
            <Text type="secondary" style={{ fontSize: 12 }}>
              {record.moTa.length > 70 ? record.moTa.slice(0, 70) + '…' : record.moTa}
            </Text>
          )}
        </Space>
      ),
    },
    {
      title: 'Ưu tiên',
      dataIndex: 'mucDoUuTien',
      key: 'mucDoUuTien',
      width: 120,
      render: (val: MucDoUuTien) => (
        <Tag color={MUC_DO_CONFIG[val].color}>{MUC_DO_CONFIG[val].label}</Tag>
      ),
    },
    {
      title: 'Hạn chót',
      dataIndex: 'thoiHan',
      key: 'thoiHan',
      width: 140,
      render: (val, record) => renderHanChot(val, record.trangThai),
    },
    {
      title: 'Trạng thái',
      dataIndex: 'trangThai',
      key: 'trangThai',
      width: 160,
      render: (val: TrangThaiCongViec, record) => (
        <Select
          size="small"
          value={val}
          style={{ width: 150 }}
          onChange={(ts) => handleDoiTrangThai(record._id, ts)}
        >
          {(Object.keys(TRANG_THAI_CONFIG) as TrangThaiCongViec[]).map(k => (
            <Select.Option key={k} value={k}>
              <Badge
                color={TRANG_THAI_CONFIG[k].color === 'default' ? '#d9d9d9' : TRANG_THAI_CONFIG[k].color}
                text={TRANG_THAI_CONFIG[k].label}
              />
            </Select.Option>
          ))}
        </Select>
      ),
    },
    {
      title: '',
      key: 'action',
      width: 50,
      render: (_, record) => (
        <Button type="text" icon={<EditOutlined />} onClick={() => moCuaSua(record)} />
      ),
    },
  ];

  if (!nguoiDungHienTai) {
    history.push('/quan-ly-cong-viec/dang-nhap');
    return null;
  }

  return (
    <div style={{ padding: 24, maxWidth: 1000, margin: '0 auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
        <div>
          <Title level={3} style={{ margin: 0 }}>👤 Công việc của tôi</Title>
          <Text type="secondary">
            Xin chào, <Text strong>{nguoiDungHienTai}</Text>!
          </Text>
        </div>
        <Button icon={<LogoutOutlined />} onClick={handleDangXuat}>Đăng xuất</Button>
      </div>

      {/* Thẻ thống kê nhanh */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 24, flexWrap: 'wrap' }}>
        {[
          { label: 'Tổng công việc', value: thongKe.tongSo, color: '#1677ff' },
          { label: 'Chưa làm', value: thongKe.chuaLam, color: '#8c8c8c' },
          { label: 'Đang làm', value: thongKe.dangLam, color: '#1677ff' },
          { label: 'Đã xong', value: thongKe.daXong, color: '#52c41a' },
          { label: 'Quá hạn', value: thongKe.quaHan, color: '#ff4d4f' },
          { label: 'Sắp hết hạn', value: thongKe.sapHetHan, color: '#fa8c16' },
        ].map(item => (
          <Card
            key={item.label}
            size="small"
            style={{
              flex: '1 1 130px',
              textAlign: 'center',
              borderTop: `3px solid ${item.color}`,
            }}
          >
            <div style={{ fontSize: 26, fontWeight: 700, color: item.color, lineHeight: 1.2 }}>
              {item.value}
            </div>
            <Text type="secondary" style={{ fontSize: 12 }}>{item.label}</Text>
          </Card>
        ))}
      </div>

      {/* Bảng công việc */}
      <Card
        title={`Danh sách (${cvHienThi.length})`}
        extra={
          <Select
            value={filterTrangThai}
            onChange={setFilterTrangThai}
            style={{ width: 160 }}
          >
            <Select.Option value="TatCa">Tất cả trạng thái</Select.Option>
            {(Object.keys(TRANG_THAI_CONFIG) as TrangThaiCongViec[]).map(k => (
              <Select.Option key={k} value={k}>{TRANG_THAI_CONFIG[k].label}</Select.Option>
            ))}
          </Select>
        }
      >
        {cvHienThi.length === 0 ? (
          <Empty
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description={
              cvCuaToi.length === 0
                ? 'Bạn chưa có công việc nào được phân công'
                : 'Không có công việc nào ở trạng thái này'
            }
          />
        ) : (
          <Table
            dataSource={cvHienThi}
            columns={columns}
            rowKey="_id"
            pagination={{ pageSize: 10, hideOnSinglePage: true }}
            size="middle"
            rowClassName={record =>
              record.trangThai !== 'DaXong' && kiemTraQuaHan(record.thoiHan)
                ? 'row-qua-han'
                : ''
            }
          />
        )}
      </Card>

      {/* Modal sửa */}
      <Modal
        title={<><EditOutlined /> Cập nhật công việc</>}
        open={modalSua}
        onOk={handleSua}
        onCancel={() => setModalSua(false)}
        okText="Lưu"
        cancelText="Hủy"
        width={520}
        destroyOnClose
      >
        <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
          <Form.Item
            name="tenCongViec"
            label="Tên công việc"
            rules={[{ required: true, message: 'Vui lòng nhập tên công việc!' }]}
          >
            <Input />
          </Form.Item>
          <Form.Item name="moTa" label="Mô tả">
            <TextArea rows={3} />
          </Form.Item>
          <Form.Item
            name="thoiHan"
            label="Hạn chót"
            rules={[{ required: true, message: 'Vui lòng chọn ngày!' }]}
          >
            <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" />
          </Form.Item>
          <Form.Item name="mucDoUuTien" label="Mức độ ưu tiên">
            <Select>
              {(Object.keys(MUC_DO_CONFIG) as MucDoUuTien[]).map(k => (
                <Select.Option key={k} value={k}>
                  <Tag color={MUC_DO_CONFIG[k].color}>{MUC_DO_CONFIG[k].label}</Tag>
                </Select.Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item name="trangThai" label="Trạng thái">
            <Select>
              {(Object.keys(TRANG_THAI_CONFIG) as TrangThaiCongViec[]).map(k => (
                <Select.Option key={k} value={k}>{TRANG_THAI_CONFIG[k].label}</Select.Option>
              ))}
            </Select>
          </Form.Item>
        </Form>
      </Modal>

      <style>{`.row-qua-han td { background: #fff2f0 !important; }`}</style>
    </div>
  );
};

export default CongViecCuaToiPage;