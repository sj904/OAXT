// 侧边栏组件

const Sidebar = {
    setup() {
        const currentRoute = ref(window.location.hash.slice(1) || '/');
        const expandedMenus = ref(['business', 'personal']);

        const menuItems = [
            {
                id: 'dashboard',
                icon: 'bi-house',
                title: '工作台',
                path: '/',
                children: null
            },
            {
                id: 'business',
                icon: 'bi-briefcase',
                title: '业务管理',
                children: [
                    { icon: 'bi-list-check', title: '待办事项', path: '/todo/pending' },
                    { icon: 'bi-check2-circle', title: '已办事项', path: '/todo/done' },
                    { icon: 'bi-diagram-3', title: '流程管理', path: '/process' },
                    { icon: 'bi-calendar3', title: '日程管理', path: '/schedule' },
                    { icon: 'bi-book', title: '知识库', path: '/knowledge' },
                    { icon: 'bi-people', title: '通讯录', path: '/contact' }
                ]
            },
            {
                id: 'system',
                icon: 'bi-gear',
                title: '系统运维',
                path: '/system',
                children: null
            },
            {
                id: 'personal',
                icon: 'bi-person',
                title: '个人管理',
                children: [
                    { icon: 'bi-person-circle', title: '个人信息', path: '/personal/info' },
                    { icon: 'bi-sliders', title: '基础设置', path: '/personal/settings' }
                ]
            }
        ];

        const isActive = (path) => {
            return currentRoute.value === path;
        };

        const isMenuExpanded = (menuId) => {
            return expandedMenus.value.includes(menuId);
        };

        const toggleMenu = (menuId) => {
            const index = expandedMenus.value.indexOf(menuId);
            if (index > -1) {
                expandedMenus.value.splice(index, 1);
            } else {
                expandedMenus.value.push(menuId);
            }
        };

        const goTo = (path) => {
            window.location.hash = path;
            currentRoute.value = path;
        };

        // 监听路由变化
        window.addEventListener('hashchange', () => {
            currentRoute.value = window.location.hash.slice(1) || '/';
        });

        return {
            menuItems,
            currentRoute,
            expandedMenus,
            isActive,
            isMenuExpanded,
            toggleMenu,
            goTo
        };
    },
    template: `
        <aside class="sidebar">
            <div class="sidebar-header">
                <h3>
                    <i class="bi bi-building me-2"></i>
                    OA办公系统
                </h3>
            </div>
            <nav class="sidebar-menu">
                <ul class="nav flex-column">
                    <li class="nav-item" v-for="menu in menuItems" :key="menu.id">
                        <!-- 无子菜单的菜单项 -->
                        <template v-if="!menu.children">
                            <a class="nav-link" 
                               :class="{ active: isActive(menu.path) }"
                               :href="'#' + menu.path"
                               @click.prevent="goTo(menu.path)">
                                <i :class="menu.icon"></i>
                                {{ menu.title }}
                            </a>
                        </template>
                        
                        <!-- 有子菜单的菜单项 -->
                        <template v-else>
                            <a class="nav-link" 
                               :class="{ collapsed: !isMenuExpanded(menu.id) }"
                               href="#"
                               @click.prevent="toggleMenu(menu.id)">
                                <i :class="menu.icon"></i>
                                {{ menu.title }}
                                <i class="bi bi-chevron-down"></i>
                            </a>
                            <ul class="nav flex-column sub-menu" 
                                v-show="isMenuExpanded(menu.id)">
                                <li class="nav-item" v-for="child in menu.children" :key="child.path">
                                    <a class="nav-link" 
                                       :class="{ active: isActive(child.path) }"
                                       :href="'#' + child.path"
                                       @click.prevent="goTo(child.path)">
                                        <i :class="child.icon"></i>
                                        {{ child.title }}
                                    </a>
                                </li>
                            </ul>
                        </template>
                    </li>
                </ul>
            </nav>
        </aside>
    `
};

// 注册组件
app.component('Sidebar', Sidebar);
