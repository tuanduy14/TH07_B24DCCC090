export default [
	{
		path: '/user',
		layout: false,
		routes: [
			{
				path: '/user/login',
				layout: false,
				name: 'login',
				component: './user/Login',
			},
			{
				path: '/user',
				redirect: '/user/login',
			},
		],
	},

	///////////////////////////////////
	// DEFAULT MENU
	{
		path: '/dashboard',
		name: 'Dashboard',
		component: './TrangChu',
		icon: 'HomeOutlined',
	},
	{
		path: '/gioi-thieu',
		name: 'About',
		component: './TienIch/GioiThieu',
		hideInMenu: true,
	},
	{
		path: '/random-user',
		name: 'RandomUser',
		component: './RandomUser',
		icon: 'ArrowsAltOutlined',
	},
	{
  path: '/quan-ly-cong-viec',
  name: 'Quản lý Công việc',
  icon: 'CheckSquareOutlined',
  locale: false,
  routes: [
    {
      path: '/quan-ly-cong-viec',
      redirect: '/quan-ly-cong-viec/dang-nhap',
    },
    {
      path: '/quan-ly-cong-viec/dang-nhap',
      name: 'Đăng nhập',
      locale: false,
      component: './QuanLyCongViec/DangNhap',
      hideInMenu: true,
    },
    {
      path: '/quan-ly-cong-viec/danh-sach',
      name: 'Danh sách công việc',
      locale: false,
      component: './QuanLyCongViec/DanhSach',
    },
    {
      path: '/quan-ly-cong-viec/calendar',
      name: 'Lịch công việc',
      locale: false,
      component: './QuanLyCongViec/Calendar',
    },
  ],
},

	// DANH MUC HE THONG
	// {
	// 	name: 'DanhMuc',
	// 	path: '/danh-muc',
	// 	icon: 'copy',
	// 	routes: [
	// 		{
	// 			name: 'ChucVu',
	// 			path: 'chuc-vu',
	// 			component: './DanhMuc/ChucVu',
	// 		},
	// 	],
	// },

	{
		path: '/notification',
		routes: [
			{
				path: './subscribe',
				exact: true,
				component: './ThongBao/Subscribe',
			},
			{
				path: './check',
				exact: true,
				component: './ThongBao/Check',
			},
			{
				path: './',
				exact: true,
				component: './ThongBao/NotifOneSignal',
			},
		],
		layout: false,
		hideInMenu: true,
	},
	{
		path: '/',
	},
	{
		path: '/403',
		component: './exception/403/403Page',
		layout: false,
	},
	{
		path: '/hold-on',
		component: './exception/DangCapNhat',
		layout: false,
	},
	{
		component: './exception/404',
	},
];
