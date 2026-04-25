// 数据存储模块 - 使用 localStorage 进行本地数据持久化

const Store = {
    // 存储键名
    keys: {
        TODO_LIST: 'oa_todo_list',
        TODO_DONE: 'oa_todo_done',
        PROCESS_LIST: 'oa_process_list',
        SCHEDULE_LIST: 'oa_schedule_list',
        KNOWLEDGE_LIST: 'oa_knowledge_list',
        CONTACT_LIST: 'oa_contact_list',
        USER_INFO: 'oa_user_info',
        SETTINGS: 'oa_settings',
        SYSTEM_LOGS: 'oa_system_logs'
    },

    // 初始化数据 - 如果 localStorage 中没有数据，则使用模拟数据
    init() {
        this.initTodoList();
        this.initTodoDone();
        this.initProcessList();
        this.initScheduleList();
        this.initKnowledgeList();
        this.initContactList();
        this.initUserInfo();
        this.initSettings();
        this.initSystemLogs();
    },

    // 初始化待办事项
    initTodoList() {
        if (!localStorage.getItem(this.keys.TODO_LIST)) {
            const mockData = [
                {
                    id: 1,
                    title: '审批月度财务报表',
                    description: '请审批2024年3月份的财务报表',
                    priority: 'high',
                    status: 'pending',
                    createTime: '2024-03-15 09:00:00',
                    deadline: '2024-03-20 17:00:00',
                    creator: '张总'
                },
                {
                    id: 2,
                    title: '参加部门周会',
                    description: '下午3点参加部门周例会',
                    priority: 'medium',
                    status: 'pending',
                    createTime: '2024-03-15 10:00:00',
                    deadline: '2024-03-15 15:00:00',
                    creator: '李经理'
                },
                {
                    id: 3,
                    title: '填写季度工作总结',
                    description: '请在本周五前完成季度工作总结',
                    priority: 'low',
                    status: 'pending',
                    createTime: '2024-03-14 16:00:00',
                    deadline: '2024-03-22 17:00:00',
                    creator: '人事部'
                }
            ];
            localStorage.setItem(this.keys.TODO_LIST, JSON.stringify(mockData));
        }
    },

    // 初始化已办事项
    initTodoDone() {
        if (!localStorage.getItem(this.keys.TODO_DONE)) {
            const mockData = [
                {
                    id: 1,
                    title: '提交出差报销申请',
                    description: '提交3月份出差费用报销申请',
                    priority: 'medium',
                    status: 'completed',
                    createTime: '2024-03-10 09:00:00',
                    completeTime: '2024-03-12 14:30:00',
                    handler: '李经理'
                },
                {
                    id: 2,
                    title: '审核新员工入职申请',
                    description: '审核张三的入职申请材料',
                    priority: 'high',
                    status: 'completed',
                    createTime: '2024-03-08 11:00:00',
                    completeTime: '2024-03-09 10:00:00',
                    handler: '王主管'
                }
            ];
            localStorage.setItem(this.keys.TODO_DONE, JSON.stringify(mockData));
        }
    },

    // 初始化流程列表
    initProcessList() {
        if (!localStorage.getItem(this.keys.PROCESS_LIST)) {
            const mockData = [
                {
                    id: 1,
                    title: '请假申请流程',
                    description: '员工请假审批流程',
                    creator: '系统管理员',
                    createTime: '2024-01-01 00:00:00',
                    status: 'active',
                    steps: [
                        { id: 1, name: '提交申请', order: 1 },
                        { id: 2, name: '部门主管审批', order: 2 },
                        { id: 3, name: '人力资源确认', order: 3 }
                    ]
                },
                {
                    id: 2,
                    title: '报销申请流程',
                    description: '费用报销审批流程',
                    creator: '系统管理员',
                    createTime: '2024-01-01 00:00:00',
                    status: 'active',
                    steps: [
                        { id: 1, name: '提交申请', order: 1 },
                        { id: 2, name: '部门主管审批', order: 2 },
                        { id: 3, name: '财务审核', order: 3 },
                        { id: 4, name: '总经理审批', order: 4 }
                    ]
                },
                {
                    id: 3,
                    title: '采购申请流程',
                    description: '物资采购审批流程',
                    creator: '系统管理员',
                    createTime: '2024-02-15 10:00:00',
                    status: 'draft',
                    steps: [
                        { id: 1, name: '提交申请', order: 1 },
                        { id: 2, name: '部门主管审批', order: 2 }
                    ]
                }
            ];
            localStorage.setItem(this.keys.PROCESS_LIST, JSON.stringify(mockData));
        }
    },

    // 初始化日程列表
    initScheduleList() {
        if (!localStorage.getItem(this.keys.SCHEDULE_LIST)) {
            const today = new Date();
            const tomorrow = new Date(today);
            tomorrow.setDate(tomorrow.getDate() + 1);
            const nextWeek = new Date(today);
            nextWeek.setDate(nextWeek.getDate() + 7);

            const formatDate = (date) => {
                return date.toISOString().split('T')[0];
            };

            const mockData = [
                {
                    id: 1,
                    title: '部门周会',
                    description: '讨论本周工作进展和下周计划',
                    date: formatDate(today),
                    startTime: '09:00',
                    endTime: '10:00',
                    location: '会议室A',
                    reminder: true,
                    createTime: '2024-03-14 10:00:00'
                },
                {
                    id: 2,
                    title: '客户拜访',
                    description: '拜访ABC公司，讨论项目合作',
                    date: formatDate(tomorrow),
                    startTime: '14:00',
                    endTime: '16:00',
                    location: 'ABC公司会议室',
                    reminder: true,
                    createTime: '2024-03-13 15:00:00'
                },
                {
                    id: 3,
                    title: '季度总结会',
                    description: 'Q1季度工作总结会议',
                    date: formatDate(nextWeek),
                    startTime: '10:00',
                    endTime: '12:00',
                    location: '大会议室',
                    reminder: false,
                    createTime: '2024-03-10 09:00:00'
                }
            ];
            localStorage.setItem(this.keys.SCHEDULE_LIST, JSON.stringify(mockData));
        }
    },

    // 初始化知识库
    initKnowledgeList() {
        if (!localStorage.getItem(this.keys.KNOWLEDGE_LIST)) {
            const mockData = [
                {
                    id: 1,
                    title: 'OA系统使用指南',
                    content: '本文档详细介绍了OA系统的各项功能和使用方法，包括个人事项管理、流程审批、日程安排等。',
                    category: '系统使用',
                    tags: ['OA', '指南', '入门'],
                    author: '系统管理员',
                    createTime: '2024-01-01 10:00:00',
                    updateTime: '2024-03-01 15:00:00',
                    viewCount: 156
                },
                {
                    id: 2,
                    title: '请假流程操作说明',
                    content: '详细说明如何在OA系统中发起请假申请，包括填写申请单、选择请假类型、上传证明材料等步骤。',
                    category: '流程管理',
                    tags: ['请假', '流程', '审批'],
                    author: '人力资源部',
                    createTime: '2024-01-15 14:00:00',
                    updateTime: '2024-02-20 10:00:00',
                    viewCount: 89
                },
                {
                    id: 3,
                    title: '项目管理最佳实践',
                    content: '分享项目管理中的最佳实践经验，包括需求分析、进度控制、风险管理等方面的实用技巧。',
                    category: '工作方法',
                    tags: ['项目管理', '最佳实践', '效率'],
                    author: '项目管理部',
                    createTime: '2024-02-01 09:00:00',
                    updateTime: '2024-03-10 11:00:00',
                    viewCount: 234
                }
            ];
            localStorage.setItem(this.keys.KNOWLEDGE_LIST, JSON.stringify(mockData));
        }
    },

    // 初始化通讯录
    initContactList() {
        if (!localStorage.getItem(this.keys.CONTACT_LIST)) {
            const mockData = [
                {
                    id: 1,
                    name: '张三',
                    avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=professional%20male%20employee%20portrait%20headshot&image_size=square',
                    department: '技术部',
                    position: '高级工程师',
                    phone: '13800138001',
                    email: 'zhangsan@company.com',
                    office: '301室',
                    status: 'online'
                },
                {
                    id: 2,
                    name: '李四',
                    avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=professional%20female%20employee%20portrait%20headshot&image_size=square',
                    department: '市场部',
                    position: '市场经理',
                    phone: '13800138002',
                    email: 'lisi@company.com',
                    office: '201室',
                    status: 'online'
                },
                {
                    id: 3,
                    name: '王五',
                    avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=professional%20male%20manager%20portrait%20headshot&image_size=square',
                    department: '财务部',
                    position: '财务总监',
                    phone: '13800138003',
                    email: 'wangwu@company.com',
                    office: '401室',
                    status: 'offline'
                },
                {
                    id: 4,
                    name: '赵六',
                    avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=professional%20female%20hr%20portrait%20headshot&image_size=square',
                    department: '人力资源部',
                    position: 'HR经理',
                    phone: '13800138004',
                    email: 'zhaoliu@company.com',
                    office: '101室',
                    status: 'busy'
                }
            ];
            localStorage.setItem(this.keys.CONTACT_LIST, JSON.stringify(mockData));
        }
    },

    // 初始化用户信息
    initUserInfo() {
        if (!localStorage.getItem(this.keys.USER_INFO)) {
            const mockData = {
                id: 1,
                username: 'admin',
                name: '系统管理员',
                avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=professional%20male%20system%20administrator%20portrait%20headshot&image_size=square',
                department: '系统管理部',
                position: '系统管理员',
                phone: '13800000000',
                email: 'admin@company.com',
                office: '501室',
                joinDate: '2020-01-01',
                birthday: '1990-01-01',
                gender: 'male'
            };
            localStorage.setItem(this.keys.USER_INFO, JSON.stringify(mockData));
        }
    },

    // 初始化系统设置
    initSettings() {
        if (!localStorage.getItem(this.keys.SETTINGS)) {
            const mockData = {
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
            localStorage.setItem(this.keys.SETTINGS, JSON.stringify(mockData));
        }
    },

    // 初始化系统日志
    initSystemLogs() {
        if (!localStorage.getItem(this.keys.SYSTEM_LOGS)) {
            const mockData = [
                {
                    id: 1,
                    type: 'login',
                    user: '系统管理员',
                    action: '用户登录',
                    detail: 'IP: 192.168.1.100',
                    time: '2024-03-15 08:30:00',
                    status: 'success'
                },
                {
                    id: 2,
                    type: 'operation',
                    user: '张三',
                    action: '发起请假申请',
                    detail: '申请单号: QJ20240315001',
                    time: '2024-03-15 09:15:00',
                    status: 'success'
                },
                {
                    id: 3,
                    type: 'system',
                    user: '系统',
                    action: '系统维护',
                    detail: '数据库备份完成',
                    time: '2024-03-15 02:00:00',
                    status: 'success'
                },
                {
                    id: 4,
                    type: 'error',
                    user: '李四',
                    action: '上传文件失败',
                    detail: '文件大小超出限制',
                    time: '2024-03-14 16:45:00',
                    status: 'failed'
                }
            ];
            localStorage.setItem(this.keys.SYSTEM_LOGS, JSON.stringify(mockData));
        }
    },

    // 获取数据
    get(key) {
        const data = localStorage.getItem(key);
        return data ? JSON.parse(data) : null;
    },

    // 保存数据
    set(key, data) {
        localStorage.setItem(key, JSON.stringify(data));
    },

    // 生成唯一ID
    generateId() {
        return Date.now() + Math.random().toString(36).substr(2, 9);
    },

    // 获取当前时间
    getCurrentTime() {
        const now = new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const day = String(now.getDate()).padStart(2, '0');
        const hours = String(now.getHours()).padStart(2, '0');
        const minutes = String(now.getMinutes()).padStart(2, '0');
        const seconds = String(now.getSeconds()).padStart(2, '0');
        return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
    }
};

// 初始化存储
Store.init();

// 将 Store 暴露到全局
window.Store = Store;
