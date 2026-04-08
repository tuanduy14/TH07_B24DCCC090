import { useState, useEffect } from 'react';
import type {
  CongViec,
  TrangThaiCongViec,
  FilterCongViec,
  ThongKeCongViec,
} from '../../pages/QuanLyCongViec/types';
import { kiemTraQuaHan, kiemTraSapHetHan } from '../../pages/QuanLyCongViec/types';

const STORAGE_KEY = 'danhSachCongViec';

const taoId = () => `cv_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

const taoNgay = (soNgay: number) => {
  const d = new Date();
  d.setDate(d.getDate() + soNgay);
  return d.toISOString().split('T')[0]; // YYYY-MM-DD
};

const DU_LIEU_MAU: CongViec[] = [
  {
    _id: taoId(),
    tenCongViec: 'Thiết kế giao diện trang chủ',
    nguoiDuocGiao: 'An',
    mucDoUuTien: 'Cao',
    thoiHan: taoNgay(3),
    trangThai: 'DangLam',
    moTa: 'Thiết kế UI/UX theo Figma đã được duyệt',
    ngayTao: new Date().toISOString(),
  },
  {
    _id: taoId(),
    tenCongViec: 'Viết API xác thực người dùng',
    nguoiDuocGiao: 'Bình',
    mucDoUuTien: 'Cao',
    thoiHan: taoNgay(5),
    trangThai: 'ChuaLam',
    moTa: 'Endpoint login, logout, refresh token',
    ngayTao: new Date().toISOString(),
  },
  {
    _id: taoId(),
    tenCongViec: 'Kiểm thử module thanh toán',
    nguoiDuocGiao: 'Chi',
    mucDoUuTien: 'TrungBinh',
    thoiHan: taoNgay(7),
    trangThai: 'ChuaLam',
    moTa: 'Test case luồng VNPay, Momo',
    ngayTao: new Date().toISOString(),
  },
  {
    _id: taoId(),
    tenCongViec: 'Tối ưu truy vấn database',
    nguoiDuocGiao: 'An',
    mucDoUuTien: 'Cao',
    thoiHan: taoNgay(-2),
    trangThai: 'DaXong',
    moTa: 'Thêm index, tối ưu query chậm bảng orders',
    ngayTao: new Date(Date.now() - 5 * 86400000).toISOString(),
    ngayCapNhat: new Date().toISOString(),
  },
  {
    _id: taoId(),
    tenCongViec: 'Viết tài liệu API',
    nguoiDuocGiao: 'Bình',
    mucDoUuTien: 'Thap',
    thoiHan: taoNgay(10),
    trangThai: 'DangLam',
    moTa: 'Swagger docs toàn bộ endpoint v2',
    ngayTao: new Date().toISOString(),
  },
  {
    _id: taoId(),
    tenCongViec: 'Fix lỗi upload ảnh trên mobile',
    nguoiDuocGiao: 'Chi',
    mucDoUuTien: 'Cao',
    thoiHan: taoNgay(1),
    trangThai: 'DangLam',
    moTa: 'Ảnh bị xoay sai chiều trên iOS Safari',
    ngayTao: new Date().toISOString(),
  },
];

export default () => {
  const [danhSachCongViec, setDanhSachCongViec] = useState<CongViec[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        setDanhSachCongViec(JSON.parse(saved));
      } catch {
        _luuStorage(DU_LIEU_MAU);
      }
    } else {
      _luuStorage(DU_LIEU_MAU);
    }
  }, []);

  const _luuStorage = (ds: CongViec[]) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(ds));
    setDanhSachCongViec(ds);
  };

  // ── CRUD ────────────────────────────────────────────────

  const themCongViec = (data: Omit<CongViec, '_id' | 'ngayTao' | 'ngayCapNhat'>) => {
    const cv: CongViec = { ...data, _id: taoId(), ngayTao: new Date().toISOString() };
    _luuStorage([...danhSachCongViec, cv]);
  };

  const suaCongViec = (id: string, data: Partial<Omit<CongViec, '_id' | 'ngayTao'>>) => {
    _luuStorage(
      danhSachCongViec.map(cv =>
        cv._id === id ? { ...cv, ...data, ngayCapNhat: new Date().toISOString() } : cv,
      ),
    );
  };

  const xoaCongViec = (id: string) => {
    _luuStorage(danhSachCongViec.filter(cv => cv._id !== id));
  };

  const capNhatTrangThai = (id: string, trangThai: TrangThaiCongViec) => {
    suaCongViec(id, { trangThai });
  };

  // ── Query helpers ────────────────────────────────────────

  /** Lọc danh sách theo FilterCongViec */
  const locCongViec = (filter: FilterCongViec): CongViec[] =>
    danhSachCongViec.filter(cv => {
      if (filter.trangThai && cv.trangThai !== filter.trangThai) return false;
      if (filter.nguoiDuocGiao && cv.nguoiDuocGiao !== filter.nguoiDuocGiao) return false;
      if (filter.tuKhoa) {
        const kw = filter.tuKhoa.toLowerCase();
        if (
          !cv.tenCongViec.toLowerCase().includes(kw) &&
          !(cv.moTa ?? '').toLowerCase().includes(kw)
        )
          return false;
      }
      return true;
    });

  /** Tính ThongKeCongViec (mặc định toàn bộ, hoặc truyền ds con vào) */
  const tinhThongKe = (ds?: CongViec[]): ThongKeCongViec => {
    const src = ds ?? danhSachCongViec;
    const chuaXong = src.filter(cv => cv.trangThai !== 'DaXong');
    return {
      tongSo: src.length,
      chuaLam: src.filter(cv => cv.trangThai === 'ChuaLam').length,
      dangLam: src.filter(cv => cv.trangThai === 'DangLam').length,
      daXong: src.filter(cv => cv.trangThai === 'DaXong').length,
      quaHan: chuaXong.filter(cv => kiemTraQuaHan(cv.thoiHan)).length,
      sapHetHan: chuaXong.filter(cv => kiemTraSapHetHan(cv.thoiHan)).length,
    };
  };

  /** Danh sách tên người dùng unique hiện có trong dữ liệu */
  const danhSachNguoi: string[] = Array.from(
    new Set(danhSachCongViec.map(cv => cv.nguoiDuocGiao)),
  ).filter(Boolean);

  return {
    danhSachCongViec,
    themCongViec,
    suaCongViec,
    xoaCongViec,
    capNhatTrangThai,
    locCongViec,
    tinhThongKe,
    danhSachNguoi,
  };
};