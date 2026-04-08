// Types cho hệ thống Quản lý Công việc Nhóm

export type MucDoUuTien = 'Thap' | 'TrungBinh' | 'Cao';
export type TrangThaiCongViec = 'ChuaLam' | 'DangLam' | 'DaXong';

// 1. Người dùng
export interface NguoiDung {
	id: string;
	tenNguoiDung: string;
	ngayDangNhap: string;
}

// 2. Công việc
export interface CongViec {
	_id: string;
	tenCongViec: string;
	nguoiDuocGiao: string; // Tên người dùng
	mucDoUuTien: MucDoUuTien;
	thoiHan: string; // YYYY-MM-DD
	trangThai: TrangThaiCongViec;
	moTa?: string;
	ngayTao: string;
	ngayCapNhat?: string;
}

// 3. Thống kê
export interface ThongKeCongViec {
	tongSo: number;
	chuaLam: number;
	dangLam: number;
	daXong: number;
	quaHan: number;
	sapHetHan: number; // Còn < 3 ngày
}

// 4. Filter
export interface FilterCongViec {
	trangThai?: TrangThaiCongViec;
	nguoiDuocGiao?: string;
	tuKhoa?: string;
}

// Config màu sắc
export const MUC_DO_CONFIG = {
	Thap: { label: 'Thấp', color: 'green' },
	TrungBinh: { label: 'Trung bình', color: 'orange' },
	Cao: { label: 'Cao', color: 'red' },
} as const;

export const TRANG_THAI_CONFIG = {
	ChuaLam: { label: 'Chưa làm', color: 'default' },
	DangLam: { label: 'Đang làm', color: 'blue' },
	DaXong: { label: 'Đã xong', color: 'green' },
} as const;

// Helper functions
export const kiemTraQuaHan = (thoiHan: string): boolean => {
	const today = new Date();
	today.setHours(0, 0, 0, 0);
	const deadline = new Date(thoiHan);
	deadline.setHours(0, 0, 0, 0);
	return deadline < today;
};

export const kiemTraSapHetHan = (thoiHan: string): boolean => {
	const today = new Date();
	today.setHours(0, 0, 0, 0);
	const deadline = new Date(thoiHan);
	deadline.setHours(0, 0, 0, 0);
	const diffDays = Math.ceil((deadline.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
	return diffDays >= 0 && diffDays <= 3;
};

export const demSoNgayConLai = (thoiHan: string): number => {
	const today = new Date();
	today.setHours(0, 0, 0, 0);
	const deadline = new Date(thoiHan);
	deadline.setHours(0, 0, 0, 0);
	return Math.ceil((deadline.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
};