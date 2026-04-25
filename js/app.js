// 应用入口文件 - 只创建应用实例，不自动挂载
// 挂载逻辑在 index.html 中所有组件加载完成后执行

const { createApp, ref, reactive, computed, onMounted, watch } = Vue;

// 将 Vue API 暴露到全局，让组件文件可以使用
window.Vue = Vue;
window.ref = ref;
window.reactive = reactive;
window.computed = computed;
window.onMounted = onMounted;
window.watch = watch;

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
        toastDiv.style.cssText = 'position: fixed; top: 20px; right: 20px; z-index: 9999;';
        toastDiv.innerHTML = `
            <div class="toast show" role="alert" style="min-width: 250px;">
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
        document.body.appendChild(toastDiv);

        setTimeout(() => {
            toastDiv.remove();
        }, 3000);
    }
};

// 暴露到全局
window.utils = utils;

// 创建应用实例
const app = createApp({
    setup() {
        const currentRoute = ref(window.location.hash.slice(1) || '/');

        // 路由解析
        const resolveRoute = () => {
            const hash = window.location.hash.slice(1) || '/';
            currentRoute.value = hash;
        };

        // 监听路由变化
        window.addEventListener('hashchange', resolveRoute);

        // 动态获取当前组件 - 使用 window.routes
        const currentComponent = computed(() => {
            if (!window.routes) return 'Dashboard';
            const route = window.routes.find(r => r.path === currentRoute.value);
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

// 全局方法 - 使用 window.Store
app.config.globalProperties.$store = window.Store;
app.config.globalProperties.$utils = utils;

// 暴露 app 到全局，让组件文件可以使用 app.component()
window.app = app;

console.log('✅ 应用实例已创建，Vue API 已暴露到全局');
console.log('📦 等待组件注册完成后挂载...');
