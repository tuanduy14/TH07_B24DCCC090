import React, { useState } from 'react';
import {
	Button, Modal, Form, Input, Select, DatePicker,
	Tag, Tooltip, Popconfirm, Card, Row, Col, Badge
} from 'antd';
import {
	PlusOutlined, EditOutlined, DeleteOutlined,
	LogoutOutlined, UserOutlined, CalendarOutlined
} from '@ant-design/icons';
import { useModel, history } from 'umi';
import moment from 'moment';
import type { CongViec, TrangThaiCongViec } from '../types';
import {
	MUC_DO_CONFIG, TRANG_THAI_CONFIG,
	kiemTraQuaHan, kiemTraSapHetHan, demSoNgayConLai
} from '../types';

const DanhSachPage: React.FC = () => {
	const { nguoiDungHienTai, dangXuat } = useModel('congviec.auth');

	// ✅ FIX CHUẨN
	const {
		danhSachCongViec, themCongViec, suaCongViec, xoaCongViec,
		danhSachNguoi
	} = useModel('congviec.congviec');

	const congViec = danhSachCongViec;

	const [modalVisible, setModalVisible] = useState(false);
	const [editingRecord, setEditingRecord] = useState<CongViec | null>(null);
	const [form] = Form.useForm();

	// Filter
	const [filterTrangThai, setFilterTrangThai] = useState<TrangThaiCongViec | undefined>();
	const [filterNguoi, setFilterNguoi] = useState<string | undefined>();
	const [tuKhoa, setTuKhoa] = useState('');

	// Redirect nếu chưa login
	React.useEffect(() => {
		if (!nguoiDungHienTai) {
			history.push('/quan-ly-cong-viec/dang-nhap');
		}
	}, [nguoiDungHienTai]);

	if (!nguoiDungHienTai) return null;

	// Filter công việc
	const congViecFiltered = congViec.filter(cv => {
		if (filterTrangThai && cv.trangThai !== filterTrangThai) return false;
		if (filterNguoi && cv.nguoiDuocGiao !== filterNguoi) return false;
		if (tuKhoa && !cv.tenCongViec.toLowerCase().includes(tuKhoa.toLowerCase())) return false;
		return true;
	});

	const handleOpenModal = (record?: CongViec) => {
		if (record) {
			setEditingRecord(record);
			form.setFieldsValue({
				...record,
				thoiHan: moment(record.thoiHan),
			});
		} else {
			setEditingRecord(null);
			form.resetFields();
			form.setFieldsValue({ nguoiDuocGiao: nguoiDungHienTai });
		}
		setModalVisible(true);
	};

	const handleSubmit = async () => {
		try {
			const values = await form.validateFields();
			const data = {
				...values,
				thoiHan: values.thoiHan.format('YYYY-MM-DD'),
			};

			if (editingRecord) {
				suaCongViec(editingRecord._id, data);
			} else {
				themCongViec(data);
			}

			setModalVisible(false);
			form.resetFields();
		} catch (error) {
			console.error('Validation failed:', error);
		}
	};

	const handleDangXuat = () => {
		dangXuat();
		history.push('/quan-ly-cong-viec/dang-nhap');
	};

	return (
		<div style={{ padding: 24 }}>
			{/* Header */}
			<Card style={{ marginBottom: 16 }}>
				<Row justify="space-between" align="middle">
					<Col>
						<div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
							<UserOutlined style={{ fontSize: 24 }} />
							<div>
								<div style={{ fontWeight: 'bold' }}>
									Xin chào, {nguoiDungHienTai}!
								</div>
								<div style={{ color: '#666', fontSize: 12 }}>
									Bạn có {
										congViec.filter(cv =>
											cv.nguoiDuocGiao === nguoiDungHienTai &&
											cv.trangThai !== 'DaXong'
										).length
									} công việc đang thực hiện
								</div>
							</div>
						</div>
					</Col>
					<Col>
						<Button
							icon={<CalendarOutlined />}
							onClick={() => history.push('/quan-ly-cong-viec/calendar')}
							style={{ marginRight: 8 }}
						>
							Xem Calendar
						</Button>
						<Button danger icon={<LogoutOutlined />} onClick={handleDangXuat}>
							Đăng xuất
						</Button>
					</Col>
				</Row>
			</Card>

			{/* Filter */}
			<Card style={{ marginBottom: 16 }}>
				<Row gutter={16}>
					<Col xs={24} sm={8}>
						<Select
							placeholder="Lọc theo trạng thái"
							allowClear
							style={{ width: '100%' }}
							value={filterTrangThai}
							onChange={setFilterTrangThai}
						>
							{Object.entries(TRANG_THAI_CONFIG).map(([key, config]) => (
								<Select.Option key={key} value={key}>
									{config.label}
								</Select.Option>
							))}
						</Select>
					</Col>

					<Col xs={24} sm={8}>
						<Select
							placeholder="Lọc theo người"
							allowClear
							style={{ width: '100%' }}
							value={filterNguoi}
							onChange={setFilterNguoi}
						>
							{danhSachNguoi.map(nguoi => (
								<Select.Option key={nguoi} value={nguoi}>
									{nguoi}
								</Select.Option>
							))}
						</Select>
					</Col>

					<Col xs={24} sm={8}>
						<Input
							placeholder="Tìm kiếm công việc..."
							allowClear
							value={tuKhoa}
							onChange={e => setTuKhoa(e.target.value)}
						/>
					</Col>
				</Row>
			</Card>

			{/* Add button */}
			<div style={{ marginBottom: 16 }}>
				<Button type="primary" icon={<PlusOutlined />} onClick={() => handleOpenModal()}>
					Thêm công việc
				</Button>
			</div>

			{/* Table */}
			<table style={{ width: '100%', borderCollapse: 'collapse' }}>
				<thead>
					<tr>
						<th>Tên công việc</th>
						<th>Người được giao</th>
						<th>Ưu tiên</th>
						<th>Thời hạn</th>
						<th>Trạng thái</th>
						<th>Thao tác</th>
					</tr>
				</thead>

				<tbody>
					{congViecFiltered.map(cv => {
						const quaHan = kiemTraQuaHan(cv.thoiHan) && cv.trangThai !== 'DaXong';
						const sapHetHan = kiemTraSapHetHan(cv.thoiHan) && cv.trangThai !== 'DaXong';
						const soNgay = demSoNgayConLai(cv.thoiHan);

						return (
							<tr key={cv._id}>
								<td>{cv.tenCongViec}</td>
								<td><Tag>{cv.nguoiDuocGiao}</Tag></td>
								<td><Tag>{MUC_DO_CONFIG[cv.mucDoUuTien].label}</Tag></td>
								<td>
									{moment(cv.thoiHan).format('DD/MM/YYYY')}
									{quaHan && <Tag color="red">Quá hạn</Tag>}
									{sapHetHan && <Tag color="orange">Sắp hết hạn</Tag>}
								</td>
								<td>
									<Badge text={TRANG_THAI_CONFIG[cv.trangThai].label} />
								</td>
								<td>
									<Button onClick={() => handleOpenModal(cv)}>Sửa</Button>
									<Popconfirm title="Xóa?" onConfirm={() => xoaCongViec(cv._id)}>
										<Button danger>Xóa</Button>
									</Popconfirm>
								</td>
							</tr>
						);
					})}
				</tbody>
			</table>

			{/* Modal */}
			<Modal
				open={modalVisible}
				onOk={handleSubmit}
				onCancel={() => setModalVisible(false)}
			>
				<Form form={form} layout="vertical">
					<Form.Item name="tenCongViec" label="Tên" rules={[{ required: true }]}>
						<Input />
					</Form.Item>

					<Form.Item name="nguoiDuocGiao" label="Người">
						<Select>
							{danhSachNguoi.map(n => (
								<Select.Option key={n}>{n}</Select.Option>
							))}
						</Select>
					</Form.Item>

					<Form.Item name="thoiHan" label="Thời hạn">
						<DatePicker />
					</Form.Item>
				</Form>
			</Modal>
		</div>
	);
};

export default DanhSachPage;