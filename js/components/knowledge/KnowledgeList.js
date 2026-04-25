// 知识库组件

const KnowledgeList = {
    setup() {
        const knowledgeList = ref([]);
        const searchKeyword = ref('');
        const filterCategory = ref('all');
        const showAddModal = ref(false);
        const showDetailModal = ref(false);
        const selectedKnowledge = ref(null);

        const categories = ['系统使用', '流程管理', '工作方法', '技术文档', '其他'];

        const newKnowledge = reactive({
            title: '',
            content: '',
            category: '系统使用',
            tags: ''
        });

        const loadKnowledgeList = () => {
            knowledgeList.value = Store.get(Store.keys.KNOWLEDGE_LIST) || [];
        };

        const filteredKnowledgeList = computed(() => {
            let result = [...knowledgeList.value];

            if (searchKeyword.value) {
                const keyword = searchKeyword.value.toLowerCase();
                result = result.filter(k => 
                    k.title.toLowerCase().includes(keyword) ||
                    k.content.toLowerCase().includes(keyword) ||
                    (k.tags && k.tags.some(t => t.toLowerCase().includes(keyword)))
                );
            }

            if (filterCategory.value !== 'all') {
                result = result.filter(k => k.category === filterCategory.value);
            }

            return result;
        });

        const openAddModal = () => {
            showAddModal.value = true;
            Object.assign(newKnowledge, {
                title: '',
                content: '',
                category: '系统使用',
                tags: ''
            });
        };

        const closeAddModal = () => {
            showAddModal.value = false;
        };

        const addKnowledge = () => {
            if (!newKnowledge.title.trim()) {
                utils.showToast('请输入文档标题', 'error');
                return;
            }
            if (!newKnowledge.content.trim()) {
                utils.showToast('请输入文档内容', 'error');
                return;
            }

            const tags = newKnowledge.tags.trim() 
                ? newKnowledge.tags.split(',').map(t => t.trim()).filter(t => t)
                : [];

            const knowledge = {
                id: Store.generateId(),
                title: newKnowledge.title,
                content: newKnowledge.content,
                category: newKnowledge.category,
                tags: tags,
                author: '当前用户',
                createTime: Store.getCurrentTime(),
                updateTime: Store.getCurrentTime(),
                viewCount: 0
            };

            const list = Store.get(Store.keys.KNOWLEDGE_LIST) || [];
            list.unshift(knowledge);
            Store.set(Store.keys.KNOWLEDGE_LIST, list);

            loadKnowledgeList();
            closeAddModal();
            utils.showToast('文档添加成功');
        };

        const viewDetail = (knowledge) => {
            selectedKnowledge.value = knowledge;
            showDetailModal.value = true;

            // 增加浏览次数
            const list = Store.get(Store.keys.KNOWLEDGE_LIST) || [];
            const index = list.findIndex(k => k.id === knowledge.id);
            if (index > -1) {
                list[index].viewCount = (list[index].viewCount || 0) + 1;
                Store.set(Store.keys.KNOWLEDGE_LIST, list);
                loadKnowledgeList();
            }
        };

        const closeDetailModal = () => {
            showDetailModal.value = false;
            selectedKnowledge.value = null;
        };

        const deleteKnowledge = (knowledge) => {
            if (!confirm('确定要删除这篇文档吗？此操作不可恢复。')) return;

            let list = Store.get(Store.keys.KNOWLEDGE_LIST) || [];
            list = list.filter(k => k.id !== knowledge.id);
            Store.set(Store.keys.KNOWLEDGE_LIST, list);

            loadKnowledgeList();
            closeDetailModal();
            utils.showToast('删除成功');
        };

        const getSummary = (content) => {
            if (!content) return '';
            return content.substring(0, 100) + (content.length > 100 ? '...' : '');
        };

        onMounted(() => {
            loadKnowledgeList();
        });

        return {
            knowledgeList,
            filteredKnowledgeList,
            searchKeyword,
            filterCategory,
            showAddModal,
            showDetailModal,
            selectedKnowledge,
            newKnowledge,
            categories,
            openAddModal,
            closeAddModal,
            addKnowledge,
            viewDetail,
            closeDetailModal,
            deleteKnowledge,
            getSummary,
            utils
        };
    },
    template: `
        <div>
            <!-- 页面标题 -->
            <div class="d-flex justify-content-between align-items-center mb-4">
                <h4>
                    <i class="bi bi-book me-2"></i>知识库
                </h4>
                <button class="btn btn-primary" @click="openAddModal">
                    <i class="bi bi-plus-lg me-1"></i>新建文档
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
                                       placeholder="搜索文档标题、内容或标签..."
                                       v-model="searchKeyword">
                            </div>
                        </div>
                        <div class="col-md-3">
                            <select class="form-select" v-model="filterCategory">
                                <option value="all">全部分类</option>
                                <option v-for="cat in categories" :key="cat" :value="cat">
                                    {{ cat }}
                                </option>
                            </select>
                        </div>
                        <div class="col-md-3 text-end">
                            <span class="text-muted">共 {{ filteredKnowledgeList.length }} 篇文档</span>
                        </div>
                    </div>
                </div>
            </div>

            <!-- 文档列表 -->
            <div class="card">
                <div class="card-body">
                    <template v-if="filteredKnowledgeList.length > 0">
                        <div v-for="knowledge in filteredKnowledgeList" :key="knowledge.id"
                             class="knowledge-item">
                            <div class="d-flex justify-content-between align-items-start">
                                <div class="flex-grow-1">
                                    <h6 class="knowledge-title">
                                        <a href="#" @click.prevent="viewDetail(knowledge)" 
                                           class="text-decoration-none">
                                            {{ knowledge.title }}
                                        </a>
                                    </h6>
                                    <div class="knowledge-meta">
                                        <i class="bi bi-folder me-1"></i>{{ knowledge.category }}
                                        <span class="mx-2">|</span>
                                        <i class="bi bi-person me-1"></i>{{ knowledge.author }}
                                        <span class="mx-2">|</span>
                                        <i class="bi bi-clock me-1"></i>{{ knowledge.createTime }}
                                        <span class="mx-2">|</span>
                                        <i class="bi bi-eye me-1"></i>{{ knowledge.viewCount || 0 }} 次浏览
                                    </div>
                                    <div class="knowledge-summary">
                                        {{ getSummary(knowledge.content) }}
                                    </div>
                                    <div v-if="knowledge.tags && knowledge.tags.length > 0" class="mt-2">
                                        <span v-for="tag in knowledge.tags" :key="tag" 
                                              class="tag tag-primary">
                                            <i class="bi bi-tag me-1"></i>{{ tag }}
                                        </span>
                                    </div>
                                </div>
                                <div class="ms-3">
                                    <button class="btn btn-sm btn-outline-primary me-1"
                                            @click="viewDetail(knowledge)"
                                            title="查看详情">
                                        <i class="bi bi-eye"></i>
                                    </button>
                                    <button class="btn btn-sm btn-outline-danger"
                                            @click="deleteKnowledge(knowledge)"
                                            title="删除">
                                        <i class="bi bi-trash"></i>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </template>
                    <template v-else>
                        <div class="empty-state">
                            <i class="bi bi-book"></i>
                            <h5>暂无文档</h5>
                            <p>点击"新建文档"按钮创建知识库文档</p>
                            <button class="btn btn-primary mt-3" @click="openAddModal">
                                <i class="bi bi-plus-lg me-1"></i>新建文档
                            </button>
                        </div>
                    </template>
                </div>
            </div>

            <!-- 新建文档模态框 -->
            <div class="modal fade modal-lg" 
                 :class="{ show: showAddModal }"
                 :style="{ display: showAddModal ? 'block' : 'none' }">
                <div class="modal-dialog modal-dialog-centered">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title">
                                <i class="bi bi-plus-lg me-2"></i>新建文档
                            </h5>
                            <button type="button" class="btn-close" @click="closeAddModal"></button>
                        </div>
                        <div class="modal-body">
                            <div class="mb-3">
                                <label class="form-label">文档标题 <span class="text-danger">*</span></label>
                                <input type="text" class="form-control" 
                                       v-model="newKnowledge.title"
                                       placeholder="请输入文档标题">
                            </div>
                            <div class="row">
                                <div class="col-md-6 mb-3">
                                    <label class="form-label">文档分类</label>
                                    <select class="form-select" v-model="newKnowledge.category">
                                        <option v-for="cat in categories" :key="cat" :value="cat">
                                            {{ cat }}
                                        </option>
                                    </select>
                                </div>
                                <div class="col-md-6 mb-3">
                                    <label class="form-label">标签</label>
                                    <input type="text" class="form-control" 
                                           v-model="newKnowledge.tags"
                                           placeholder="多个标签用逗号分隔">
                                </div>
                            </div>
                            <div class="mb-3">
                                <label class="form-label">文档内容 <span class="text-danger">*</span></label>
                                <textarea class="form-control" rows="8"
                                          v-model="newKnowledge.content"
                                          placeholder="请输入文档内容"></textarea>
                            </div>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary" @click="closeAddModal">
                                取消
                            </button>
                            <button type="button" class="btn btn-primary" @click="addKnowledge">
                                保存文档
                            </button>
                        </div>
                    </div>
                </div>
            </div>
            <div v-if="showAddModal" class="modal-backdrop fade show"></div>

            <!-- 文档详情模态框 -->
            <div class="modal fade modal-lg" 
                 :class="{ show: showDetailModal }"
                 :style="{ display: showDetailModal ? 'block' : 'none' }">
                <div class="modal-dialog modal-dialog-centered modal-lg">
                    <div class="modal-content" v-if="selectedKnowledge">
                        <div class="modal-header">
                            <h5 class="modal-title">
                                <i class="bi bi-book me-2"></i>{{ selectedKnowledge.title }}
                            </h5>
                            <button type="button" class="btn-close" @click="closeDetailModal"></button>
                        </div>
                        <div class="modal-body">
                            <div class="row mb-3">
                                <div class="col-sm-2 text-muted">分类：</div>
                                <div class="col-sm-10">
                                    <span class="badge bg-info">{{ selectedKnowledge.category }}</span>
                                </div>
                            </div>
                            <div class="row mb-3">
                                <div class="col-sm-2 text-muted">作者：</div>
                                <div class="col-sm-10">{{ selectedKnowledge.author }}</div>
                            </div>
                            <div class="row mb-3">
                                <div class="col-sm-2 text-muted">创建时间：</div>
                                <div class="col-sm-10">{{ selectedKnowledge.createTime }}</div>
                            </div>
                            <div class="row mb-3">
                                <div class="col-sm-2 text-muted">浏览次数：</div>
                                <div class="col-sm-10">{{ selectedKnowledge.viewCount || 0 }} 次</div>
                            </div>
                            <div v-if="selectedKnowledge.tags && selectedKnowledge.tags.length > 0" 
                                 class="row mb-3">
                                <div class="col-sm-2 text-muted">标签：</div>
                                <div class="col-sm-10">
                                    <span v-for="tag in selectedKnowledge.tags" :key="tag" 
                                          class="tag tag-primary">
                                        <i class="bi bi-tag me-1"></i>{{ tag }}
                                    </span>
                                </div>
                            </div>
                            <hr>
                            <div class="mt-3">
                                <h6 class="mb-3">文档内容</h6>
                                <div class="bg-light p-3 rounded">
                                    <pre style="white-space: pre-wrap; font-family: inherit;">{{ selectedKnowledge.content }}</pre>
                                </div>
                            </div>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-outline-danger"
                                    @click="deleteKnowledge(selectedKnowledge)">
                                <i class="bi bi-trash me-1"></i>删除
                            </button>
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
app.component('KnowledgeList', KnowledgeList);
