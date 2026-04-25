// 待办事项组件

const TodoList = {
    setup() {
        const todos = ref([]);
        const searchKeyword = ref('');
        const filterPriority = ref('all');
        const showAddModal = ref(false);

        const newTodo = reactive({
            title: '',
            description: '',
            priority: 'medium',
            deadline: ''
        });

        const loadTodos = () => {
            todos.value = Store.get(Store.keys.TODO_LIST) || [];
        };

        const filteredTodos = computed(() => {
            let result = [...todos.value];

            // 搜索过滤
            if (searchKeyword.value) {
                const keyword = searchKeyword.value.toLowerCase();
                result = result.filter(t => 
                    t.title.toLowerCase().includes(keyword) ||
                    t.description.toLowerCase().includes(keyword)
                );
            }

            // 优先级过滤
            if (filterPriority.value !== 'all') {
                result = result.filter(t => t.priority === filterPriority.value);
            }

            return result;
        });

        const openAddModal = () => {
            showAddModal.value = true;
            // 重置表单
            Object.assign(newTodo, {
                title: '',
                description: '',
                priority: 'medium',
                deadline: ''
            });
        };

        const closeAddModal = () => {
            showAddModal.value = false;
        };

        const addTodo = () => {
            if (!newTodo.title.trim()) {
                utils.showToast('请输入事项标题', 'error');
                return;
            }

            const todo = {
                id: Store.generateId(),
                title: newTodo.title,
                description: newTodo.description,
                priority: newTodo.priority,
                status: 'pending',
                createTime: Store.getCurrentTime(),
                deadline: newTodo.deadline,
                creator: '当前用户'
            };

            const todosList = Store.get(Store.keys.TODO_LIST) || [];
            todosList.unshift(todo);
            Store.set(Store.keys.TODO_LIST, todosList);

            loadTodos();
            closeAddModal();
            utils.showToast('添加成功');
        };

        const completeTodo = (todo) => {
            if (!confirm('确定要标记为已完成吗？')) return;

            // 从待办列表移除
            let todosList = Store.get(Store.keys.TODO_LIST) || [];
            todosList = todosList.filter(t => t.id !== todo.id);
            Store.set(Store.keys.TODO_LIST, todosList);

            // 添加到已办列表
            const doneTodo = {
                ...todo,
                status: 'completed',
                completeTime: Store.getCurrentTime(),
                handler: '当前用户'
            };

            const doneList = Store.get(Store.keys.TODO_DONE) || [];
            doneList.unshift(doneTodo);
            Store.set(Store.keys.TODO_DONE, doneList);

            loadTodos();
            utils.showToast('已标记为完成');
        };

        const deleteTodo = (todo) => {
            if (!confirm('确定要删除这个待办事项吗？')) return;

            let todosList = Store.get(Store.keys.TODO_LIST) || [];
            todosList = todosList.filter(t => t.id !== todo.id);
            Store.set(Store.keys.TODO_LIST, todosList);

            loadTodos();
            utils.showToast('删除成功');
        };

        const viewDetail = (todo) => {
            // 可以在这里显示详情模态框
            alert(`标题：${todo.title}\n\n描述：${todo.description || '无'}\n\n优先级：${utils.getPriorityText(todo.priority)}\n\n截止时间：${todo.deadline || '无'}\n\n创建时间：${todo.createTime}`);
        };

        onMounted(() => {
            loadTodos();
        });

        return {
            todos,
            filteredTodos,
            searchKeyword,
            filterPriority,
            showAddModal,
            newTodo,
            openAddModal,
            closeAddModal,
            addTodo,
            completeTodo,
            deleteTodo,
            viewDetail,
            utils
        };
    },
    template: `
        <div>
            <!-- 页面标题 -->
            <div class="d-flex justify-content-between align-items-center mb-4">
                <h4>
                    <i class="bi bi-list-check me-2"></i>待办事项
                </h4>
                <button class="btn btn-primary" @click="openAddModal">
                    <i class="bi bi-plus-lg me-1"></i>新建待办
                </button>
            </div>

            <!-- 搜索和过滤 -->
            <div class="card mb-4">
                <div class="card-body">
                    <div class="row g-3">
                        <div class="col-md-6">
                            <div class="search-box">
                                <i class="bi bi-search"></i>
                                <input type="text" class="form-control" 
                                       placeholder="搜索待办事项..."
                                       v-model="searchKeyword">
                            </div>
                        </div>
                        <div class="col-md-3">
                            <select class="form-select" v-model="filterPriority">
                                <option value="all">全部优先级</option>
                                <option value="high">高优先级</option>
                                <option value="medium">中优先级</option>
                                <option value="low">低优先级</option>
                            </select>
                        </div>
                        <div class="col-md-3 text-end">
                            <span class="text-muted">共 {{ filteredTodos.length }} 条记录</span>
                        </div>
                    </div>
                </div>
            </div>

            <!-- 待办列表 -->
            <div class="card">
                <div class="card-body">
                    <template v-if="filteredTodos.length > 0">
                        <div class="list-group">
                            <div class="list-group-item" 
                                 v-for="todo in filteredTodos" :key="todo.id">
                                <div class="d-flex align-items-center">
                                    <div class="form-check me-3">
                                        <input type="checkbox" class="form-check-input"
                                               @change="completeTodo(todo)">
                                    </div>
                                    <div class="flex-grow-1">
                                        <div class="d-flex align-items-center mb-1">
                                            <h6 class="mb-0 me-2">{{ todo.title }}</h6>
                                            <span class="badge" 
                                                  :class="'bg-' + utils.getPriorityColor(todo.priority)">
                                                {{ utils.getPriorityText(todo.priority) }}
                                            </span>
                                        </div>
                                        <p class="mb-1 text-muted small" v-if="todo.description">
                                            {{ todo.description }}
                                        </p>
                                        <div class="small text-muted">
                                            <i class="bi bi-clock me-1"></i>
                                            截止时间：{{ todo.deadline || '无' }}
                                            <span class="mx-2">|</span>
                                            <i class="bi bi-person me-1"></i>
                                            创建人：{{ todo.creator }}
                                        </div>
                                    </div>
                                    <div class="ms-3">
                                        <button class="btn btn-sm btn-outline-primary me-1"
                                                @click="viewDetail(todo)">
                                            <i class="bi bi-eye"></i>
                                        </button>
                                        <button class="btn btn-sm btn-outline-danger"
                                                @click="deleteTodo(todo)">
                                            <i class="bi bi-trash"></i>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </template>
                    <template v-else>
                        <div class="empty-state">
                            <i class="bi bi-inbox"></i>
                            <h5>暂无待办事项</h5>
                            <p>点击"新建待办"按钮添加新的待办事项</p>
                            <button class="btn btn-primary mt-3" @click="openAddModal">
                                <i class="bi bi-plus-lg me-1"></i>新建待办
                            </button>
                        </div>
                    </template>
                </div>
            </div>

            <!-- 新建待办模态框 -->
            <div class="modal fade" 
                 :class="{ show: showAddModal }"
                 :style="{ display: showAddModal ? 'block' : 'none' }"
                 tabindex="-1" role="dialog">
                <div class="modal-dialog modal-dialog-centered" role="document">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title">
                                <i class="bi bi-plus-lg me-2"></i>新建待办事项
                            </h5>
                            <button type="button" class="btn-close" @click="closeAddModal"></button>
                        </div>
                        <div class="modal-body">
                            <form @submit.prevent="addTodo">
                                <div class="mb-3">
                                    <label class="form-label">事项标题 <span class="text-danger">*</span></label>
                                    <input type="text" class="form-control" 
                                           v-model="newTodo.title"
                                           placeholder="请输入事项标题">
                                </div>
                                <div class="mb-3">
                                    <label class="form-label">事项描述</label>
                                    <textarea class="form-control" rows="3"
                                              v-model="newTodo.description"
                                              placeholder="请输入事项描述"></textarea>
                                </div>
                                <div class="row">
                                    <div class="col-md-6 mb-3">
                                        <label class="form-label">优先级</label>
                                        <select class="form-select" v-model="newTodo.priority">
                                            <option value="high">高优先级</option>
                                            <option value="medium">中优先级</option>
                                            <option value="low">低优先级</option>
                                        </select>
                                    </div>
                                    <div class="col-md-6 mb-3">
                                        <label class="form-label">截止时间</label>
                                        <input type="datetime-local" class="form-control"
                                               v-model="newTodo.deadline">
                                    </div>
                                </div>
                            </form>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary" @click="closeAddModal">
                                取消
                            </button>
                            <button type="button" class="btn btn-primary" @click="addTodo">
                                确定添加
                            </button>
                        </div>
                    </div>
                </div>
            </div>
            <!-- 模态框背景 -->
            <div v-if="showAddModal" class="modal-backdrop fade show"></div>
        </div>
    `
};

// 注册组件
app.component('TodoList', TodoList);
