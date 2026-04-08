import { useState, useEffect } from 'react';

const STORAGE_KEY = 'nguoiDungHienTai';

export default () => {
	const [nguoiDungHienTai, setNguoiDungHienTai] = useState<string | null>(null);

	useEffect(() => {
		const saved = localStorage.getItem(STORAGE_KEY);
		if (saved) {
			setNguoiDungHienTai(saved);
		}
	}, []);

	const dangNhap = (ten: string) => {
		localStorage.setItem(STORAGE_KEY, ten);
		setNguoiDungHienTai(ten);
	};

	const dangXuat = () => {
		localStorage.removeItem(STORAGE_KEY);
		setNguoiDungHienTai(null);
	};

	return { nguoiDungHienTai, dangNhap, dangXuat };
};