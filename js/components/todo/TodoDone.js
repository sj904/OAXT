// 已办事项组件

const TodoDone = {
    setup() {
        const doneTodos = ref([]);
        const searchKeyword = ref('');

        const loadDoneTodos = () => {
            doneTodos.value = Store.get(Store.keys.TODO_DONE) || [];
        };

        const filteredTodos = computed(() => {
            if (!searchKeyword.value) return doneTodos.value;

            const keyword = searchKeyword.value.toLowerCase();
            return doneTodos.value.filter(t => 
                t.title.toLowerCase().includes(keyword) ||
                t.description.toLowerCase().includes(keyword)
            );
        });

        const viewDetail = (todo) => {
            alert(`标题：${todo.title}\n\n描述：${todo.description || '无'}\n\n优先级：${utils.getPriorityText(todo.priority)}\n\n完成时间：${todo.completeTime}\n\n处理人：${todo.handler}`);
        };

        const restoreTodo = (todo) => {
            if (!confirm('确定要将此事项还原为待办吗？')) return;

            // 从已办列表移除
            let doneList = Store.get(Store.keys.TODO_DONE) || [];
            doneList = doneList.filter(t => t.id !== todo.id);
            Store.set(Store.keys.TODO_DONE, doneList);

            // 添加到待办列表
            const pendingTodo = {
                ...todo,
                status: 'pending'
            };
            delete pendingTodo.completeTime;
            delete pendingTodo.handler;

            const todosList = Store.get(Store.keys.TODO_LIST) || [];
            todosList.unshift(pendingTodo);
            Store.set(Store.keys.TODO_LIST, todosList);

            loadDoneTodos();
            utils.showToast('已还原为待办事项');
        };

        const deleteTodo = (todo) => {
            if (!confirm('确定要删除这个已办事项吗？')) return;

            let doneList = Store.get(Store.keys.TODO_DONE) || [];
            doneList = doneList.filter(t => t.id !== todo.id);
            Store.set(Store.keys.TODO_DONE, doneList);

            loadDoneTodos();
            utils.showToast('删除成功');
        };

        onMounted(() => {
            loadDoneTodos();
        });

        return {
            doneTodos,
            filteredTodos,
            searchKeyword,
            viewDetail,
            restoreTodo,
            deleteTodo,
            utils
        };
    },
    template: `
        <div>
            <!-- 页面标题 -->
            <div class="d-flex justify-content-between align-items-center mb-4">
                <h4>
                    <i class="bi bi-check2-circle me-2"></i>已办事项
                </h4>
                <span class="text-muted">共 {{ filteredTodos.length }} 条记录</span>
            </div>

            <!-- 搜索 -->
            <div class="card mb-4">
                <div class="card-body">
                    <div class="search-box">
                        <i class="bi bi-search"></i>
                        <input type="text" class="form-control" 
                               placeholder="搜索已办事项..."
                               v-model="searchKeyword">
                    </div>
                </div>
            </div>

            <!-- 已办列表 -->
            <div class="card">
                <div class="card-body">
                    <template v-if="filteredTodos.length > 0">
                        <div class="table-responsive">
                            <table class="table table-hover">
                                <thead>
                                    <tr>
                                        <th>事项标题</th>
                                        <th>优先级</th>
                                        <th>创建时间</th>
                                        <th>完成时间</th>
                                        <th>处理人</th>
                                        <th>操作</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr v-for="todo in filteredTodos" :key="todo.id">
                                        <td>
                                            <div class="fw-medium">{{ todo.title }}</div>
                                            <small class="text-muted" v-if="todo.description">
                                                {{ todo.description.substring(0, 50) }}{{ todo.description.length > 50 ? '...' : '' }}
                                            </small>
                                        </td>
                                        <td>
                                            <span class="badge" 
                                                  :class="'bg-' + utils.getPriorityColor(todo.priority)">
                                                {{ utils.getPriorityText(todo.priority) }}
                                            </span>
                                        </td>
                                        <td class="text-muted small">
                                            {{ todo.createTime }}
                                        </td>
                                        <td class="text-muted small">
                                            {{ todo.completeTime }}
                                        </td>
                                        <td>
                                            {{ todo.handler }}
                                        </td>
                                        <td>
                                            <button class="btn btn-sm btn-outline-primary me-1"
                                                    @click="viewDetail(todo)"
                                                    title="查看详情">
                                                <i class="bi bi-eye"></i>
                                            </button>
                                            <button class="btn btn-sm btn-outline-warning me-1"
                                                    @click="restoreTodo(todo)"
                                                    title="还原为待办">
                                                <i class="bi bi-arrow-counterclockwise"></i>
                                            </button>
                                            <button class="btn btn-sm btn-outline-danger"
                                                    @click="deleteTodo(todo)"
                                                    title="删除">
                                                <i class="bi bi-trash"></i>
                                            </button>
                                        </td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </template>
                    <template v-else>
                        <div class="empty-state">
                            <i class="bi bi-archive"></i>
                            <h5>暂无已办事项</h5>
                            <p>您还没有完成任何待办事项</p>
                            <a href="#/todo/pending" class="btn btn-primary mt-3">
                                <i class="bi bi-list-check me-1"></i>查看待办
                            </a>
                        </div>
                    </template>
                </div>
            </div>
        </div>
    `
};

// 注册组件
app.component('TodoDone', TodoDone);
