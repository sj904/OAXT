// 路由配置 - 定义路由和组件的映射关系

const routes = [
    {
        path: '/',
        name: 'Dashboard',
        component: 'Dashboard',
        meta: { title: '工作台', icon: 'bi-house' }
    },
    {
        path: '/todo/pending',
        name: 'TodoPending',
        component: 'TodoList',
        meta: { title: '待办事项', icon: 'bi-list-check' }
    },
    {
        path: '/todo/done',
        name: 'TodoDone',
        component: 'TodoDone',
        meta: { title: '已办事项', icon: 'bi-check2-circle' }
    },
    {
        path: '/process',
        name: 'ProcessList',
        component: 'ProcessList',
        meta: { title: '流程管理', icon: 'bi-diagram-3' }
    },
    {
        path: '/schedule',
        name: 'ScheduleList',
        component: 'ScheduleList',
        meta: { title: '日程管理', icon: 'bi-calendar3' }
    },
    {
        path: '/knowledge',
        name: 'KnowledgeList',
        component: 'KnowledgeList',
        meta: { title: '知识库', icon: 'bi-book' }
    },
    {
        path: '/contact',
        name: 'ContactList',
        component: 'ContactList',
        meta: { title: '通讯录', icon: 'bi-people' }
    },
    {
        path: '/system',
        name: 'SystemManage',
        component: 'SystemManage',
        meta: { title: '系统运维', icon: 'bi-gear' }
    },
    {
        path: '/personal/info',
        name: 'PersonalInfo',
        component: 'PersonalInfo',
        meta: { title: '个人信息', icon: 'bi-person' }
    },
    {
        path: '/personal/settings',
        name: 'BaseSettings',
        component: 'BaseSettings',
        meta: { title: '基础设置', icon: 'bi-sliders' }
    }
];

// 路由导航守卫 - 设置页面标题
const setupRouteGuard = () => {
    const originalHashChange = window.addEventListener.bind(window);
    
    window.addEventListener('hashchange', () => {
        const hash = window.location.hash.slice(1) || '/';
        const route = routes.find(r => r.path === hash);
        if (route && route.meta && route.meta.title) {
            document.title = route.meta.title + ' - OA办公系统';
        } else {
            document.title = 'OA办公系统';
        }
    });

    // 初始化页面标题
    const initialHash = window.location.hash.slice(1) || '/';
    const initialRoute = routes.find(r => r.path === initialHash);
    if (initialRoute && initialRoute.meta && initialRoute.meta.title) {
        document.title = initialRoute.meta.title + ' - OA办公系统';
    }
};

// 立即执行
setupRouteGuard();

// 将 routes 暴露到全局
window.routes = routes;

console.log('路由配置已加载');
