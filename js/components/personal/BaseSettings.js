// 基础设置组件

const BaseSettings = {
    setup() {
        const settings = reactive({
            theme: 'default',
            language: 'zh-CN',
            timezone: 'Asia/Shanghai',
            notification: {
                email: true,
                sms: false,
                push: true
            },
            privacy: {
                showPhone: true,
                showEmail: true,
                showBirthday: false
            }
        });

        const themes = [
            { value: 'default', label: '默认主题' },
            { value: 'dark', label: '深色主题' },
            { value: 'light', label: '浅色主题' }
        ];

        const languages = [
            { value: 'zh-CN', label: '简体中文' },
            { value: 'zh-TW', label: '繁体中文' },
            { value: 'en-US', label: 'English' },
            { value: 'ja-JP', label: '日本語' }
        ];

        const timezones = [
            { value: 'Asia/Shanghai', label: '中国标准时间 (UTC+8)' },
            { value: 'Asia/Tokyo', label: '日本标准时间 (UTC+9)' },
            { value: 'Asia/Singapore', label: '新加坡时间 (UTC+8)' },
            { value: 'America/New_York', label: '美国东部时间 (UTC-5)' },
            { value: 'America/Los_Angeles', label: '美国太平洋时间 (UTC-8)' },
            { value: 'Europe/London', label: '伦敦时间 (UTC+0)' }
        ];

        const loadSettings = () => {
            const savedSettings = Store.get(Store.keys.SETTINGS);
            if (savedSettings) {
                Object.assign(settings, savedSettings);
            }
        };

        const saveSettings = () => {
            Store.set(Store.keys.SETTINGS, settings);
            utils.showToast('设置已保存');
        };

        const resetSettings = () => {
            if (!confirm('确定要恢复默认设置吗？')) return;

            const defaultSettings = {
                theme: 'default',
                language: 'zh-CN',
                timezone: 'Asia/Shanghai',
                notification: {
                    email: true,
                    sms: false,
                    push: true
                },
                privacy: {
                    showPhone: true,
                    showEmail: true,
                    showBirthday: false
                }
            };

            Object.assign(settings, defaultSettings);
            Store.set(Store.keys.SETTINGS, defaultSettings);
            utils.showToast('已恢复默认设置');
        };

        onMounted(() => {
            loadSettings();
        });

        return {
            settings,
            themes,
            languages,
            timezones,
            saveSettings,
            resetSettings,
            utils
        };
    },
    template: `
        <div>
            <!-- 页面标题 -->
            <div class="d-flex justify-content-between align-items-center mb-4">
                <h4>
                    <i class="bi bi-sliders me-2"></i>基础设置
                </h4>
                <div>
                    <button class="btn btn-outline-secondary me-2" @click="resetSettings">
                        <i class="bi bi-arrow-counterclockwise me-1"></i>恢复默认
                    </button>
                    <button class="btn btn-primary" @click="saveSettings">
                        <i class="bi bi-check-lg me-1"></i>保存设置
                    </button>
                </div>
            </div>

            <!-- 外观设置 -->
            <div class="card mb-4">
                <div class="card-header">
                    <i class="bi bi-palette me-2"></i>外观设置
                </div>
                <div class="card-body">
                    <div class="row mb-4">
                        <label class="col-sm-3 col-form-label">主题</label>
                        <div class="col-sm-9">
                            <div class="row g-3">
                                <div class="col-md-4" v-for="theme in themes" :key="theme.value">
                                    <div class="card h-100"
                                         :class="{ 'border-primary': settings.theme === theme.value }"
                                         style="cursor: pointer;"
                                         @click="settings.theme = theme.value">
                                        <div class="card-body text-center p-2">
                                            <div class="rounded mb-2" style="height: 60px;"
                                                 :class="{
                                                     'bg-gradient': true,
                                                     'bg-primary': theme.value === 'default',
                                                     'bg-dark': theme.value === 'dark',
                                                     'bg-light': theme.value === 'light'
                                                 }">
                                            </div>
                                            <div class="form-check mb-0">
                                                <input type="radio" class="form-check-input"
                                                       :value="theme.value"
                                                       v-model="settings.theme">
                                                <label class="form-check-label">
                                                    {{ theme.label }}
                                                </label>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="row mb-3">
                        <label class="col-sm-3 col-form-label">语言</label>
                        <div class="col-sm-9">
                            <select class="form-select" v-model="settings.language">
                                <option v-for="lang in languages" :key="lang.value" :value="lang.value">
                                    {{ lang.label }}
                                </option>
                            </select>
                            <div class="form-text">选择系统显示语言</div>
                        </div>
                    </div>
                    <div class="row">
                        <label class="col-sm-3 col-form-label">时区</label>
                        <div class="col-sm-9">
                            <select class="form-select" v-model="settings.timezone">
                                <option v-for="tz in timezones" :key="tz.value" :value="tz.value">
                                    {{ tz.label }}
                                </option>
                            </select>
                            <div class="form-text">选择您所在的时区</div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- 通知设置 -->
            <div class="card mb-4">
                <div class="card-header">
                    <i class="bi bi-bell me-2"></i>通知设置
                </div>
                <div class="card-body">
                    <p class="text-muted mb-4">选择您希望接收通知的方式</p>
                    <div class="row mb-3">
                        <label class="col-sm-3 col-form-label">邮件通知</label>
                        <div class="col-sm-9">
                            <div class="form-check form-switch">
                                <input type="checkbox" class="form-check-input" 
                                       id="emailSwitch"
                                       v-model="settings.notification.email">
                                <label class="form-check-label" for="emailSwitch">
                                    {{ settings.notification.email ? '已开启' : '已关闭' }}
                                </label>
                                <div class="form-text mt-1">
                                    接收重要事项的邮件提醒
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="row mb-3">
                        <label class="col-sm-3 col-form-label">短信通知</label>
                        <div class="col-sm-9">
                            <div class="form-check form-switch">
                                <input type="checkbox" class="form-check-input" 
                                       id="smsSwitch"
                                       v-model="settings.notification.sms">
                                <label class="form-check-label" for="smsSwitch">
                                    {{ settings.notification.sms ? '已开启' : '已关闭' }}
                                </label>
                                <div class="form-text mt-1">
                                    接收紧急事项的短信提醒（可能产生额外费用）
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="row">
                        <label class="col-sm-3 col-form-label">推送通知</label>
                        <div class="col-sm-9">
                            <div class="form-check form-switch">
                                <input type="checkbox" class="form-check-input" 
                                       id="pushSwitch"
                                       v-model="settings.notification.push">
                                <label class="form-check-label" for="pushSwitch">
                                    {{ settings.notification.push ? '已开启' : '已关闭' }}
                                </label>
                                <div class="form-text mt-1">
                                    接收浏览器推送通知
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- 隐私设置 -->
            <div class="card">
                <div class="card-header">
                    <i class="bi bi-shield-lock me-2"></i>隐私设置
                </div>
                <div class="card-body">
                    <p class="text-muted mb-4">控制您的个人信息对其他用户的可见性</p>
                    <div class="row mb-3">
                        <label class="col-sm-3 col-form-label">显示电话号码</label>
                        <div class="col-sm-9">
                            <div class="form-check form-switch">
                                <input type="checkbox" class="form-check-input" 
                                       id="showPhoneSwitch"
                                       v-model="settings.privacy.showPhone">
                                <label class="form-check-label" for="showPhoneSwitch">
                                    {{ settings.privacy.showPhone ? '对所有人可见' : '仅自己可见' }}
                                </label>
                            </div>
                        </div>
                    </div>
                    <div class="row mb-3">
                        <label class="col-sm-3 col-form-label">显示电子邮箱</label>
                        <div class="col-sm-9">
                            <div class="form-check form-switch">
                                <input type="checkbox" class="form-check-input" 
                                       id="showEmailSwitch"
                                       v-model="settings.privacy.showEmail">
                                <label class="form-check-label" for="showEmailSwitch">
                                    {{ settings.privacy.showEmail ? '对所有人可见' : '仅自己可见' }}
                                </label>
                            </div>
                        </div>
                    </div>
                    <div class="row">
                        <label class="col-sm-3 col-form-label">显示生日</label>
                        <div class="col-sm-9">
                            <div class="form-check form-switch">
                                <input type="checkbox" class="form-check-input" 
                                       id="showBirthdaySwitch"
                                       v-model="settings.privacy.showBirthday">
                                <label class="form-check-label" for="showBirthdaySwitch">
                                    {{ settings.privacy.showBirthday ? '对所有人可见' : '仅自己可见' }}
                                </label>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- 底部操作栏 -->
            <div class="mt-4 p-3 bg-white rounded shadow-sm d-flex justify-content-end gap-2">
                <button class="btn btn-outline-secondary" @click="resetSettings">
                    <i class="bi bi-arrow-counterclockwise me-1"></i>恢复默认
                </button>
                <button class="btn btn-primary" @click="saveSettings">
                    <i class="bi bi-check-lg me-1"></i>保存设置
                </button>
            </div>
        </div>
    `
};

// 注册组件
app.component('BaseSettings', BaseSettings);
