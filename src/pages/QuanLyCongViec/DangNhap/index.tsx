import React, { useState } from 'react';
import { Card, Input, Button, message } from 'antd';
import { UserOutlined } from '@ant-design/icons';
import { useModel, history } from 'umi';

const DangNhapPage: React.FC = () => {
	const [tenNguoiDung, setTenNguoiDung] = useState('');
	const { dangNhap } = useModel('congviec.auth');

	const handleDangNhap = () => {
		if (!tenNguoiDung.trim()) {
			message.error('Vui lòng nhập tên người dùng!');
			return;
		}
		dangNhap(tenNguoiDung.trim());
		history.push('/quan-ly-cong-viec/danh-sach');
	};

	return (
		<div style={{ 
			display: 'flex', 
			justifyContent: 'center', 
			alignItems: 'center', 
			minHeight: '100vh',
			background: '#f0f2f5'
		}}>
			<Card 
				title="📋 Quản lý Công việc Nhóm" 
				style={{ width: 400 }}
			>
				<div style={{ marginBottom: 16 }}>
					<label style={{ display: 'block', marginBottom: 8 }}>Tên người dùng:</label>
					<Input
						prefix={<UserOutlined />}
						placeholder="Nhập tên của bạn"
						value={tenNguoiDung}
						onChange={e => setTenNguoiDung(e.target.value)}
						onPressEnter={handleDangNhap}
						size="large"
					/>
				</div>
				<Button 
					type="primary" 
					block 
					size="large"
					onClick={handleDangNhap}
				>
					Đăng nhập
				</Button>
			</Card>
		</div>
	);
};

export default DangNhapPage;