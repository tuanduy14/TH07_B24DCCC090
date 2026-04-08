import { useEffect } from 'react';
import { useModel, history } from 'umi';

/**
 * Route /quan-ly-cong-viec
 * Redirect tự động dựa theo trạng thái đăng nhập
 */
const QuanLyCongViecIndex = () => {
  const { nguoiDungHienTai } = useModel('congviec.auth');

  useEffect(() => {
    if (nguoiDungHienTai) {
      history.replace('/quan-ly-cong-viec/danh-sach');
    } else {
      history.replace('/quan-ly-cong-viec/dang-nhap');
    }
  }, [nguoiDungHienTai]);

  return null;
};

export default QuanLyCongViecIndex;