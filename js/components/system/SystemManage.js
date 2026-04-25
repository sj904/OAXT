// 系统运维管理组件

const SystemManage = {
    setup() {
        const activeTab = ref('logs');
        const systemLogs = ref([]);
        const searchKeyword = ref('');
        const filterType = ref('all');

        const systemInfo = reactive({
            os: 'Windows 11',
            browser: 'Chrome 123',
            appVersion: '1.0.0',
            apiVersion: '1.0.0',
            database: 'localStorage',
            serverTime: '',
            uptime: '24天15小时32分',
            cpuUsage: '23%',
            memoryUsage: '45%',
            diskUsage: '62%'
        });

        const loadSystemLogs = () => {
            systemLogs.value = Store.get(Store.keys.SYSTEM_LOGS) || [];
        };

        const filteredLogs = computed(() => {
            let result = [...systemLogs.value];

            if (searchKeyword.value) {
                const keyword = searchKeyword.value.toLowerCase();
                result = result.filter(l => 
                    l.action.toLowerCase().includes(keyword) ||
                    l.user.toLowerCase().includes(keyword) ||
                    l.detail.toLowerCase().includes(keyword)
                );
            }

            if (filterType.value !== 'all') {
                result = result.filter(l => l.type === filterType.value);
            }

            return result;
        });

        const updateServerTime = () => {
            systemInfo.serverTime = Store.getCurrentTime();
        };

        const getTypeBadgeClass = (type) => {
            const classes = {
                login: 'bg-primary',
                operation: 'bg-info',
                system: 'bg-secondary',
                error: 'bg-danger'
            };
            return classes[type] || 'bg-secondary';
        };

        const getTypeText = (type) => {
            const texts = {
                login: '登录',
                operation: '操作',
                system: '系统',
                error: '错误'
            };
            return texts[type] || '未知';
        };

        const getStatusBadgeClass = (status) => {
            return status === 'success' ? 'bg-success' : 'bg-danger';
        };

        const clearLogs = () => {
            if (!confirm('确定要清空所有系统日志吗？此操作不可恢复。')) return;

            Store.set(Store.keys.SYSTEM_LOGS, []);
            loadSystemLogs();
            utils.showToast('日志已清空');
        };

        const exportLogs = () => {
            const logs = Store.get(Store.keys.SYSTEM_LOGS) || [];
            const content = JSON.stringify(logs, null, 2);
            const blob = new Blob([content], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `system-logs-${new Date().toISOString().slice(0, 10)}.json`;
            a.click();
            URL.revokeObjectURL(url);
            utils.showToast('日志已导出');
        };

        const clearAllData = () => {
            if (!confirm('警告：此操作将清空所有数据，包括待办事项、日程、知识库、通讯录等！确定要继续吗？')) return;
            if (!confirm('再次确认：清空后数据无法恢复，确定要清空所有数据吗？')) return;

            // 清空所有存储数据
            Object.values(Store.keys).forEach(key => {
                localStorage.removeItem(key);
            });

            // 重新初始化
            Store.init();

            utils.showToast('数据已清空，请刷新页面');
            setTimeout(() => {
                location.reload();
            }, 1500);
        };

        const refreshData = () => {
            loadSystemLogs();
            utils.showToast('数据已刷新');
        };

        const getUsageColor = (usage) => {
            const percent = parseInt(usage);
            if (percent < 50) return 'success';
            if (percent < 80) return 'warning';
            return 'danger';
        };

        onMounted(() => {
            loadSystemLogs();
            updateServerTime();
            setInterval(updateServerTime, 1000);
        });

        return {
            activeTab,
            systemLogs,
            searchKeyword,
            filterType,
            systemInfo,
            filteredLogs,
            getTypeBadgeClass,
            getTypeText,
            getStatusBadgeClass,
            clearLogs,
            exportLogs,
            clearAllData,
            refreshData,
            getUsageColor,
            utils
        };
    },
    template: `
        <div>
            <!-- 页面标题 -->
            <div class="d-flex justify-content-between align-items-center mb-4">
                <h4>
                    <i class="bi bi-gear me-2"></i>系统运维
                </h4>
                <button class="btn btn-outline-primary" @click="refreshData">
                    <i class="bi bi-arrow-clockwise me-1"></i>刷新
                </button>
            </div>

            <!-- 标签页导航 -->
            <ul class="nav nav-tabs mb-4">
                <li class="nav-item">
                    <a class="nav-link" 
                       :class="{ active: activeTab === 'logs' }"
                       href="#"
                       @click.prevent="activeTab = 'logs'">
                        <i class="bi bi-list-ul me-1"></i>系统日志
                    </a>
                </li>
                <li class="nav-item">
                    <a class="nav-link" 
                       :class="{ active: activeTab === 'info' }"
                       href="#"
                       @click.prevent="activeTab = 'info'">
                        <i class="bi bi-info-circle me-1"></i>系统信息
                    </a>
                </li>
                <li class="nav-item">
                    <a class="nav-link" 
                       :class="{ active: activeTab === 'data' }"
                       href="#"
                       @click.prevent="activeTab = 'data'">
                        <i class="bi bi-database me-1"></i>数据管理
                    </a>
                </li>
            </ul>

            <!-- 系统日志 -->
            <div v-show="activeTab === 'logs'">
                <!-- 搜索和过滤 -->
                <div class="card mb-4">
                    <div class="card-body">
                        <div class="row g-3">
                            <div class="col-md-6">
                                <div class="search-box">
                                    <i class="bi bi-search"></i>
                                    <input type="text" class="form-control" 
                                           placeholder="搜索日志..."
                                           v-model="searchKeyword">
                                </div>
                            </div>
                            <div class="col-md-3">
                                <select class="form-select" v-model="filterType">
                                    <option value="all">全部类型</option>
                                    <option value="login">登录</option>
                                    <option value="operation">操作</option>
                                    <option value="system">系统</option>
                                    <option value="error">错误</option>
                                </select>
                            </div>
                            <div class="col-md-3 text-end">
                                <button class="btn btn-sm btn-outline-info me-2" @click="exportLogs">
                                    <i class="bi bi-download me-1"></i>导出
                                </button>
                                <button class="btn btn-sm btn-outline-danger" @click="clearLogs">
                                    <i class="bi bi-trash me-1"></i>清空
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- 日志列表 -->
                <div class="card">
                    <div class="card-body">
                        <template v-if="filteredLogs.length > 0">
                            <div class="table-responsive">
                                <table class="table table-hover">
                                    <thead>
                                        <tr>
                                            <th>类型</th>
                                            <th>用户</th>
                                            <th>操作</th>
                                            <th>详情</th>
                                            <th>时间</th>
                                            <th>状态</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        <tr v-for="log in filteredLogs" :key="log.id">
                                            <td>
                                                <span class="badge" :class="getTypeBadgeClass(log.type)">
                                                    {{ getTypeText(log.type) }}
                                                </span>
                                            </td>
                                            <td>{{ log.user }}</td>
                                            <td>{{ log.action }}</td>
                                            <td class="text-muted small">
                                                {{ log.detail }}
                                            </td>
                                            <td class="text-muted small">
                                                {{ log.time }}
                                            </td>
                                            <td>
                                                <span class="badge" :class="getStatusBadgeClass(log.status)">
                                                    {{ log.status === 'success' ? '成功' : '失败' }}
                                                </span>
                                            </td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                        </template>
                        <template v-else>
                            <div class="empty-state">
                                <i class="bi bi-list-ul"></i>
                                <h5>暂无日志</h5>
                                <p>系统还没有记录任何操作日志</p>
                            </div>
                        </template>
                    </div>
                </div>
            </div>

            <!-- 系统信息 -->
            <div v-show="activeTab === 'info'">
                <div class="row">
                    <!-- 基础信息 -->
                    <div class="col-lg-6 mb-4">
                        <div class="card">
                            <div class="card-header">
                                <i class="bi bi-info-circle me-2"></i>基础信息
                            </div>
                            <div class="card-body">
                                <div class="row mb-3">
                                    <div class="col-sm-4 text-muted">操作系统：</div>
                                    <div class="col-sm-8">{{ systemInfo.os }}</div>
                                </div>
                                <div class="row mb-3">
                                    <div class="col-sm-4 text-muted">浏览器：</div>
                                    <div class="col-sm-8">{{ systemInfo.browser }}</div>
                                </div>
                                <div class="row mb-3">
                                    <div class="col-sm-4 text-muted">应用版本：</div>
                                    <div class="col-sm-8">{{ systemInfo.appVersion }}</div>
                                </div>
                                <div class="row mb-3">
                                    <div class="col-sm-4 text-muted">API版本：</div>
                                    <div class="col-sm-8">{{ systemInfo.apiVersion }}</div>
                                </div>
                                <div class="row mb-3">
                                    <div class="col-sm-4 text-muted">数据存储：</div>
                                    <div class="col-sm-8">{{ systemInfo.database }}</div>
                                </div>
                                <div class="row">
                                    <div class="col-sm-4 text-muted">运行时间：</div>
                                    <div class="col-sm-8">{{ systemInfo.uptime }}</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- 实时状态 -->
                    <div class="col-lg-6 mb-4">
                        <div class="card">
                            <div class="card-header">
                                <i class="bi bi-speedometer2 me-2"></i>实时状态
                            </div>
                            <div class="card-body">
                                <div class="row mb-4">
                                    <div class="col-sm-4 text-muted">服务器时间：</div>
                                    <div class="col-sm-8 fw-medium">{{ systemInfo.serverTime }}</div>
                                </div>

                                <div class="mb-4">
                                    <div class="d-flex justify-content-between mb-1">
                                        <span class="text-muted">CPU使用率</span>
                                        <span :class="'text-' + getUsageColor(systemInfo.cpuUsage)">
                                            {{ systemInfo.cpuUsage }}
                                        </span>
                                    </div>
                                    <div class="progress" style="height: 10px;">
                                        <div class="progress-bar"
                                             :class="'bg-' + getUsageColor(systemInfo.cpuUsage)"
                                             :style="{ width: systemInfo.cpuUsage }"></div>
                                    </div>
                                </div>

                                <div class="mb-4">
                                    <div class="d-flex justify-content-between mb-1">
                                        <span class="text-muted">内存使用率</span>
                                        <span :class="'text-' + getUsageColor(systemInfo.memoryUsage)">
                                            {{ systemInfo.memoryUsage }}
                                        </span>
                                    </div>
                                    <div class="progress" style="height: 10px;">
                                        <div class="progress-bar"
                                             :class="'bg-' + getUsageColor(systemInfo.memoryUsage)"
                                             :style="{ width: systemInfo.memoryUsage }"></div>
                                    </div>
                                </div>

                                <div>
                                    <div class="d-flex justify-content-between mb-1">
                                        <span class="text-muted">磁盘使用率</span>
                                        <span :class="'text-' + getUsageColor(systemInfo.diskUsage)">
                                            {{ systemInfo.diskUsage }}
                                        </span>
                                    </div>
                                    <div class="progress" style="height: 10px;">
                                        <div class="progress-bar"
                                             :class="'bg-' + getUsageColor(systemInfo.diskUsage)"
                                             :style="{ width: systemInfo.diskUsage }"></div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- 数据管理 -->
            <div v-show="activeTab === 'data'">
                <div class="card">
                    <div class="card-header">
                        <i class="bi bi-database me-2"></i>数据管理
                    </div>
                    <div class="card-body">
                        <div class="row">
                            <div class="col-md-6 mb-4">
                                <div class="card border bg-light">
                                    <div class="card-body text-center">
                                        <i class="bi bi-cloud-arrow-down text-info" 
                                           style="font-size: 48px;"></i>
                                        <h5 class="mt-3">数据导出</h5>
                                        <p class="text-muted small">将所有数据导出为JSON文件</p>
                                        <button class="btn btn-info" @click="exportLogs">
                                            <i class="bi bi-download me-1"></i>导出数据
                                        </button>
                                    </div>
                                </div>
                            </div>
                            <div class="col-md-6 mb-4">
                                <div class="card border bg-light">
                                    <div class="card-body text-center">
                                        <i class="bi bi-arrow-counterclockwise text-warning" 
                                           style="font-size: 48px;"></i>
                                        <h5 class="mt-3">刷新数据</h5>
                                        <p class="text-muted small">刷新页面重新加载所有数据</p>
                                        <button class="btn btn-warning" @click="refreshData">
                                            <i class="bi bi-arrow-clockwise me-1"></i>刷新
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <hr>

                        <div class="alert alert-danger">
                            <h6 class="alert-heading">
                                <i class="bi bi-exclamation-triangle me-2"></i>危险操作
                            </h6>
                            <p class="mb-0">以下操作将永久性删除数据，请谨慎操作！</p>
                        </div>

                        <div class="card border-danger">
                            <div class="card-body text-center">
                                <i class="bi bi-trash text-danger" style="font-size: 48px;"></i>
                                <h5 class="mt-3 text-danger">清空所有数据</h5>
                                <p class="text-muted small">
                                    此操作将清空所有数据，包括待办事项、日程、知识库、通讯录、系统设置等。
                                    <br><strong class="text-danger">此操作不可恢复！</strong>
                                </p>
                                <button class="btn btn-danger" @click="clearAllData">
                                    <i class="bi bi-trash me-1"></i>清空所有数据
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `
};

// 注册组件
app.component('SystemManage', SystemManage);
