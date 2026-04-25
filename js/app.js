// 应用入口文件

const { createApp, ref, reactive, computed, onMounted, watch } = Vue;

// 创建应用实例
const app = createApp({
    setup() {
        const currentRoute = ref('/');
        const components = {};

        // 注册全局组件
        const registerComponent = (name, component) => {
            components[name] = component;
            app.component(name, component);
        };

        // 路由解析
        const resolveRoute = () => {
            const hash = window.location.hash.slice(1) || '/';
            currentRoute.value = hash;
        };

        // 监听路由变化
        window.addEventListener('hashchange', resolveRoute);
        resolveRoute();

        // 动态获取当前组件
        const currentComponent = computed(() => {
            const route = routes.find(r => r.path === currentRoute.value);
            return route ? route.component : 'Dashboard';
        });

        return {
            currentRoute,
            currentComponent
        };
    },
    template: `
        <div class="app-container">
            <Sidebar />
            <div class="main-content">
                <Navbar />
                <div class="page-content">
                    <component :is="currentComponent" />
                </div>
            </div>
        </div>
    `
});

// 全局方法
app.config.globalProperties.$store = Store;

// 全局工具方法
const utils = {
    formatDate(dateStr, format = 'YYYY-MM-DD') {
        if (!dateStr) return '';
        const date = new Date(dateStr);
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');
        const seconds = String(date.getSeconds()).padStart(2, '0');

        return format
            .replace('YYYY', year)
            .replace('MM', month)
            .replace('DD', day)
            .replace('HH', hours)
            .replace('mm', minutes)
            .replace('ss', seconds);
    },

    getPriorityColor(priority) {
        const colors = {
            high: 'danger',
            medium: 'warning',
            low: 'success'
        };
        return colors[priority] || 'secondary';
    },

    getPriorityText(priority) {
        const texts = {
            high: '高',
            medium: '中',
            low: '低'
        };
        return texts[priority] || '未知';
    },

    getStatusBadgeClass(status) {
        const classes = {
            pending: 'badge-pending',
            processing: 'badge-processing',
            completed: 'badge-completed',
            rejected: 'badge-rejected',
            active: 'badge-processing',
            draft: 'badge-pending'
        };
        return classes[status] || 'badge bg-secondary';
    },

    getStatusText(status) {
        const texts = {
            pending: '待处理',
            processing: '处理中',
            completed: '已完成',
            rejected: '已拒绝',
            active: '启用中',
            draft: '草稿'
        };
        return texts[status] || '未知';
    },

    showToast(message, type = 'success') {
        const toastDiv = document.createElement('div');
        toastDiv.className = `position-fixed top-20 end-20 z-index-3000`;
        toastDiv.innerHTML = `
            <div class="toast show" role="alert">
                <div class="toast-header">
                    <i class="bi ${type === 'success' ? 'bi-check-circle text-success' : 'bi-x-circle text-danger'} me-2"></i>
                    <strong class="me-auto">提示</strong>
                    <button type="button" class="btn-close" data-bs-dismiss="toast"></button>
                </div>
                <div class="toast-body">
                    ${message}
                </div>
            </div>
        `;
        toastDiv.style.top = '20px';
        toastDiv.style.right = '20px';
        toastDiv.style.zIndex = '9999';
        document.body.appendChild(toastDiv);

        setTimeout(() => {
            toastDiv.remove();
        }, 3000);
    }
};

app.config.globalProperties.$utils = utils;
window.utils = utils;

// 等待DOM加载完成后挂载应用
document.addEventListener('DOMContentLoaded', () => {
    // 确保所有组件都已注册
    setTimeout(() => {
        app.mount('#app');
    }, 100);
});
