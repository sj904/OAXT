// 日程管理组件

const ScheduleList = {
    setup() {
        const schedules = ref([]);
        const currentDate = ref(new Date());
        const selectedDate = ref(null);
        const showAddModal = ref(false);
        const showDetailModal = ref(false);
        const selectedSchedule = ref(null);

        const newSchedule = reactive({
            title: '',
            description: '',
            date: '',
            startTime: '09:00',
            endTime: '10:00',
            location: '',
            reminder: true
        });

        const weekDays = ['日', '一', '二', '三', '四', '五', '六'];

        const loadSchedules = () => {
            schedules.value = Store.get(Store.keys.SCHEDULE_LIST) || [];
        };

        const calendarData = computed(() => {
            const year = currentDate.value.getFullYear();
            const month = currentDate.value.getMonth();
            
            const firstDay = new Date(year, month, 1);
            const lastDay = new Date(year, month + 1, 0);
            const startDay = firstDay.getDay();
            const totalDays = lastDay.getDate();

            const days = [];
            
            // 上个月的天数
            const prevMonthLastDay = new Date(year, month, 0).getDate();
            for (let i = startDay - 1; i >= 0; i--) {
                days.push({
                    date: prevMonthLastDay - i,
                    currentMonth: false,
                    dateStr: `${year}-${String(month).padStart(2, '0')}-${String(prevMonthLastDay - i).padStart(2, '0')}`
                });
            }

            // 当前月的天数
            for (let i = 1; i <= totalDays; i++) {
                const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
                const hasEvent = schedules.value.some(s => s.date === dateStr);
                days.push({
                    date: i,
                    currentMonth: true,
                    dateStr: dateStr,
                    hasEvent: hasEvent
                });
            }

            // 下个月的天数
            const remaining = 42 - days.length;
            for (let i = 1; i <= remaining; i++) {
                days.push({
                    date: i,
                    currentMonth: false,
                    dateStr: `${year}-${String(month + 2).padStart(2, '0')}-${String(i).padStart(2, '0')}`
                });
            }

            return days;
        });

        const currentMonthText = computed(() => {
            const year = currentDate.value.getFullYear();
            const month = currentDate.value.getMonth() + 1;
            return `${year}年${month}月`;
        });

        const selectedDateSchedules = computed(() => {
            if (!selectedDate.value) return [];
            return schedules.value.filter(s => s.date === selectedDate.value);
        });

        const prevMonth = () => {
            currentDate.value = new Date(
                currentDate.value.getFullYear(),
                currentDate.value.getMonth() - 1,
                1
            );
        };

        const nextMonth = () => {
            currentDate.value = new Date(
                currentDate.value.getFullYear(),
                currentDate.value.getMonth() + 1,
                1
            );
        };

        const goToToday = () => {
            currentDate.value = new Date();
            const today = new Date();
            selectedDate.value = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
        };

        const isToday = (dateStr) => {
            const today = new Date();
            const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
            return dateStr === todayStr;
        };

        const isSelected = (dateStr) => {
            return selectedDate.value === dateStr;
        };

        const selectDate = (day) => {
            if (day.currentMonth) {
                selectedDate.value = day.dateStr;
            }
        };

        const openAddModal = () => {
            showAddModal.value = true;
            const today = new Date();
            Object.assign(newSchedule, {
                title: '',
                description: '',
                date: selectedDate.value || `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`,
                startTime: '09:00',
                endTime: '10:00',
                location: '',
                reminder: true
            });
        };

        const closeAddModal = () => {
            showAddModal.value = false;
        };

        const addSchedule = () => {
            if (!newSchedule.title.trim()) {
                utils.showToast('请输入日程标题', 'error');
                return;
            }

            const schedule = {
                id: Store.generateId(),
                title: newSchedule.title,
                description: newSchedule.description,
                date: newSchedule.date,
                startTime: newSchedule.startTime,
                endTime: newSchedule.endTime,
                location: newSchedule.location,
                reminder: newSchedule.reminder,
                createTime: Store.getCurrentTime()
            };

            const scheduleList = Store.get(Store.keys.SCHEDULE_LIST) || [];
            scheduleList.push(schedule);
            Store.set(Store.keys.SCHEDULE_LIST, scheduleList);

            loadSchedules();
            closeAddModal();
            utils.showToast('日程添加成功');
        };

        const viewDetail = (schedule) => {
            selectedSchedule.value = schedule;
            showDetailModal.value = true;
        };

        const closeDetailModal = () => {
            showDetailModal.value = false;
            selectedSchedule.value = null;
        };

        const deleteSchedule = (schedule) => {
            if (!confirm('确定要删除这个日程吗？')) return;

            let scheduleList = Store.get(Store.keys.SCHEDULE_LIST) || [];
            scheduleList = scheduleList.filter(s => s.id !== schedule.id);
            Store.set(Store.keys.SCHEDULE_LIST, scheduleList);

            loadSchedules();
            closeDetailModal();
            utils.showToast('删除成功');
        };

        onMounted(() => {
            loadSchedules();
            const today = new Date();
            selectedDate.value = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
        });

        return {
            schedules,
            currentDate,
            selectedDate,
            showAddModal,
            showDetailModal,
            selectedSchedule,
            newSchedule,
            weekDays,
            calendarData,
            currentMonthText,
            selectedDateSchedules,
            prevMonth,
            nextMonth,
            goToToday,
            isToday,
            isSelected,
            selectDate,
            openAddModal,
            closeAddModal,
            addSchedule,
            viewDetail,
            closeDetailModal,
            deleteSchedule,
            utils
        };
    },
    template: `
        <div>
            <!-- 页面标题 -->
            <div class="d-flex justify-content-between align-items-center mb-4">
                <h4>
                    <i class="bi bi-calendar3 me-2"></i>日程管理
                </h4>
                <button class="btn btn-primary" @click="openAddModal">
                    <i class="bi bi-plus-lg me-1"></i>新建日程
                </button>
            </div>

            <div class="row">
                <!-- 日历 -->
                <div class="col-lg-8">
                    <div class="card">
                        <div class="card-header d-flex justify-content-between align-items-center">
                            <div>
                                <button class="btn btn-sm btn-outline-secondary me-2"
                                        @click="prevMonth">
                                    <i class="bi bi-chevron-left"></i>
                                </button>
                                <span class="fw-medium">{{ currentMonthText }}</span>
                                <button class="btn btn-sm btn-outline-secondary ms-2"
                                        @click="nextMonth">
                                    <i class="bi bi-chevron-right"></i>
                                </button>
                            </div>
                            <button class="btn btn-sm btn-outline-primary" @click="goToToday">
                                今天
                            </button>
                        </div>
                        <div class="card-body">
                            <!-- 星期头部 -->
                            <div class="calendar-grid mb-2">
                                <div v-for="day in weekDays" :key="day"
                                     class="calendar-day text-muted fw-medium">
                                    {{ day }}
                                </div>
                            </div>
                            <!-- 日期网格 -->
                            <div class="calendar-grid">
                                <div v-for="(day, index) in calendarData" :key="index"
                                     class="calendar-day"
                                     :class="{
                                         'other-month': !day.currentMonth,
                                         'today': isToday(day.dateStr),
                                         'has-event': day.hasEvent,
                                         'bg-light': isSelected(day.dateStr)
                                     }"
                                     @click="selectDate(day)">
                                    <span>{{ day.date }}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- 选中日期的日程列表 -->
                <div class="col-lg-4">
                    <div class="card">
                        <div class="card-header">
                            <i class="bi bi-list-ul me-2"></i>
                            {{ selectedDate || '请选择日期' }} 的日程
                        </div>
                        <div class="card-body">
                            <template v-if="selectedDateSchedules.length > 0">
                                <div class="list-group list-group-flush">
                                    <div class="list-group-item"
                                         v-for="schedule in selectedDateSchedules" :key="schedule.id"
                                         @click="viewDetail(schedule)">
                                        <div class="d-flex align-items-start">
                                            <div class="me-3">
                                                <div class="bg-primary text-white rounded p-1"
                                                     style="min-width: 50px;">
                                                    <div class="text-center">
                                                        <small>{{ schedule.startTime }}</small>
                                                    </div>
                                                </div>
                                            </div>
                                            <div class="flex-grow-1">
                                                <div class="fw-medium">{{ schedule.title }}</div>
                                                <small class="text-muted">
                                                    {{ schedule.startTime }} - {{ schedule.endTime }}
                                                </small>
                                                <br v-if="schedule.location">
                                                <small class="text-muted" v-if="schedule.location">
                                                    <i class="bi bi-geo-alt me-1"></i>{{ schedule.location }}
                                                </small>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </template>
                            <template v-else>
                                <div class="empty-state" style="padding: 40px 20px;">
                                    <i class="bi bi-calendar-x" style="font-size: 48px;"></i>
                                    <h5 class="mt-3" style="font-size: 16px;">当日暂无日程</h5>
                                    <button class="btn btn-sm btn-primary mt-2" @click="openAddModal">
                                        <i class="bi bi-plus-lg me-1"></i>添加日程
                                    </button>
                                </div>
                            </template>
                        </div>
                    </div>
                </div>
            </div>

            <!-- 新建日程模态框 -->
            <div class="modal fade" 
                 :class="{ show: showAddModal }"
                 :style="{ display: showAddModal ? 'block' : 'none' }">
                <div class="modal-dialog modal-dialog-centered">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title">
                                <i class="bi bi-plus-lg me-2"></i>新建日程
                            </h5>
                            <button type="button" class="btn-close" @click="closeAddModal"></button>
                        </div>
                        <div class="modal-body">
                            <div class="mb-3">
                                <label class="form-label">日程标题 <span class="text-danger">*</span></label>
                                <input type="text" class="form-control" 
                                       v-model="newSchedule.title"
                                       placeholder="请输入日程标题">
                            </div>
                            <div class="mb-3">
                                <label class="form-label">日程描述</label>
                                <textarea class="form-control" rows="2"
                                          v-model="newSchedule.description"
                                          placeholder="请输入日程描述"></textarea>
                            </div>
                            <div class="row">
                                <div class="col-md-6 mb-3">
                                    <label class="form-label">日期</label>
                                    <input type="date" class="form-control" v-model="newSchedule.date">
                                </div>
                                <div class="col-md-3 mb-3">
                                    <label class="form-label">开始时间</label>
                                    <input type="time" class="form-control" v-model="newSchedule.startTime">
                                </div>
                                <div class="col-md-3 mb-3">
                                    <label class="form-label">结束时间</label>
                                    <input type="time" class="form-control" v-model="newSchedule.endTime">
                                </div>
                            </div>
                            <div class="mb-3">
                                <label class="form-label">地点</label>
                                <input type="text" class="form-control" 
                                       v-model="newSchedule.location"
                                       placeholder="请输入地点">
                            </div>
                            <div class="mb-3 form-check">
                                <input type="checkbox" class="form-check-input" id="reminderCheck"
                                       v-model="newSchedule.reminder">
                                <label class="form-check-label" for="reminderCheck">
                                    开启提醒
                                </label>
                            </div>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary" @click="closeAddModal">
                                取消
                            </button>
                            <button type="button" class="btn btn-primary" @click="addSchedule">
                                添加日程
                            </button>
                        </div>
                    </div>
                </div>
            </div>
            <div v-if="showAddModal" class="modal-backdrop fade show"></div>

            <!-- 日程详情模态框 -->
            <div class="modal fade" 
                 :class="{ show: showDetailModal }"
                 :style="{ display: showDetailModal ? 'block' : 'none' }">
                <div class="modal-dialog modal-dialog-centered">
                    <div class="modal-content" v-if="selectedSchedule">
                        <div class="modal-header">
                            <h5 class="modal-title">
                                <i class="bi bi-calendar3 me-2"></i>日程详情
                            </h5>
                            <button type="button" class="btn-close" @click="closeDetailModal"></button>
                        </div>
                        <div class="modal-body">
                            <div class="row mb-3">
                                <div class="col-sm-3 text-muted">日程标题：</div>
                                <div class="col-sm-9 fw-medium">{{ selectedSchedule.title }}</div>
                            </div>
                            <div class="row mb-3">
                                <div class="col-sm-3 text-muted">日程描述：</div>
                                <div class="col-sm-9">{{ selectedSchedule.description || '无' }}</div>
                            </div>
                            <div class="row mb-3">
                                <div class="col-sm-3 text-muted">日期：</div>
                                <div class="col-sm-9">{{ selectedSchedule.date }}</div>
                            </div>
                            <div class="row mb-3">
                                <div class="col-sm-3 text-muted">时间：</div>
                                <div class="col-sm-9">
                                    {{ selectedSchedule.startTime }} - {{ selectedSchedule.endTime }}
                                </div>
                            </div>
                            <div class="row mb-3">
                                <div class="col-sm-3 text-muted">地点：</div>
                                <div class="col-sm-9">{{ selectedSchedule.location || '无' }}</div>
                            </div>
                            <div class="row">
                                <div class="col-sm-3 text-muted">提醒：</div>
                                <div class="col-sm-9">
                                    <span class="badge" 
                                          :class="selectedSchedule.reminder ? 'bg-success' : 'bg-secondary'">
                                        {{ selectedSchedule.reminder ? '已开启' : '未开启' }}
                                    </span>
                                </div>
                            </div>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-outline-danger"
                                    @click="deleteSchedule(selectedSchedule)">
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
app.component('ScheduleList', ScheduleList);
