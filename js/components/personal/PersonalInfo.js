// 个人信息管理组件

const PersonalInfo = {
    setup() {
        const userInfo = ref({});
        const isEditing = ref(false);

        const departments = ['技术部', '市场部', '财务部', '人力资源部', '销售部', '行政部', '系统管理部'];
        const positions = ['员工', '主管', '经理', '总监', '总经理', '系统管理员'];

        const editForm = reactive({
            name: '',
            department: '',
            position: '',
            phone: '',
            email: '',
            office: '',
            birthday: '',
            gender: ''
        });

        const loadUserInfo = () => {
            userInfo.value = Store.get(Store.keys.USER_INFO) || {};
        };

        const startEdit = () => {
            isEditing.value = true;
            Object.assign(editForm, {
                name: userInfo.value.name || '',
                department: userInfo.value.department || '',
                position: userInfo.value.position || '',
                phone: userInfo.value.phone || '',
                email: userInfo.value.email || '',
                office: userInfo.value.office || '',
                birthday: userInfo.value.birthday || '',
                gender: userInfo.value.gender || 'male'
            });
        };

        const cancelEdit = () => {
            isEditing.value = false;
        };

        const saveInfo = () => {
            if (!editForm.name.trim()) {
                utils.showToast('请输入姓名', 'error');
                return;
            }

            const updatedInfo = {
                ...userInfo.value,
                name: editForm.name,
                department: editForm.department,
                position: editForm.position,
                phone: editForm.phone,
                email: editForm.email,
                office: editForm.office,
                birthday: editForm.birthday,
                gender: editForm.gender
            };

            Store.set(Store.keys.USER_INFO, updatedInfo);
            loadUserInfo();
            isEditing.value = false;
            utils.showToast('个人信息已更新');
        };

        const getGenderText = (gender) => {
            const texts = {
                male: '男',
                female: '女',
                other: '其他'
            };
            return texts[gender] || '未设置';
        };

        const getGenderIcon = (gender) => {
            if (gender === 'male') return 'bi-gender-male text-primary';
            if (gender === 'female') return 'bi-gender-female text-danger';
            return 'bi-gender-ambiguous text-secondary';
        };

        onMounted(() => {
            loadUserInfo();
        });

        return {
            userInfo,
            isEditing,
            editForm,
            departments,
            positions,
            startEdit,
            cancelEdit,
            saveInfo,
            getGenderText,
            getGenderIcon,
            utils
        };
    },
    template: `
        <div>
            <!-- 页面标题 -->
            <div class="d-flex justify-content-between align-items-center mb-4">
                <h4>
                    <i class="bi bi-person me-2"></i>个人信息
                </h4>
                <template v-if="!isEditing">
                    <button class="btn btn-primary" @click="startEdit">
                        <i class="bi bi-pencil me-1"></i>编辑信息
                    </button>
                </template>
            </div>

            <div class="row">
                <!-- 头像卡片 -->
                <div class="col-lg-4 mb-4">
                    <div class="card">
                        <div class="card-body text-center">
                            <div class="mb-3">
                                <img :src="userInfo.avatar || 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=default%20user%20avatar&image_size=square'" 
                                     :alt="userInfo.name"
                                     class="rounded-circle"
                                     style="width: 120px; height: 120px; object-fit: cover;">
                            </div>
                            <h5 class="mb-1">
                                {{ userInfo.name || '未设置姓名' }}
                                <i class="bi ms-2" :class="getGenderIcon(userInfo.gender)"></i>
                            </h5>
                            <p class="text-muted mb-1">
                                {{ userInfo.department || '未设置部门' }}
                            </p>
                            <p class="text-muted">
                                {{ userInfo.position || '未设置职位' }}
                            </p>
                            <hr>
                            <div class="row text-center">
                                <div class="col-4">
                                    <h5 class="mb-0 text-primary">
                                        {{ (Store.get(Store.keys.TODO_LIST) || []).length }}
                                    </h5>
                                    <small class="text-muted">待办事项</small>
                                </div>
                                <div class="col-4">
                                    <h5 class="mb-0 text-success">
                                        {{ (Store.get(Store.keys.TODO_DONE) || []).length }}
                                    </h5>
                                    <small class="text-muted">已办事项</small>
                                </div>
                                <div class="col-4">
                                    <h5 class="mb-0 text-info">
                                        {{ (Store.get(Store.keys.SCHEDULE_LIST) || []).length }}
                                    </h5>
                                    <small class="text-muted">日程安排</small>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- 信息详情 -->
                <div class="col-lg-8">
                    <div class="card">
                        <div class="card-header">
                            <i class="bi bi-info-circle me-2"></i>基本信息
                        </div>
                        <div class="card-body">
                            <template v-if="!isEditing">
                                <div class="row mb-3">
                                    <div class="col-sm-3 text-muted">用户名：</div>
                                    <div class="col-sm-9">{{ userInfo.username || '未设置' }}</div>
                                </div>
                                <div class="row mb-3">
                                    <div class="col-sm-3 text-muted">姓名：</div>
                                    <div class="col-sm-9">{{ userInfo.name || '未设置' }}</div>
                                </div>
                                <div class="row mb-3">
                                    <div class="col-sm-3 text-muted">性别：</div>
                                    <div class="col-sm-9">
                                        <i class="bi me-1" :class="getGenderIcon(userInfo.gender)"></i>
                                        {{ getGenderText(userInfo.gender) }}
                                    </div>
                                </div>
                                <div class="row mb-3">
                                    <div class="col-sm-3 text-muted">部门：</div>
                                    <div class="col-sm-9">{{ userInfo.department || '未设置' }}</div>
                                </div>
                                <div class="row mb-3">
                                    <div class="col-sm-3 text-muted">职位：</div>
                                    <div class="col-sm-9">{{ userInfo.position || '未设置' }}</div>
                                </div>
                                <div class="row mb-3">
                                    <div class="col-sm-3 text-muted">电话：</div>
                                    <div class="col-sm-9">
                                        <a :href="'tel:' + userInfo.phone" 
                                           class="text-decoration-none"
                                           v-if="userInfo.phone">
                                            {{ userInfo.phone }}
                                        </a>
                                        <span v-else>未设置</span>
                                    </div>
                                </div>
                                <div class="row mb-3">
                                    <div class="col-sm-3 text-muted">邮箱：</div>
                                    <div class="col-sm-9">
                                        <a :href="'mailto:' + userInfo.email" 
                                           class="text-decoration-none"
                                           v-if="userInfo.email">
                                            {{ userInfo.email }}
                                        </a>
                                        <span v-else>未设置</span>
                                    </div>
                                </div>
                                <div class="row mb-3">
                                    <div class="col-sm-3 text-muted">办公室：</div>
                                    <div class="col-sm-9">{{ userInfo.office || '未设置' }}</div>
                                </div>
                                <div class="row mb-3">
                                    <div class="col-sm-3 text-muted">入职日期：</div>
                                    <div class="col-sm-9">{{ userInfo.joinDate || '未设置' }}</div>
                                </div>
                                <div class="row">
                                    <div class="col-sm-3 text-muted">生日：</div>
                                    <div class="col-sm-9">{{ userInfo.birthday || '未设置' }}</div>
                                </div>
                            </template>

                            <template v-else>
                                <form @submit.prevent="saveInfo">
                                    <div class="row mb-3">
                                        <label class="col-sm-3 col-form-label text-muted">姓名 <span class="text-danger">*</span></label>
                                        <div class="col-sm-9">
                                            <input type="text" class="form-control" 
                                                   v-model="editForm.name"
                                                   placeholder="请输入姓名">
                                        </div>
                                    </div>
                                    <div class="row mb-3">
                                        <label class="col-sm-3 col-form-label text-muted">性别</label>
                                        <div class="col-sm-9">
                                            <div class="form-check form-check-inline">
                                                <input type="radio" class="form-check-input" 
                                                       id="genderMale" value="male"
                                                       v-model="editForm.gender">
                                                <label class="form-check-label" for="genderMale">
                                                    <i class="bi bi-gender-male text-primary me-1"></i>男
                                                </label>
                                            </div>
                                            <div class="form-check form-check-inline">
                                                <input type="radio" class="form-check-input" 
                                                       id="genderFemale" value="female"
                                                       v-model="editForm.gender">
                                                <label class="form-check-label" for="genderFemale">
                                                    <i class="bi bi-gender-female text-danger me-1"></i>女
                                                </label>
                                            </div>
                                            <div class="form-check form-check-inline">
                                                <input type="radio" class="form-check-input" 
                                                       id="genderOther" value="other"
                                                       v-model="editForm.gender">
                                                <label class="form-check-label" for="genderOther">
                                                    其他
                                                </label>
                                            </div>
                                        </div>
                                    </div>
                                    <div class="row mb-3">
                                        <label class="col-sm-3 col-form-label text-muted">部门</label>
                                        <div class="col-sm-9">
                                            <select class="form-select" v-model="editForm.department">
                                                <option value="">请选择部门</option>
                                                <option v-for="dept in departments" :key="dept" :value="dept">
                                                    {{ dept }}
                                                </option>
                                            </select>
                                        </div>
                                    </div>
                                    <div class="row mb-3">
                                        <label class="col-sm-3 col-form-label text-muted">职位</label>
                                        <div class="col-sm-9">
                                            <select class="form-select" v-model="editForm.position">
                                                <option value="">请选择职位</option>
                                                <option v-for="pos in positions" :key="pos" :value="pos">
                                                    {{ pos }}
                                                </option>
                                            </select>
                                        </div>
                                    </div>
                                    <div class="row mb-3">
                                        <label class="col-sm-3 col-form-label text-muted">电话</label>
                                        <div class="col-sm-9">
                                            <input type="tel" class="form-control" 
                                                   v-model="editForm.phone"
                                                   placeholder="请输入电话">
                                        </div>
                                    </div>
                                    <div class="row mb-3">
                                        <label class="col-sm-3 col-form-label text-muted">邮箱</label>
                                        <div class="col-sm-9">
                                            <input type="email" class="form-control" 
                                                   v-model="editForm.email"
                                                   placeholder="请输入邮箱">
                                        </div>
                                    </div>
                                    <div class="row mb-3">
                                        <label class="col-sm-3 col-form-label text-muted">办公室</label>
                                        <div class="col-sm-9">
                                            <input type="text" class="form-control" 
                                                   v-model="editForm.office"
                                                   placeholder="请输入办公室">
                                        </div>
                                    </div>
                                    <div class="row">
                                        <label class="col-sm-3 col-form-label text-muted">生日</label>
                                        <div class="col-sm-9">
                                            <input type="date" class="form-control" 
                                                   v-model="editForm.birthday">
                                        </div>
                                    </div>
                                </form>
                            </template>
                        </div>
                        <div class="card-footer" v-if="isEditing">
                            <div class="d-flex justify-content-end gap-2">
                                <button type="button" class="btn btn-secondary" @click="cancelEdit">
                                    取消
                                </button>
                                <button type="button" class="btn btn-primary" @click="saveInfo">
                                    保存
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
app.component('PersonalInfo', PersonalInfo);
