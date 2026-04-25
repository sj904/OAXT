// 流程管理组件

const ProcessList = {
    setup() {
        const processes = ref([]);
        const searchKeyword = ref('');
        const filterStatus = ref('all');
        const showAddModal = ref(false);
        const showDetailModal = ref(false);
        const selectedProcess = ref(null);

        const newProcess = reactive({
            title: '',
            description: '',
            steps: [{ id: 1, name: '提交申请', order: 1 }]
        });

        const loadProcesses = () => {
            processes.value = Store.get(Store.keys.PROCESS_LIST) || [];
        };

        const filteredProcesses = computed(() => {
            let result = [...processes.value];

            if (searchKeyword.value) {
                const keyword = searchKeyword.value.toLowerCase();
                result = result.filter(p => 
                    p.title.toLowerCase().includes(keyword) ||
                    p.description.toLowerCase().includes(keyword)
                );
            }

            if (filterStatus.value !== 'all') {
                result = result.filter(p => p.status === filterStatus.value);
            }

            return result;
        });

        const openAddModal = () => {
            showAddModal.value = true;
            Object.assign(newProcess, {
                title: '',
                description: '',
                steps: [{ id: Date.now(), name: '提交申请', order: 1 }]
            });
        };

        const closeAddModal = () => {
            showAddModal.value = false;
        };

        const addStep = () => {
            newProcess.steps.push({
                id: Date.now(),
                name: '',
                order: newProcess.steps.length + 1
            });
        };

        const removeStep = (index) => {
            if (newProcess.steps.length > 1) {
                newProcess.steps.splice(index, 1);
                // 重新排序
                newProcess.steps.forEach((step, idx) => {
                    step.order = idx + 1;
                });
            } else {
                utils.showToast('至少需要一个步骤', 'error');
            }
        };

        const addProcess = () => {
            if (!newProcess.title.trim()) {
                utils.showToast('请输入流程名称', 'error');
                return;
            }

            const validSteps = newProcess.steps.filter(s => s.name.trim());
            if (validSteps.length === 0) {
                utils.showToast('请至少添加一个有效步骤', 'error');
                return;
            }

            const process = {
                id: Store.generateId(),
                title: newProcess.title,
                description: newProcess.description,
                creator: '当前用户',
                createTime: Store.getCurrentTime(),
                status: 'draft',
                steps: validSteps.map((s, idx) => ({
                    ...s,
                    order: idx + 1
                }))
            };

            const processList = Store.get(Store.keys.PROCESS_LIST) || [];
            processList.unshift(process);
            Store.set(Store.keys.PROCESS_LIST, processList);

            loadProcesses();
            closeAddModal();
            utils.showToast('流程创建成功');
        };

        const viewDetail = (process) => {
            selectedProcess.value = process;
            showDetailModal.value = true;
        };

        const closeDetailModal = () => {
            showDetailModal.value = false;
            selectedProcess.value = null;
        };

        const activateProcess = (process) => {
            if (!confirm('确定要启用此流程吗？')) return;

            let processList = Store.get(Store.keys.PROCESS_LIST) || [];
            const index = processList.findIndex(p => p.id === process.id);
            if (index > -1) {
                processList[index].status = 'active';
                Store.set(Store.keys.PROCESS_LIST, processList);
                loadProcesses();
                utils.showToast('流程已启用');
            }
        };

        const deactivateProcess = (process) => {
            if (!confirm('确定要停用此流程吗？')) return;

            let processList = Store.get(Store.keys.PROCESS_LIST) || [];
            const index = processList.findIndex(p => p.id === process.id);
            if (index > -1) {
                processList[index].status = 'draft';
                Store.set(Store.keys.PROCESS_LIST, processList);
                loadProcesses();
                utils.showToast('流程已停用');
            }
        };

        const deleteProcess = (process) => {
            if (!confirm('确定要删除此流程吗？此操作不可恢复。')) return;

            let processList = Store.get(Store.keys.PROCESS_LIST) || [];
            processList = processList.filter(p => p.id !== process.id);
            Store.set(Store.keys.PROCESS_LIST, processList);

            loadProcesses();
            utils.showToast('删除成功');
        };

        onMounted(() => {
            loadProcesses();
        });

        return {
            processes,
            filteredProcesses,
            searchKeyword,
            filterStatus,
            showAddModal,
            showDetailModal,
            selectedProcess,
            newProcess,
            openAddModal,
            closeAddModal,
            addStep,
            removeStep,
            addProcess,
            viewDetail,
            closeDetailModal,
            activateProcess,
            deactivateProcess,
            deleteProcess,
            utils
        };
    },
    template: `
        <div>
            <!-- 页面标题 -->
            <div class="d-flex justify-content-between align-items-center mb-4">
                <h4>
                    <i class="bi bi-diagram-3 me-2"></i>流程管理
                </h4>
                <button class="btn btn-primary" @click="openAddModal">
                    <i class="bi bi-plus-lg me-1"></i>新建流程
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
                                       placeholder="搜索流程..."
                                       v-model="searchKeyword">
                            </div>
                        </div>
                        <div class="col-md-3">
                            <select class="form-select" v-model="filterStatus">
                                <option value="all">全部状态</option>
                                <option value="active">启用中</option>
                                <option value="draft">草稿</option>
                            </select>
                        </div>
                        <div class="col-md-3 text-end">
                            <span class="text-muted">共 {{ filteredProcesses.length }} 条记录</span>
                        </div>
                    </div>
                </div>
            </div>

            <!-- 流程列表 -->
            <div class="card">
                <div class="card-body">
                    <template v-if="filteredProcesses.length > 0">
                        <div class="table-responsive">
                            <table class="table table-hover">
                                <thead>
                                    <tr>
                                        <th>流程名称</th>
                                        <th>描述</th>
                                        <th>步骤数</th>
                                        <th>创建人</th>
                                        <th>创建时间</th>
                                        <th>状态</th>
                                        <th>操作</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr v-for="process in filteredProcesses" :key="process.id">
                                        <td class="fw-medium">{{ process.title }}</td>
                                        <td>
                                            {{ process.description || '无' }}
                                        </td>
                                        <td>
                                            <span class="badge bg-info">
                                                {{ process.steps ? process.steps.length : 0 }} 步
                                            </span>
                                        </td>
                                        <td>{{ process.creator }}</td>
                                        <td class="text-muted small">
                                            {{ process.createTime }}
                                        </td>
                                        <td>
                                            <span class="badge" 
                                                  :class="utils.getStatusBadgeClass(process.status)">
                                                {{ utils.getStatusText(process.status) }}
                                            </span>
                                        </td>
                                        <td>
                                            <button class="btn btn-sm btn-outline-primary me-1"
                                                    @click="viewDetail(process)"
                                                    title="查看详情">
                                                <i class="bi bi-eye"></i>
                                            </button>
                                            <template v-if="process.status === 'draft'">
                                                <button class="btn btn-sm btn-outline-success me-1"
                                                        @click="activateProcess(process)"
                                                        title="启用">
                                                    <i class="bi bi-play-circle"></i>
                                                </button>
                                            </template>
                                            <template v-else>
                                                <button class="btn btn-sm btn-outline-warning me-1"
                                                        @click="deactivateProcess(process)"
                                                        title="停用">
                                                    <i class="bi bi-pause-circle"></i>
                                                </button>
                                            </template>
                                            <button class="btn btn-sm btn-outline-danger"
                                                    @click="deleteProcess(process)"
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
                            <i class="bi bi-diagram-3"></i>
                            <h5>暂无流程</h5>
                            <p>点击"新建流程"按钮创建新的审批流程</p>
                            <button class="btn btn-primary mt-3" @click="openAddModal">
                                <i class="bi bi-plus-lg me-1"></i>新建流程
                            </button>
                        </div>
                    </template>
                </div>
            </div>

            <!-- 新建流程模态框 -->
            <div class="modal fade modal-lg" 
                 :class="{ show: showAddModal }"
                 :style="{ display: showAddModal ? 'block' : 'none' }">
                <div class="modal-dialog modal-dialog-centered">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title">
                                <i class="bi bi-plus-lg me-2"></i>新建流程
                            </h5>
                            <button type="button" class="btn-close" @click="closeAddModal"></button>
                        </div>
                        <div class="modal-body">
                            <div class="mb-3">
                                <label class="form-label">流程名称 <span class="text-danger">*</span></label>
                                <input type="text" class="form-control" 
                                       v-model="newProcess.title"
                                       placeholder="请输入流程名称">
                            </div>
                            <div class="mb-3">
                                <label class="form-label">流程描述</label>
                                <textarea class="form-control" rows="2"
                                          v-model="newProcess.description"
                                          placeholder="请输入流程描述"></textarea>
                            </div>
                            <div class="mb-3">
                                <div class="d-flex justify-content-between align-items-center mb-2">
                                    <label class="form-label mb-0">流程步骤</label>
                                    <button type="button" class="btn btn-sm btn-outline-primary"
                                            @click="addStep">
                                        <i class="bi bi-plus me-1"></i>添加步骤
                                    </button>
                                </div>
                                <div v-for="(step, index) in newProcess.steps" :key="step.id"
                                     class="mb-2 p-3 bg-light rounded">
                                    <div class="d-flex align-items-center">
                                        <span class="badge bg-primary me-2">第 {{ index + 1 }} 步</span>
                                        <input type="text" class="form-control me-2"
                                               v-model="step.name"
                                               :placeholder="'步骤 ' + (index + 1) + ' 名称'">
                                        <button type="button" class="btn btn-sm btn-outline-danger"
                                                @click="removeStep(index)"
                                                :disabled="newProcess.steps.length <= 1">
                                            <i class="bi bi-trash"></i>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary" @click="closeAddModal">
                                取消
                            </button>
                            <button type="button" class="btn btn-primary" @click="addProcess">
                                创建流程
                            </button>
                        </div>
                    </div>
                </div>
            </div>
            <div v-if="showAddModal" class="modal-backdrop fade show"></div>

            <!-- 流程详情模态框 -->
            <div class="modal fade modal-lg" 
                 :class="{ show: showDetailModal }"
                 :style="{ display: showDetailModal ? 'block' : 'none' }">
                <div class="modal-dialog modal-dialog-centered">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title">
                                <i class="bi bi-diagram-3 me-2"></i>流程详情
                            </h5>
                            <button type="button" class="btn-close" @click="closeDetailModal"></button>
                        </div>
                        <div class="modal-body" v-if="selectedProcess">
                            <div class="row mb-3">
                                <div class="col-sm-3 text-muted">流程名称：</div>
                                <div class="col-sm-9 fw-medium">{{ selectedProcess.title }}</div>
                            </div>
                            <div class="row mb-3">
                                <div class="col-sm-3 text-muted">流程描述：</div>
                                <div class="col-sm-9">{{ selectedProcess.description || '无' }}</div>
                            </div>
                            <div class="row mb-3">
                                <div class="col-sm-3 text-muted">创建人：</div>
                                <div class="col-sm-9">{{ selectedProcess.creator }}</div>
                            </div>
                            <div class="row mb-3">
                                <div class="col-sm-3 text-muted">创建时间：</div>
                                <div class="col-sm-9">{{ selectedProcess.createTime }}</div>
                            </div>
                            <div class="row mb-3">
                                <div class="col-sm-3 text-muted">状态：</div>
                                <div class="col-sm-9">
                                    <span class="badge" 
                                          :class="utils.getStatusBadgeClass(selectedProcess.status)">
                                        {{ utils.getStatusText(selectedProcess.status) }}
                                    </span>
                                </div>
                            </div>
                            <div class="row">
                                <div class="col-sm-3 text-muted">流程步骤：</div>
                                <div class="col-sm-9">
                                    <div v-if="selectedProcess.steps && selectedProcess.steps.length > 0">
                                        <div v-for="step in selectedProcess.steps" :key="step.id"
                                             class="mb-2 p-2 bg-light rounded d-flex align-items-center">
                                            <span class="badge bg-primary me-2">
                                                第 {{ step.order }} 步
                                            </span>
                                            <span>{{ step.name }}</span>
                                            <i class="bi bi-arrow-right text-muted mx-2"
                                               v-if="step.order < selectedProcess.steps.length"></i>
                                        </div>
                                    </div>
                                    <div v-else class="text-muted">无步骤</div>
                                </div>
                            </div>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary" @click="closeDetailModal">
                                关闭
                            </button>
                        </div>
                    </div>
                </div>
            </div>
            <div v-if="showDetailModal" class="modal-backdrop fade show"></div>
        </div>
    `
};

// 注册组件
app.component('ProcessList', ProcessList);
