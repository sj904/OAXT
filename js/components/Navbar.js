// 顶部导航栏组件

const Navbar = {
    setup() {
        const userInfo = ref({});
        const currentTime = ref('');

        const loadUserInfo = () => {
            userInfo.value = Store.get(Store.keys.USER_INFO) || {};
        };

        const updateTime = () => {
            const now = new Date();
            const year = now.getFullYear();
            const month = String(now.getMonth() + 1).padStart(2, '0');
            const day = String(now.getDate()).padStart(2, '0');
            const hours = String(now.getHours()).padStart(2, '0');
            const minutes = String(now.getMinutes()).padStart(2, '0');
            const seconds = String(now.getSeconds()).padStart(2, '0');
            const weekDays = ['日', '一', '二', '三', '四', '五', '六'];
            const weekDay = weekDays[now.getDay()];
            currentTime.value = `${year}年${month}月${day}日 星期${weekDay} ${hours}:${minutes}:${seconds}`;
        };

        const logout = () => {
            if (confirm('确定要退出登录吗？')) {
                location.reload();
            }
        };

        onMounted(() => {
            loadUserInfo();
            updateTime();
            setInterval(updateTime, 1000);
        });

        return {
            userInfo,
            currentTime,
            logout
        };
    },
    template: `
        <nav class="navbar navbar-expand-lg navbar-top">
            <div class="container-fluid">
                <span class="navbar-brand">
                    <i class="bi bi-display me-2"></i>
                    OA办公系统
                </span>
                <div class="d-flex align-items-center">
                    <span class="text-muted me-3">
                        <i class="bi bi-clock me-1"></i>
                        {{ currentTime }}
                    </span>
                    <div class="dropdown">
                        <a class="nav-link dropdown-toggle user-info" href="#" role="button" data-bs-toggle="dropdown">
                            <img :src="userInfo.avatar || 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=default%20user%20avatar&image_size=square'" 
                                 :alt="userInfo.name" class="rounded-circle">
                            <span class="d-none d-sm-inline">{{ userInfo.name || '用户' }}</span>
                        </a>
                        <ul class="dropdown-menu dropdown-menu-end">
                            <li>
                                <a class="dropdown-item" href="#/personal/info">
                                    <i class="bi bi-person me-2"></i>个人信息
                                </a>
                            </li>
                            <li>
                                <a class="dropdown-item" href="#/personal/settings">
                                    <i class="bi bi-gear me-2"></i>设置
                                </a>
                            </li>
                            <li><hr class="dropdown-divider"></li>
                            <li>
                                <a class="dropdown-item" href="#" @click.prevent="logout">
                                    <i class="bi bi-box-arrow-right me-2"></i>退出登录
                                </a>
                            </li>
                        </ul>
                    </div>
                </div>
            </div>
        </nav>
    `
};

// 注册组件
app.component('Navbar', Navbar);
