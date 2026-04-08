import React from 'react';
import { Calendar, momentLocalizer } from 'react-big-calendar';
import moment from 'moment';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import { useModel, history } from 'umi';
import { Card, Button } from 'antd';
import { ArrowLeftOutlined } from '@ant-design/icons';

const localizer = momentLocalizer(moment);

const CalendarPage: React.FC = () => {
	// ✅ FIX: lấy đúng tên từ model
	const { danhSachCongViec } = useModel('congviec.congviec');

	// 👉 tránh undefined
	const congViec = danhSachCongViec || [];

	// Convert công việc thành events
	const events = congViec.map(cv => ({
		title: `${cv.tenCongViec} - ${cv.nguoiDuocGiao}`,
		start: new Date(cv.thoiHan),
		end: new Date(cv.thoiHan),
		resource: cv,
	}));

	// Custom màu
	const eventStyleGetter = (event: any) => {
		const cv = event.resource;
		let backgroundColor = '#d9d9d9';

		if (cv.trangThai === 'DaXong') {
			backgroundColor = '#52c41a';
		} else if (cv.trangThai === 'DangLam') {
			backgroundColor = '#1890ff';
		}

		if (cv.mucDoUuTien === 'Cao') {
			backgroundColor = '#ff4d4f';
		}

		return {
			style: {
				backgroundColor,
				borderRadius: '5px',
				opacity: 0.9,
				color: 'white',
				border: '0px',
				display: 'block',
			},
		};
	};

	return (
		<div style={{ padding: 24 }}>
			<Card
				title="📅 Lịch công việc"
				extra={
					<Button
						icon={<ArrowLeftOutlined />}
						onClick={() => history.push('/quan-ly-cong-viec/danh-sach')}
					>
						Quay lại
					</Button>
				}
			>
				<div style={{ height: 600 }}>
					<Calendar
						localizer={localizer}
						events={events}
						startAccessor="start"
						endAccessor="end"
						style={{ height: '100%' }}
						eventPropGetter={eventStyleGetter}
						messages={{
							next: 'Sau',
							previous: 'Trước',
							today: 'Hôm nay',
							month: 'Tháng',
							week: 'Tuần',
							day: 'Ngày',
						}}
					/>
				</div>

				{/* Legend */}
				<div style={{ marginTop: 16, display: 'flex', gap: 16 }}>
					<div>
						<span style={{ width: 16, height: 16, background: '#ff4d4f', display: 'inline-block', marginRight: 8 }} />
						Ưu tiên cao
					</div>
					<div>
						<span style={{ width: 16, height: 16, background: '#1890ff', display: 'inline-block', marginRight: 8 }} />
						Đang làm
					</div>
					<div>
						<span style={{ width: 16, height: 16, background: '#52c41a', display: 'inline-block', marginRight: 8 }} />
						Đã xong
					</div>
					<div>
						<span style={{ width: 16, height: 16, background: '#d9d9d9', display: 'inline-block', marginRight: 8 }} />
						Chưa làm
					</div>
				</div>
			</Card>
		</div>
	);
};

export default CalendarPage;