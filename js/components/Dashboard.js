// 工作台组件

const Dashboard = {
    setup() {
        const stats = reactive({
            pendingTodos: 0,
            completedTodos: 0,
            upcomingSchedules: 0,
            unreadNotifications: 0
        });

        const recentTodos = ref([]);
        const upcomingSchedules = ref([]);
        const recentProcesses = ref([]);

        const loadStats = () => {
            const todos = Store.get(Store.keys.TODO_LIST) || [];
            const doneTodos = Store.get(Store.keys.TODO_DONE) || [];
            const schedules = Store.get(Store.keys.SCHEDULE_LIST) || [];

            stats.pendingTodos = todos.length;
            stats.completedTodos = doneTodos.length;

            // 统计即将到来的日程（未来3天内）
            const today = new Date();
            const threeDaysLater = new Date(today);
            threeDaysLater.setDate(threeDaysLater.getDate() + 3);

            stats.upcomingSchedules = schedules.filter(s => {
                const scheduleDate = new Date(s.date);
                return scheduleDate >= today && scheduleDate <= threeDaysLater;
            }).length;

            stats.unreadNotifications = 3;
        };

        const loadRecentData = () => {
            const todos = Store.get(Store.keys.TODO_LIST) || [];
            const schedules = Store.get(Store.keys.SCHEDULE_LIST) || [];
            const processes = Store.get(Store.keys.PROCESS_LIST) || [];

            recentTodos.value = todos.slice(0, 5);
            upcomingSchedules.value = schedules.slice(0, 4);
            recentProcesses.value = processes.slice(0, 3);
        };

        const formatDate = (dateStr) => {
            return utils.formatDate(dateStr, 'MM-DD HH:mm');
        };

        const getPriorityBadge = (priority) => {
            const color = utils.getPriorityColor(priority);
            const text = utils.getPriorityText(priority);
            return { color, text };
        };

        onMounted(() => {
            loadStats();
            loadRecentData();
        });

        return {
            stats,
            recentTodos,
            upcomingSchedules,
            recentProcesses,
            formatDate,
            getPriorityBadge
        };
    },
    template: `
        <div>
            <!-- 欢迎卡片 -->
            <div class="card mb-4">
                <div class="card-body">
                    <div class="d-flex align-items-center">
                        <div class="flex-grow-1">
                            <h4 class="mb-1">欢迎回来，管理员！</h4>
                            <p class="text-muted mb-0">今天是美好的一天，祝您工作顺利！</p>
                        </div>
                        <div class="ms-3">
                            <img src="https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=professional%20male%20system%20administrator%20portrait%20headshot&image_size=square" 
                                 alt="User" 
                                 class="rounded-circle" 
                                 style="width: 80px; height: 80px;">
                        </div>
                    </div>
                </div>
            </div>

            <!-- 统计卡片 -->
            <div class="row mb-4">
                <div class="col-md-3 col-sm-6 mb-3">
                    <div class="stat-card d-flex align-items-center">
                        <div class="flex-grow-1">
                            <div class="stat-value">{{ stats.pendingTodos }}</div>
                            <div class="stat-label">待办事项</div>
                        </div>
                        <i class="bi bi-list-check stat-icon"></i>
                    </div>
                </div>
                <div class="col-md-3 col-sm-6 mb-3">
                    <div class="stat-card stat-card-2 d-flex align-items-center">
                        <div class="flex-grow-1">
                            <div class="stat-value">{{ stats.completedTodos }}</div>
                            <div class="stat-label">已办事项</div>
                        </div>
                        <i class="bi bi-check2-circle stat-icon"></i>
                    </div>
                </div>
                <div class="col-md-3 col-sm-6 mb-3">
                    <div class="stat-card stat-card-3 d-flex align-items-center">
                        <div class="flex-grow-1">
                            <div class="stat-value">{{ stats.upcomingSchedules }}</div>
                            <div class="stat-label">近期日程</div>
                        </div>
                        <i class="bi bi-calendar3 stat-icon"></i>
                    </div>
                </div>
                <div class="col-md-3 col-sm-6 mb-3">
                    <div class="stat-card stat-card-4 d-flex align-items-center">
                        <div class="flex-grow-1">
                            <div class="stat-value">{{ stats.unreadNotifications }}</div>
                            <div class="stat-label">未读通知</div>
                        </div>
                        <i class="bi bi-bell stat-icon"></i>
                    </div>
                </div>
            </div>

            <!-- 内容区域 -->
            <div class="row">
                <!-- 待办事项 -->
                <div class="col-md-6">
                    <div class="card">
                        <div class="card-header d-flex justify-content-between align-items-center">
                            <span>
                                <i class="bi bi-list-check me-2"></i>待办事项
                            </span>
                            <a href="#/todo/pending" class="btn btn-sm btn-outline-primary">
                                查看全部
                            </a>
                        </div>
                        <div class="card-body">
                            <template v-if="recentTodos.length > 0">
                                <div class="list-group list-group-flush">
                                    <div class="list-group-item d-flex align-items-center" 
                                         v-for="todo in recentTodos" :key="todo.id">
                                        <input type="checkbox" class="form-check-input me-3">
                                        <div class="flex-grow-1">
                                            <div class="fw-medium">{{ todo.title }}</div>
                                            <small class="text-muted">{{ formatDate(todo.deadline) }}</small>
                                        </div>
                                        <span class="badge" 
                                              :class="'bg-' + getPriorityBadge(todo.priority).color">
                                            {{ getPriorityBadge(todo.priority).text }}
                                        </span>
                                    </div>
                                </div>
                            </template>
                            <template v-else>
                                <div class="empty-state">
                                    <i class="bi bi-inbox"></i>
                                    <h5>暂无待办事项</h5>
                                    <p>您今天的工作都已完成！</p>
                                </div>
                            </template>
                        </div>
                    </div>
                </div>

                <!-- 日程安排 -->
                <div class="col-md-6">
                    <div class="card">
                        <div class="card-header d-flex justify-content-between align-items-center">
                            <span>
                                <i class="bi bi-calendar3 me-2"></i>近期日程
                            </span>
                            <a href="#/schedule" class="btn btn-sm btn-outline-primary">
                                查看全部
                            </a>
                        </div>
                        <div class="card-body">
                            <template v-if="upcomingSchedules.length > 0">
                                <div class="list-group list-group-flush">
                                    <div class="list-group-item" 
                                         v-for="schedule in upcomingSchedules" :key="schedule.id">
                                        <div class="d-flex align-items-start">
                                            <div class="me-3 bg-primary text-white rounded p-2 text-center" 
                                                 style="min-width: 60px;">
                                                <div class="small">{{ schedule.date.split('-')[1] }}月</div>
                                                <div class="fw-bold">{{ schedule.date.split('-')[2] }}</div>
                                            </div>
                                            <div class="flex-grow-1">
                                                <div class="fw-medium">{{ schedule.title }}</div>
                                                <small class="text-muted">
                                                    <i class="bi bi-clock me-1"></i>
                                                    {{ schedule.startTime }} - {{ schedule.endTime }}
                                                </small>
                                                <br>
                                                <small class="text-muted">
                                                    <i class="bi bi-geo-alt me-1"></i>
                                                    {{ schedule.location }}
                                                </small>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </template>
                            <template v-else>
                                <div class="empty-state">
                                    <i class="bi bi-calendar-x"></i>
                                    <h5>暂无日程安排</h5>
                                    <p>添加新日程开始规划您的工作</p>
                                </div>
                            </template>
                        </div>
                    </div>
                </div>
            </div>

            <!-- 流程管理 -->
            <div class="row mt-4">
                <div class="col-md-12">
                    <div class="card">
                        <div class="card-header d-flex justify-content-between align-items-center">
                            <span>
                                <i class="bi bi-diagram-3 me-2"></i>流程管理
                            </span>
                            <a href="#/process" class="btn btn-sm btn-outline-primary">
                                查看全部
                            </a>
                        </div>
                        <div class="card-body">
                            <template v-if="recentProcesses.length > 0">
                                <div class="table-responsive">
                                    <table class="table table-hover">
                                        <thead>
                                            <tr>
                                                <th>流程名称</th>
                                                <th>描述</th>
                                                <th>创建人</th>
                                                <th>创建时间</th>
                                                <th>状态</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            <tr v-for="process in recentProcesses" :key="process.id">
                                                <td class="fw-medium">{{ process.title }}</td>
                                                <td>{{ process.description }}</td>
                                                <td>{{ process.creator }}</td>
                                                <td>{{ formatDate(process.createTime) }}</td>
                                                <td>
                                                    <span class="badge" 
                                                          :class="utils.getStatusBadgeClass(process.status)">
                                                        {{ utils.getStatusText(process.status) }}
                                                    </span>
                                                </td>
                                            </tr>
                                        </tbody>
                                    </table>
                                </div>
                            </template>
                            <template v-else>
                                <div class="empty-state">
                                    <i class="bi bi-diagram-3"></i>
                                    <h5>暂无流程</h5>
                                    <p>创建新流程开始管理您的工作</p>
                                </div>
                            </template>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `
};

// 注册组件
app.component('Dashboard', Dashboard);
