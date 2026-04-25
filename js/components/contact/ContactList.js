// 通讯录组件

const ContactList = {
    setup() {
        const contacts = ref([]);
        const searchKeyword = ref('');
        const filterDepartment = ref('all');
        const showAddModal = ref(false);
        const showDetailModal = ref(false);
        const selectedContact = ref(null);

        const departments = ['技术部', '市场部', '财务部', '人力资源部', '销售部', '行政部', '其他'];

        const newContact = reactive({
            name: '',
            department: '技术部',
            position: '',
            phone: '',
            email: '',
            office: '',
            status: 'online'
        });

        const loadContacts = () => {
            contacts.value = Store.get(Store.keys.CONTACT_LIST) || [];
        };

        const filteredContacts = computed(() => {
            let result = [...contacts.value];

            if (searchKeyword.value) {
                const keyword = searchKeyword.value.toLowerCase();
                result = result.filter(c => 
                    c.name.toLowerCase().includes(keyword) ||
                    c.department.toLowerCase().includes(keyword) ||
                    c.position.toLowerCase().includes(keyword) ||
                    c.phone.includes(keyword) ||
                    c.email.toLowerCase().includes(keyword)
                );
            }

            if (filterDepartment.value !== 'all') {
                result = result.filter(c => c.department === filterDepartment.value);
            }

            return result;
        });

        const getStatusText = (status) => {
            const texts = {
                online: '在线',
                busy: '忙碌',
                offline: '离线'
            };
            return texts[status] || '未知';
        };

        const getStatusBadgeClass = (status) => {
            const classes = {
                online: 'bg-success',
                busy: 'bg-warning',
                offline: 'bg-secondary'
            };
            return classes[status] || 'bg-secondary';
        };

        const getStatusDotClass = (status) => {
            const classes = {
                online: 'bg-success',
                busy: 'bg-warning',
                offline: 'bg-secondary'
            };
            return classes[status] || 'bg-secondary';
        };

        const openAddModal = () => {
            showAddModal.value = true;
            Object.assign(newContact, {
                name: '',
                department: '技术部',
                position: '',
                phone: '',
                email: '',
                office: '',
                status: 'online'
            });
        };

        const closeAddModal = () => {
            showAddModal.value = false;
        };

        const addContact = () => {
            if (!newContact.name.trim()) {
                utils.showToast('请输入姓名', 'error');
                return;
            }

            const contact = {
                id: Store.generateId(),
                name: newContact.name,
                avatar: `https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=professional%20employee%20portrait%20headshot&image_size=square`,
                department: newContact.department,
                position: newContact.position,
                phone: newContact.phone,
                email: newContact.email,
                office: newContact.office,
                status: newContact.status
            };

            const list = Store.get(Store.keys.CONTACT_LIST) || [];
            list.push(contact);
            Store.set(Store.keys.CONTACT_LIST, list);

            loadContacts();
            closeAddModal();
            utils.showToast('联系人添加成功');
        };

        const viewDetail = (contact) => {
            selectedContact.value = contact;
            showDetailModal.value = true;
        };

        const closeDetailModal = () => {
            showDetailModal.value = false;
            selectedContact.value = null;
        };

        const deleteContact = (contact) => {
            if (!confirm('确定要删除这个联系人吗？')) return;

            let list = Store.get(Store.keys.CONTACT_LIST) || [];
            list = list.filter(c => c.id !== contact.id);
            Store.set(Store.keys.CONTACT_LIST, list);

            loadContacts();
            closeDetailModal();
            utils.showToast('删除成功');
        };

        const callPhone = (phone) => {
            if (phone) {
                window.location.href = `tel:${phone}`;
            }
        };

        const sendEmail = (email) => {
            if (email) {
                window.location.href = `mailto:${email}`;
            }
        };

        const copyToClipboard = (text, label) => {
            if (text) {
                navigator.clipboard.writeText(text).then(() => {
                    utils.showToast(`${label}已复制到剪贴板`);
                }).catch(() => {
                    utils.showToast('复制失败', 'error');
                });
            }
        };

        onMounted(() => {
            loadContacts();
        });

        return {
            contacts,
            filteredContacts,
            searchKeyword,
            filterDepartment,
            showAddModal,
            showDetailModal,
            selectedContact,
            newContact,
            departments,
            getStatusText,
            getStatusBadgeClass,
            getStatusDotClass,
            openAddModal,
            closeAddModal,
            addContact,
            viewDetail,
            closeDetailModal,
            deleteContact,
            callPhone,
            sendEmail,
            copyToClipboard,
            utils
        };
    },
    template: `
        <div>
            <!-- 页面标题 -->
            <div class="d-flex justify-content-between align-items-center mb-4">
                <h4>
                    <i class="bi bi-people me-2"></i>通讯录
                </h4>
                <button class="btn btn-primary" @click="openAddModal">
                    <i class="bi bi-plus-lg me-1"></i>添加联系人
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
                                       placeholder="搜索姓名、部门、职位、电话、邮箱..."
                                       v-model="searchKeyword">
                            </div>
                        </div>
                        <div class="col-md-3">
                            <select class="form-select" v-model="filterDepartment">
                                <option value="all">全部部门</option>
                                <option v-for="dept in departments" :key="dept" :value="dept">
                                    {{ dept }}
                                </option>
                            </select>
                        </div>
                        <div class="col-md-3 text-end">
                            <span class="text-muted">共 {{ filteredContacts.length }} 位联系人</span>
                        </div>
                    </div>
                </div>
            </div>

            <!-- 联系人列表 -->
            <div class="card">
                <div class="card-body">
                    <template v-if="filteredContacts.length > 0">
                        <div class="row">
                            <div class="col-md-6 col-lg-4 col-xl-3 mb-4"
                                 v-for="contact in filteredContacts" :key="contact.id">
                                <div class="contact-card" @click="viewDetail(contact)">
                                    <div class="position-relative">
                                        <img :src="contact.avatar" :alt="contact.name">
                                        <span class="position-absolute bottom-0 end-0 rounded-circle p-1 border border-white"
                                              :class="getStatusDotClass(contact.status)"
                                              style="width: 16px; height: 16px;"></span>
                                    </div>
                                    <div class="contact-name">{{ contact.name }}</div>
                                    <div class="contact-department">{{ contact.department }}</div>
                                    <div class="text-muted small mb-2">{{ contact.position || '未设置职位' }}</div>
                                    <div class="d-flex justify-content-center gap-2">
                                        <button class="btn btn-sm btn-outline-primary"
                                                @click.stop="callPhone(contact.phone)"
                                                v-if="contact.phone"
                                                title="拨打电话">
                                            <i class="bi bi-telephone"></i>
                                        </button>
                                        <button class="btn btn-sm btn-outline-info"
                                                @click.stop="sendEmail(contact.email)"
                                                v-if="contact.email"
                                                title="发送邮件">
                                            <i class="bi bi-envelope"></i>
                                        </button>
                                        <button class="btn btn-sm btn-outline-secondary"
                                                @click.stop="viewDetail(contact)"
                                                title="查看详情">
                                            <i class="bi bi-info-circle"></i>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </template>
                    <template v-else>
                        <div class="empty-state">
                            <i class="bi bi-people"></i>
                            <h5>暂无联系人</h5>
                            <p>点击"添加联系人"按钮添加新的联系人</p>
                            <button class="btn btn-primary mt-3" @click="openAddModal">
                                <i class="bi bi-plus-lg me-1"></i>添加联系人
                            </button>
                        </div>
                    </template>
                </div>
            </div>

            <!-- 添加联系人模态框 -->
            <div class="modal fade" 
                 :class="{ show: showAddModal }"
                 :style="{ display: showAddModal ? 'block' : 'none' }">
                <div class="modal-dialog modal-dialog-centered">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title">
                                <i class="bi bi-person-plus me-2"></i>添加联系人
                            </h5>
                            <button type="button" class="btn-close" @click="closeAddModal"></button>
                        </div>
                        <div class="modal-body">
                            <div class="mb-3">
                                <label class="form-label">姓名 <span class="text-danger">*</span></label>
                                <input type="text" class="form-control" 
                                       v-model="newContact.name"
                                       placeholder="请输入姓名">
                            </div>
                            <div class="row">
                                <div class="col-md-6 mb-3">
                                    <label class="form-label">部门</label>
                                    <select class="form-select" v-model="newContact.department">
                                        <option v-for="dept in departments" :key="dept" :value="dept">
                                            {{ dept }}
                                        </option>
                                    </select>
                                </div>
                                <div class="col-md-6 mb-3">
                                    <label class="form-label">职位</label>
                                    <input type="text" class="form-control" 
                                           v-model="newContact.position"
                                           placeholder="请输入职位">
                                </div>
                            </div>
                            <div class="row">
                                <div class="col-md-6 mb-3">
                                    <label class="form-label">电话</label>
                                    <input type="tel" class="form-control" 
                                           v-model="newContact.phone"
                                           placeholder="请输入电话">
                                </div>
                                <div class="col-md-6 mb-3">
                                    <label class="form-label">邮箱</label>
                                    <input type="email" class="form-control" 
                                           v-model="newContact.email"
                                           placeholder="请输入邮箱">
                                </div>
                            </div>
                            <div class="row">
                                <div class="col-md-6 mb-3">
                                    <label class="form-label">办公室</label>
                                    <input type="text" class="form-control" 
                                           v-model="newContact.office"
                                           placeholder="请输入办公室">
                                </div>
                                <div class="col-md-6 mb-3">
                                    <label class="form-label">状态</label>
                                    <select class="form-select" v-model="newContact.status">
                                        <option value="online">在线</option>
                                        <option value="busy">忙碌</option>
                                        <option value="offline">离线</option>
                                    </select>
                                </div>
                            </div>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary" @click="closeAddModal">
                                取消
                            </button>
                            <button type="button" class="btn btn-primary" @click="addContact">
                                添加联系人
                            </button>
                        </div>
                    </div>
                </div>
            </div>
            <div v-if="showAddModal" class="modal-backdrop fade show"></div>

            <!-- 联系人详情模态框 -->
            <div class="modal fade" 
                 :class="{ show: showDetailModal }"
                 :style="{ display: showDetailModal ? 'block' : 'none' }">
                <div class="modal-dialog modal-dialog-centered">
                    <div class="modal-content" v-if="selectedContact">
                        <div class="modal-header">
                            <h5 class="modal-title">
                                <i class="bi bi-person me-2"></i>联系人详情
                            </h5>
                            <button type="button" class="btn-close" @click="closeDetailModal"></button>
                        </div>
                        <div class="modal-body">
                            <div class="text-center mb-4">
                                <div class="position-relative d-inline-block">
                                    <img :src="selectedContact.avatar" 
                                         :alt="selectedContact.name"
                                         class="rounded-circle"
                                         style="width: 100px; height: 100px;">
                                    <span class="position-absolute bottom-0 end-0 rounded-circle p-1 border border-white"
                                          :class="getStatusDotClass(selectedContact.status)"
                                          style="width: 20px; height: 20px;"></span>
                                </div>
                                <h5 class="mt-3 mb-1">{{ selectedContact.name }}</h5>
                                <span class="badge" :class="getStatusBadgeClass(selectedContact.status)">
                                    {{ getStatusText(selectedContact.status) }}
                                </span>
                            </div>
                            <div class="row mb-3">
                                <div class="col-sm-3 text-muted">部门：</div>
                                <div class="col-sm-9">{{ selectedContact.department }}</div>
                            </div>
                            <div class="row mb-3">
                                <div class="col-sm-3 text-muted">职位：</div>
                                <div class="col-sm-9">{{ selectedContact.position || '未设置' }}</div>
                            </div>
                            <div class="row mb-3">
                                <div class="col-sm-3 text-muted">电话：</div>
                                <div class="col-sm-9">
                                    <template v-if="selectedContact.phone">
                                        <a href="javascript:void(0)" 
                                           @click="callPhone(selectedContact.phone)"
                                           class="text-decoration-none">
                                            {{ selectedContact.phone }}
                                        </a>
                                        <button class="btn btn-sm btn-outline-secondary ms-2"
                                                @click="copyToClipboard(selectedContact.phone, '电话')">
                                            <i class="bi bi-clipboard"></i>
                                        </button>
                                    </template>
                                    <template v-else>未设置</template>
                                </div>
                            </div>
                            <div class="row mb-3">
                                <div class="col-sm-3 text-muted">邮箱：</div>
                                <div class="col-sm-9">
                                    <template v-if="selectedContact.email">
                                        <a href="javascript:void(0)" 
                                           @click="sendEmail(selectedContact.email)"
                                           class="text-decoration-none">
                                            {{ selectedContact.email }}
                                        </a>
                                        <button class="btn btn-sm btn-outline-secondary ms-2"
                                                @click="copyToClipboard(selectedContact.email, '邮箱')">
                                            <i class="bi bi-clipboard"></i>
                                        </button>
                                    </template>
                                    <template v-else>未设置</template>
                                </div>
                            </div>
                            <div class="row">
                                <div class="col-sm-3 text-muted">办公室：</div>
                                <div class="col-sm-9">{{ selectedContact.office || '未设置' }}</div>
                            </div>
                        </div>
                        <div class="modal-footer">
                            <div class="flex-grow-1">
                                <button class="btn btn-outline-primary me-2"
                                        @click="callPhone(selectedContact.phone)"
                                        v-if="selectedContact.phone">
                                    <i class="bi bi-telephone me-1"></i>拨打电话
                                </button>
                                <button class="btn btn-outline-info"
                                        @click="sendEmail(selectedContact.email)"
                                        v-if="selectedContact.email">
                                    <i class="bi bi-envelope me-1"></i>发送邮件
                                </button>
                            </div>
                            <button class="btn btn-outline-danger"
                                    @click="deleteContact(selectedContact)">
                                <i class="bi bi-trash me-1"></i>删除
                            </button>
                            <button class="btn btn-secondary" @click="closeDetailModal">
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
app.component('ContactList', ContactList);
