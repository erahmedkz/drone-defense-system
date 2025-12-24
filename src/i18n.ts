// src/i18n.ts
// Complete internationalization for Drone Defense System

export type Language = 'en' | 'ru' | 'kk';

export type TranslationKey =
  // Navigation
  | 'nav.command_center'
  | 'nav.missions'
  | 'nav.analytics'
  | 'nav.sensor_network'
  | 'nav.incidents'
  | 'nav.system_calibration'
  | 'nav.profile'
  // Header
  | 'header.product_name'
  | 'header.tagline'
  | 'header.system_label'
  | 'header.online'
  | 'header.offline'
  | 'header.operator_role'
  | 'header.console_name'
  | 'header.notifications'
  | 'header.menu'
  // Login/Register
  | 'login.title'
  | 'login.subtitle'
  | 'login.email_label'
  | 'login.password_label'
  | 'login.button'
  | 'login.error_invalid_credentials'
  | 'login.no_account'
  | 'login.register_link'
  | 'register.title'
  | 'register.subtitle'
  | 'register.name_label'
  | 'register.button'
  | 'register.have_account'
  | 'register.login_link'
  // Profile
  | 'profile.title'
  | 'profile.subtitle'
  | 'profile.email_label'
  | 'profile.role'
  | 'profile.member_since'
  | 'profile.last_login'
  | 'profile.upload_photo'
  | 'profile.change_password'
  | 'profile.current_password'
  | 'profile.new_password'
  | 'profile.confirm_password'
  | 'profile.update_password'
  | 'profile.logout'
  | 'profile.session_info'
  | 'profile.preferences'
  // Command Center
  | 'center.title'
  | 'center.status_banner'
  | 'center.threat_level'
  | 'center.active_detections'
  | 'center.stations_online'
  | 'center.all_clear'
  | 'center.low'
  | 'center.moderate'
  | 'center.high'
  | 'center.critical'
  | 'center.active_alerts'
  | 'center.system_log'
  | 'center.clear_log'
  | 'center.no_alerts'
  | 'center.radar'
  // Settings
  | 'settings.title'
  | 'settings.subtitle'
  | 'settings.detection'
  | 'settings.alerts'
  | 'settings.security'
  | 'settings.system'
  | 'settings.api'
  | 'settings.save'
  | 'settings.reset'
  | 'settings.saved_success'
  | 'settings.reset_confirm'
  | 'settings.language'
  | 'settings.theme'
  | 'settings.theme_dark'
  | 'settings.theme_light'
  | 'settings.auto_logout'
  | 'settings.auto_logout_desc'
  | 'settings.sensitivity'
  | 'settings.sensitivity_desc'
  | 'settings.auto_classify'
  | 'settings.threat_threshold'
  | 'settings.tracking_mode'
  | 'settings.audio_alerts'
  | 'settings.email_notifications'
  | 'settings.alert_delay'
  | 'settings.session_timeout'
  | 'settings.two_factor'
  | 'settings.api_key'
  | 'settings.regenerate'
  | 'settings.visual_detection'
  | 'settings.acoustic_detection'
  | 'settings.rf_detection'
  // Analytics
  | 'analytics.title'
  | 'analytics.total_detections'
  | 'analytics.critical_high'
  | 'analytics.detection_rate'
  | 'analytics.false_positive'
  | 'analytics.detections_over_time'
  | 'analytics.top_stations'
  | 'analytics.classification'
  | 'analytics.method_breakdown'
  | 'analytics.heatmap'
  | 'analytics.period'
  | 'analytics.per_hour'
  | 'analytics.vs_previous'
  // Incidents
  | 'incidents.title'
  | 'incidents.create'
  | 'incidents.search'
  | 'incidents.status'
  | 'incidents.severity'
  | 'incidents.type'
  | 'incidents.open'
  | 'incidents.in_progress'
  | 'incidents.resolved'
  | 'incidents.closed'
  | 'incidents.view_details'
  | 'incidents.add_note'
  | 'incidents.add_update'
  | 'incidents.close_incident'
  | 'incidents.description'
  | 'incidents.location'
  | 'incidents.assigned_to'
  | 'incidents.created_at'
  | 'incidents.updated_at'
  | 'incidents.generate_report'
  | 'incidents.no_incidents'
  | 'incidents.back'
  // Sensors
  | 'sensors.title'
  | 'sensors.network_health'
  | 'sensors.coverage'
  | 'sensors.station_status'
  | 'sensors.online'
  | 'sensors.degraded'
  | 'sensors.offline'
  | 'sensors.station_list'
  | 'sensors.view'
  | 'sensors.calibrate'
  | 'sensors.reboot'
  | 'sensors.config'
  | 'sensors.diagnostics'
  | 'sensors.uptime'
  | 'sensors.last_detection'
  | 'sensors.sensors_active'
  // Logs/Missions
  | 'logs.title'
  | 'logs.search'
  | 'logs.search_placeholder'
  | 'logs.threat_level'
  | 'logs.station'
  | 'logs.method'
  | 'logs.status'
  | 'logs.reset'
  | 'logs.export_csv'
  | 'logs.export_json'
  | 'logs.detection_id'
  | 'logs.timestamp'
  | 'logs.actions'
  | 'logs.type'
  | 'logs.confidence'
  | 'logs.no_detections'
  | 'logs.view_on_map'
  | 'logs.create_incident'
  | 'logs.view_details'
  // Detection details
  | 'detection.details'
  | 'detection.classification'
  | 'detection.location'
  | 'detection.altitude'
  | 'detection.speed'
  | 'detection.heading'
  | 'detection.methods'
  | 'detection.visual'
  | 'detection.acoustic'
  | 'detection.rf'
  | 'detection.active'
  | 'detection.neutralized'
  | 'detection.false_positive'
  // Common
  | 'common.all'
  | 'common.yes'
  | 'common.no'
  | 'common.cancel'
  | 'common.confirm'
  | 'common.close'
  | 'common.loading'
  | 'common.error'
  | 'common.success'
  | 'common.active'
  | 'common.inactive'
  | 'common.save'
  | 'common.delete'
  | 'common.edit'
  | 'common.view'
  | 'common.back'
  | 'common.next'
  | 'common.previous'
  | 'common.search'
  | 'common.filter'
  | 'common.export'
  | 'common.import'
  | 'common.refresh'
  | 'common.settings'
  | 'common.actions'
  | 'common.details'
  | 'common.submit'
  | 'common.update'
  // Threat levels
  | 'threat.low'
  | 'threat.moderate'
  | 'threat.high'
  | 'threat.critical'
  // Drone types
  | 'drone.quadcopter'
  | 'drone.hexacopter'
  | 'drone.fixed_wing'
  | 'drone.unknown'
  // Time
  | 'time.seconds'
  | 'time.minutes'
  | 'time.hours'
  | 'time.days'
  | 'time.ago'
  | 'time.just_now';

const messages: Record<Language, Record<TranslationKey, string>> = {
  en: {
    // Navigation
    'nav.command_center': 'Center',
    'nav.missions': 'Logs',
    'nav.analytics': 'Analytics',
    'nav.sensor_network': 'Sensors',
    'nav.incidents': 'Incidents',
    'nav.system_calibration': 'Settings',
    'nav.profile': 'Profile',
    // Header
    'header.product_name': 'DRONE DEFENSE',
    'header.tagline': 'Defense Console',
    'header.system_label': 'System',
    'header.online': 'Online',
    'header.offline': 'Offline',
    'header.operator_role': 'Operator',
    'header.console_name': 'Alpha Console',
    'header.notifications': 'Notifications',
    'header.menu': 'Menu',
    // Login
    'login.title': 'Secure Access',
    'login.subtitle': 'Authorized personnel only',
    'login.email_label': 'Operational Email',
    'login.password_label': 'Password',
    'login.button': 'Enter',
    'login.error_invalid_credentials': 'Invalid credentials. Check email and password.',
    'login.no_account': "Don't have an account?",
    'login.register_link': 'Register',
    'register.title': 'Create Account',
    'register.subtitle': 'New operator registration',
    'register.name_label': 'Operator Name',
    'register.button': 'Register',
    'register.have_account': 'Already have an account?',
    'register.login_link': 'Login',
    // Profile
    'profile.title': 'Profile',
    'profile.subtitle': 'Session & interface',
    'profile.email_label': 'Signed in as',
    'profile.role': 'Role',
    'profile.member_since': 'Member since',
    'profile.last_login': 'Last login',
    'profile.upload_photo': 'Upload Photo',
    'profile.change_password': 'Change Password',
    'profile.current_password': 'Current Password',
    'profile.new_password': 'New Password',
    'profile.confirm_password': 'Confirm Password',
    'profile.update_password': 'Update Password',
    'profile.logout': 'Logout',
    'profile.session_info': 'Session Info',
    'profile.preferences': 'Preferences',
    // Command Center
    'center.title': 'Command Center',
    'center.status_banner': 'Status Banner',
    'center.threat_level': 'Threat Level',
    'center.active_detections': 'Active Detections',
    'center.stations_online': 'Stations Online',
    'center.all_clear': 'All Clear',
    'center.low': 'Low',
    'center.moderate': 'Moderate',
    'center.high': 'High',
    'center.critical': 'Critical',
    'center.active_alerts': 'Active Alerts',
    'center.system_log': 'System Log',
    'center.clear_log': 'Clear Log',
    'center.no_alerts': 'No active alerts',
    'center.radar': 'Radar',
    // Settings
    'settings.title': 'System Settings',
    'settings.subtitle': 'Configure detection parameters, alerts, and system preferences',
    'settings.detection': 'Detection',
    'settings.alerts': 'Alerts',
    'settings.security': 'Security',
    'settings.system': 'System',
    'settings.api': 'API',
    'settings.save': 'Save Settings',
    'settings.reset': 'Reset to Defaults',
    'settings.saved_success': 'Settings saved successfully!',
    'settings.reset_confirm': 'Are you sure you want to reset all settings?',
    'settings.language': 'Language',
    'settings.theme': 'Theme',
    'settings.theme_dark': 'Dark',
    'settings.theme_light': 'Light',
    'settings.auto_logout': 'Auto Logout',
    'settings.auto_logout_desc': 'Automatically logout after inactivity',
    'settings.sensitivity': 'Detection Sensitivity',
    'settings.sensitivity_desc': 'Higher values detect more targets',
    'settings.auto_classify': 'Auto Classification',
    'settings.threat_threshold': 'Threat Alert Threshold',
    'settings.tracking_mode': 'Tracking Mode',
    'settings.audio_alerts': 'Audio Alerts',
    'settings.email_notifications': 'Email Notifications',
    'settings.alert_delay': 'Alert Delay',
    'settings.session_timeout': 'Session Timeout',
    'settings.two_factor': 'Two-Factor Authentication',
    'settings.api_key': 'API Key',
    'settings.regenerate': 'Regenerate',
    'settings.visual_detection': 'Visual Detection',
    'settings.acoustic_detection': 'Acoustic Detection',
    'settings.rf_detection': 'RF Detection',
    // Analytics
    'analytics.title': 'Analytics',
    'analytics.total_detections': 'Total Detections',
    'analytics.critical_high': 'Critical/High Threats',
    'analytics.detection_rate': 'Average Detection Rate',
    'analytics.false_positive': 'False Positive Rate',
    'analytics.detections_over_time': 'Detections Over Time',
    'analytics.top_stations': 'Top Detection Stations',
    'analytics.classification': 'Classification Breakdown',
    'analytics.method_breakdown': 'Detection Method Breakdown',
    'analytics.heatmap': 'Threat Heatmap',
    'analytics.period': 'Period',
    'analytics.per_hour': 'detections per hour',
    'analytics.vs_previous': 'vs previous',
    // Incidents
    'incidents.title': 'Incidents',
    'incidents.create': 'Create Incident',
    'incidents.search': 'Search incidents...',
    'incidents.status': 'Status',
    'incidents.severity': 'Severity',
    'incidents.type': 'Type',
    'incidents.open': 'Open',
    'incidents.in_progress': 'In Progress',
    'incidents.resolved': 'Resolved',
    'incidents.closed': 'Closed',
    'incidents.view_details': 'View Details',
    'incidents.add_note': 'Add Note',
    'incidents.add_update': 'Add Update',
    'incidents.close_incident': 'Close Incident',
    'incidents.description': 'Description',
    'incidents.location': 'Location',
    'incidents.assigned_to': 'Assigned To',
    'incidents.created_at': 'Created At',
    'incidents.updated_at': 'Updated At',
    'incidents.generate_report': 'Generate Report',
    'incidents.no_incidents': 'No incidents found',
    'incidents.back': 'Back to list',
    // Sensors
    'sensors.title': 'Sensor Network',
    'sensors.network_health': 'Network Health',
    'sensors.coverage': 'Sensor Coverage',
    'sensors.station_status': 'Station Status',
    'sensors.online': 'Online',
    'sensors.degraded': 'Degraded',
    'sensors.offline': 'Offline',
    'sensors.station_list': 'Station List',
    'sensors.view': 'View',
    'sensors.calibrate': 'Calibrate',
    'sensors.reboot': 'Reboot',
    'sensors.config': 'Config',
    'sensors.diagnostics': 'Diagnostics',
    'sensors.uptime': 'Uptime',
    'sensors.last_detection': 'Last Detection',
    'sensors.sensors_active': 'Sensors Active',
    // Logs
    'logs.title': 'Mission Logs',
    'logs.search': 'Search',
    'logs.search_placeholder': 'ID, drone type, station',
    'logs.threat_level': 'Threat Level',
    'logs.station': 'Station',
    'logs.method': 'Method',
    'logs.status': 'Status',
    'logs.reset': 'Reset',
    'logs.export_csv': 'Export CSV',
    'logs.export_json': 'Export JSON',
    'logs.detection_id': 'Detection ID',
    'logs.timestamp': 'Timestamp',
    'logs.actions': 'Actions',
    'logs.type': 'Type',
    'logs.confidence': 'Confidence',
    'logs.no_detections': 'No detections found',
    'logs.view_on_map': 'View on Map',
    'logs.create_incident': 'Create Incident',
    'logs.view_details': 'View Details',
    // Detection
    'detection.details': 'Detection Details',
    'detection.classification': 'Classification',
    'detection.location': 'Location',
    'detection.altitude': 'Altitude',
    'detection.speed': 'Speed',
    'detection.heading': 'Heading',
    'detection.methods': 'Detection Methods',
    'detection.visual': 'Visual',
    'detection.acoustic': 'Acoustic',
    'detection.rf': 'RF Signal',
    'detection.active': 'Active',
    'detection.neutralized': 'Neutralized',
    'detection.false_positive': 'False Positive',
    // Common
    'common.all': 'All',
    'common.yes': 'Yes',
    'common.no': 'No',
    'common.cancel': 'Cancel',
    'common.confirm': 'Confirm',
    'common.close': 'Close',
    'common.loading': 'Loading...',
    'common.error': 'Error',
    'common.success': 'Success',
    'common.active': 'Active',
    'common.inactive': 'Inactive',
    'common.save': 'Save',
    'common.delete': 'Delete',
    'common.edit': 'Edit',
    'common.view': 'View',
    'common.back': 'Back',
    'common.next': 'Next',
    'common.previous': 'Previous',
    'common.search': 'Search',
    'common.filter': 'Filter',
    'common.export': 'Export',
    'common.import': 'Import',
    'common.refresh': 'Refresh',
    'common.settings': 'Settings',
    'common.actions': 'Actions',
    'common.details': 'Details',
    'common.submit': 'Submit',
    'common.update': 'Update',
    // Threats
    'threat.low': 'Low',
    'threat.moderate': 'Moderate',
    'threat.high': 'High',
    'threat.critical': 'Critical',
    // Drones
    'drone.quadcopter': 'Quadcopter',
    'drone.hexacopter': 'Hexacopter',
    'drone.fixed_wing': 'Fixed Wing',
    'drone.unknown': 'Unknown',
    // Time
    'time.seconds': 'seconds',
    'time.minutes': 'minutes',
    'time.hours': 'hours',
    'time.days': 'days',
    'time.ago': 'ago',
    'time.just_now': 'Just now',
  },
  ru: {
    // Navigation
    'nav.command_center': 'Центр',
    'nav.missions': 'Журнал',
    'nav.analytics': 'Аналитика',
    'nav.sensor_network': 'Сенсоры',
    'nav.incidents': 'Инциденты',
    'nav.system_calibration': 'Настройки',
    'nav.profile': 'Профиль',
    // Header
    'header.product_name': 'DRONE DEFENSE',
    'header.tagline': 'Консоль обороны',
    'header.system_label': 'Система',
    'header.online': 'В сети',
    'header.offline': 'Отключено',
    'header.operator_role': 'Оператор',
    'header.console_name': 'Консоль Альфа',
    'header.notifications': 'Уведомления',
    'header.menu': 'Меню',
    // Login
    'login.title': 'Безопасный вход',
    'login.subtitle': 'Только для персонала',
    'login.email_label': 'Рабочая почта',
    'login.password_label': 'Пароль',
    'login.button': 'Войти',
    'login.error_invalid_credentials': 'Неверный логин или пароль.',
    'login.no_account': 'Нет аккаунта?',
    'login.register_link': 'Регистрация',
    'register.title': 'Создание аккаунта',
    'register.subtitle': 'Регистрация оператора',
    'register.name_label': 'Имя оператора',
    'register.button': 'Зарегистрироваться',
    'register.have_account': 'Уже есть аккаунт?',
    'register.login_link': 'Войти',
    // Profile
    'profile.title': 'Профиль',
    'profile.subtitle': 'Сессия и интерфейс',
    'profile.email_label': 'Вы вошли как',
    'profile.role': 'Роль',
    'profile.member_since': 'Участник с',
    'profile.last_login': 'Последний вход',
    'profile.upload_photo': 'Загрузить фото',
    'profile.change_password': 'Изменить пароль',
    'profile.current_password': 'Текущий пароль',
    'profile.new_password': 'Новый пароль',
    'profile.confirm_password': 'Подтвердите пароль',
    'profile.update_password': 'Обновить пароль',
    'profile.logout': 'Выйти',
    'profile.session_info': 'Информация о сессии',
    'profile.preferences': 'Настройки',
    // Command Center
    'center.title': 'Командный центр',
    'center.status_banner': 'Статус',
    'center.threat_level': 'Уровень угрозы',
    'center.active_detections': 'Активные обнаружения',
    'center.stations_online': 'Станций онлайн',
    'center.all_clear': 'Чисто',
    'center.low': 'Низкий',
    'center.moderate': 'Средний',
    'center.high': 'Высокий',
    'center.critical': 'Критический',
    'center.active_alerts': 'Активные оповещения',
    'center.system_log': 'Системный журнал',
    'center.clear_log': 'Очистить журнал',
    'center.no_alerts': 'Нет активных оповещений',
    'center.radar': 'Радар',
    // Settings
    'settings.title': 'Настройки системы',
    'settings.subtitle': 'Параметры обнаружения, оповещений и предпочтения',
    'settings.detection': 'Обнаружение',
    'settings.alerts': 'Оповещения',
    'settings.security': 'Безопасность',
    'settings.system': 'Система',
    'settings.api': 'API',
    'settings.save': 'Сохранить',
    'settings.reset': 'Сбросить',
    'settings.saved_success': 'Настройки сохранены!',
    'settings.reset_confirm': 'Сбросить все настройки?',
    'settings.language': 'Язык',
    'settings.theme': 'Тема',
    'settings.theme_dark': 'Тёмная',
    'settings.theme_light': 'Светлая',
    'settings.auto_logout': 'Автовыход',
    'settings.auto_logout_desc': 'Автоматический выход при бездействии',
    'settings.sensitivity': 'Чувствительность',
    'settings.sensitivity_desc': 'Выше значение - больше обнаружений',
    'settings.auto_classify': 'Автоклассификация',
    'settings.threat_threshold': 'Порог угрозы',
    'settings.tracking_mode': 'Режим отслеживания',
    'settings.audio_alerts': 'Звуковые оповещения',
    'settings.email_notifications': 'Email уведомления',
    'settings.alert_delay': 'Задержка оповещений',
    'settings.session_timeout': 'Таймаут сессии',
    'settings.two_factor': 'Двухфакторная аутентификация',
    'settings.api_key': 'API ключ',
    'settings.regenerate': 'Перегенерировать',
    'settings.visual_detection': 'Визуальное обнаружение',
    'settings.acoustic_detection': 'Акустическое обнаружение',
    'settings.rf_detection': 'RF обнаружение',
    // Analytics
    'analytics.title': 'Аналитика',
    'analytics.total_detections': 'Всего обнаружений',
    'analytics.critical_high': 'Критические/Высокие угрозы',
    'analytics.detection_rate': 'Средняя скорость обнаружения',
    'analytics.false_positive': 'Ложные срабатывания',
    'analytics.detections_over_time': 'Обнаружения по времени',
    'analytics.top_stations': 'Топ станций',
    'analytics.classification': 'Классификация',
    'analytics.method_breakdown': 'Методы обнаружения',
    'analytics.heatmap': 'Тепловая карта угроз',
    'analytics.period': 'Период',
    'analytics.per_hour': 'обнаружений в час',
    'analytics.vs_previous': 'к предыдущему',
    // Incidents
    'incidents.title': 'Инциденты',
    'incidents.create': 'Создать инцидент',
    'incidents.search': 'Поиск инцидентов...',
    'incidents.status': 'Статус',
    'incidents.severity': 'Серьёзность',
    'incidents.type': 'Тип',
    'incidents.open': 'Открыт',
    'incidents.in_progress': 'В работе',
    'incidents.resolved': 'Решён',
    'incidents.closed': 'Закрыт',
    'incidents.view_details': 'Подробнее',
    'incidents.add_note': 'Добавить заметку',
    'incidents.add_update': 'Обновить',
    'incidents.close_incident': 'Закрыть инцидент',
    'incidents.description': 'Описание',
    'incidents.location': 'Местоположение',
    'incidents.assigned_to': 'Назначен',
    'incidents.created_at': 'Создан',
    'incidents.updated_at': 'Обновлён',
    'incidents.generate_report': 'Сформировать отчёт',
    'incidents.no_incidents': 'Инциденты не найдены',
    'incidents.back': 'Назад к списку',
    // Sensors
    'sensors.title': 'Сеть сенсоров',
    'sensors.network_health': 'Здоровье сети',
    'sensors.coverage': 'Покрытие датчиков',
    'sensors.station_status': 'Статус станций',
    'sensors.online': 'Онлайн',
    'sensors.degraded': 'Ухудшено',
    'sensors.offline': 'Офлайн',
    'sensors.station_list': 'Список станций',
    'sensors.view': 'Просмотр',
    'sensors.calibrate': 'Калибровка',
    'sensors.reboot': 'Перезагрузка',
    'sensors.config': 'Настройка',
    'sensors.diagnostics': 'Диагностика',
    'sensors.uptime': 'Время работы',
    'sensors.last_detection': 'Последнее обнаружение',
    'sensors.sensors_active': 'Датчиков активно',
    // Logs
    'logs.title': 'Журнал миссий',
    'logs.search': 'Поиск',
    'logs.search_placeholder': 'ID, тип дрона, станция',
    'logs.threat_level': 'Уровень угрозы',
    'logs.station': 'Станция',
    'logs.method': 'Метод',
    'logs.status': 'Статус',
    'logs.reset': 'Сброс',
    'logs.export_csv': 'Экспорт CSV',
    'logs.export_json': 'Экспорт JSON',
    'logs.detection_id': 'ID обнаружения',
    'logs.timestamp': 'Время',
    'logs.actions': 'Действия',
    'logs.type': 'Тип',
    'logs.confidence': 'Уверенность',
    'logs.no_detections': 'Обнаружения не найдены',
    'logs.view_on_map': 'На карте',
    'logs.create_incident': 'Создать инцидент',
    'logs.view_details': 'Подробнее',
    // Detection
    'detection.details': 'Детали обнаружения',
    'detection.classification': 'Классификация',
    'detection.location': 'Местоположение',
    'detection.altitude': 'Высота',
    'detection.speed': 'Скорость',
    'detection.heading': 'Направление',
    'detection.methods': 'Методы обнаружения',
    'detection.visual': 'Визуальный',
    'detection.acoustic': 'Акустический',
    'detection.rf': 'RF сигнал',
    'detection.active': 'Активен',
    'detection.neutralized': 'Нейтрализован',
    'detection.false_positive': 'Ложное срабатывание',
    // Common
    'common.all': 'Все',
    'common.yes': 'Да',
    'common.no': 'Нет',
    'common.cancel': 'Отмена',
    'common.confirm': 'Подтвердить',
    'common.close': 'Закрыть',
    'common.loading': 'Загрузка...',
    'common.error': 'Ошибка',
    'common.success': 'Успешно',
    'common.active': 'Активно',
    'common.inactive': 'Неактивно',
    'common.save': 'Сохранить',
    'common.delete': 'Удалить',
    'common.edit': 'Редактировать',
    'common.view': 'Просмотр',
    'common.back': 'Назад',
    'common.next': 'Далее',
    'common.previous': 'Назад',
    'common.search': 'Поиск',
    'common.filter': 'Фильтр',
    'common.export': 'Экспорт',
    'common.import': 'Импорт',
    'common.refresh': 'Обновить',
    'common.settings': 'Настройки',
    'common.actions': 'Действия',
    'common.details': 'Детали',
    'common.submit': 'Отправить',
    'common.update': 'Обновить',
    // Threats
    'threat.low': 'Низкий',
    'threat.moderate': 'Средний',
    'threat.high': 'Высокий',
    'threat.critical': 'Критический',
    // Drones
    'drone.quadcopter': 'Квадрокоптер',
    'drone.hexacopter': 'Гексакоптер',
    'drone.fixed_wing': 'Самолётный',
    'drone.unknown': 'Неизвестно',
    // Time
    'time.seconds': 'сек',
    'time.minutes': 'мин',
    'time.hours': 'ч',
    'time.days': 'дн',
    'time.ago': 'назад',
    'time.just_now': 'Только что',
  },
  kk: {
    // Navigation
    'nav.command_center': 'Орталық',
    'nav.missions': 'Журнал',
    'nav.analytics': 'Аналитика',
    'nav.sensor_network': 'Сенсорлар',
    'nav.incidents': 'Инциденттер',
    'nav.system_calibration': 'Баптау',
    'nav.profile': 'Профиль',
    // Header
    'header.product_name': 'DRONE DEFENSE',
    'header.tagline': 'Қорғаныс консолі',
    'header.system_label': 'Жүйе',
    'header.online': 'Желіде',
    'header.offline': 'Өшірулі',
    'header.operator_role': 'Оператор',
    'header.console_name': 'Альфа консоль',
    'header.notifications': 'Хабарламалар',
    'header.menu': 'Мәзір',
    // Login
    'login.title': 'Қауіпсіз кіру',
    'login.subtitle': 'Тек рұқсат етілгендерге',
    'login.email_label': 'Жұмыс поштасы',
    'login.password_label': 'Құпиясөз',
    'login.button': 'Кіру',
    'login.error_invalid_credentials': 'Логин немесе құпиясөз дұрыс емес.',
    'login.no_account': 'Аккаунт жоқ па?',
    'login.register_link': 'Тіркелу',
    'register.title': 'Аккаунт құру',
    'register.subtitle': 'Жаңа оператор тіркеу',
    'register.name_label': 'Оператор аты',
    'register.button': 'Тіркелу',
    'register.have_account': 'Аккаунт бар ма?',
    'register.login_link': 'Кіру',
    // Profile
    'profile.title': 'Профиль',
    'profile.subtitle': 'Сессия және интерфейс',
    'profile.email_label': 'Сіз ретінде кірдіңіз',
    'profile.role': 'Рөл',
    'profile.member_since': 'Қосылған күні',
    'profile.last_login': 'Соңғы кіру',
    'profile.upload_photo': 'Фото жүктеу',
    'profile.change_password': 'Құпиясөзді өзгерту',
    'profile.current_password': 'Ағымдағы құпиясөз',
    'profile.new_password': 'Жаңа құпиясөз',
    'profile.confirm_password': 'Құпиясөзді растау',
    'profile.update_password': 'Құпиясөзді жаңарту',
    'profile.logout': 'Шығу',
    'profile.session_info': 'Сессия ақпараты',
    'profile.preferences': 'Параметрлер',
    // Command Center
    'center.title': 'Командалық орталық',
    'center.status_banner': 'Күй',
    'center.threat_level': 'Қауіп деңгейі',
    'center.active_detections': 'Белсенді анықтаулар',
    'center.stations_online': 'Станциялар онлайн',
    'center.all_clear': 'Таза',
    'center.low': 'Төмен',
    'center.moderate': 'Орташа',
    'center.high': 'Жоғары',
    'center.critical': 'Сыни',
    'center.active_alerts': 'Белсенді ескертулер',
    'center.system_log': 'Жүйе журналы',
    'center.clear_log': 'Журналды тазалау',
    'center.no_alerts': 'Белсенді ескертулер жоқ',
    'center.radar': 'Радар',
    // Settings
    'settings.title': 'Жүйе параметрлері',
    'settings.subtitle': 'Анықтау, ескертулер және жүйе параметрлері',
    'settings.detection': 'Анықтау',
    'settings.alerts': 'Ескертулер',
    'settings.security': 'Қауіпсіздік',
    'settings.system': 'Жүйе',
    'settings.api': 'API',
    'settings.save': 'Сақтау',
    'settings.reset': 'Қалпына келтіру',
    'settings.saved_success': 'Параметрлер сақталды!',
    'settings.reset_confirm': 'Барлық параметрлерді қалпына келтіру?',
    'settings.language': 'Тіл',
    'settings.theme': 'Тақырып',
    'settings.theme_dark': 'Қараңғы',
    'settings.theme_light': 'Жарық',
    'settings.auto_logout': 'Автошығу',
    'settings.auto_logout_desc': 'Белсенділік болмаған кезде автоматты шығу',
    'settings.sensitivity': 'Сезімталдық',
    'settings.sensitivity_desc': 'Жоғары мән - көп анықтаулар',
    'settings.auto_classify': 'Автоклассификация',
    'settings.threat_threshold': 'Қауіп шегі',
    'settings.tracking_mode': 'Бақылау режимі',
    'settings.audio_alerts': 'Дыбыстық ескертулер',
    'settings.email_notifications': 'Email хабарламалар',
    'settings.alert_delay': 'Ескерту кідірісі',
    'settings.session_timeout': 'Сессия уақыты',
    'settings.two_factor': 'Екі факторлы аутентификация',
    'settings.api_key': 'API кілті',
    'settings.regenerate': 'Қайта генерациялау',
    'settings.visual_detection': 'Визуалды анықтау',
    'settings.acoustic_detection': 'Акустикалық анықтау',
    'settings.rf_detection': 'RF анықтау',
    // Analytics
    'analytics.title': 'Аналитика',
    'analytics.total_detections': 'Барлық анықтаулар',
    'analytics.critical_high': 'Сыни/Жоғары қауіптер',
    'analytics.detection_rate': 'Орташа анықтау жылдамдығы',
    'analytics.false_positive': 'Жалған оң',
    'analytics.detections_over_time': 'Уақыт бойынша анықтаулар',
    'analytics.top_stations': 'Топ станциялар',
    'analytics.classification': 'Классификация',
    'analytics.method_breakdown': 'Анықтау әдістері',
    'analytics.heatmap': 'Қауіп картасы',
    'analytics.period': 'Кезең',
    'analytics.per_hour': 'сағатына анықтаулар',
    'analytics.vs_previous': 'алдыңғыға қарағанда',
    // Incidents
    'incidents.title': 'Инциденттер',
    'incidents.create': 'Инцидент құру',
    'incidents.search': 'Инциденттерді іздеу...',
    'incidents.status': 'Күй',
    'incidents.severity': 'Маңыздылық',
    'incidents.type': 'Түрі',
    'incidents.open': 'Ашық',
    'incidents.in_progress': 'Жұмыста',
    'incidents.resolved': 'Шешілді',
    'incidents.closed': 'Жабық',
    'incidents.view_details': 'Толығырақ',
    'incidents.add_note': 'Жазба қосу',
    'incidents.add_update': 'Жаңарту қосу',
    'incidents.close_incident': 'Инцидентті жабу',
    'incidents.description': 'Сипаттама',
    'incidents.location': 'Орналасқан жері',
    'incidents.assigned_to': 'Тағайындалған',
    'incidents.created_at': 'Құрылған',
    'incidents.updated_at': 'Жаңартылған',
    'incidents.generate_report': 'Есеп құру',
    'incidents.no_incidents': 'Инциденттер табылмады',
    'incidents.back': 'Тізімге оралу',
    // Sensors
    'sensors.title': 'Сенсор желісі',
    'sensors.network_health': 'Желі денсаулығы',
    'sensors.coverage': 'Датчик қамтуы',
    'sensors.station_status': 'Станция күйі',
    'sensors.online': 'Онлайн',
    'sensors.degraded': 'Нашарлаған',
    'sensors.offline': 'Офлайн',
    'sensors.station_list': 'Станциялар тізімі',
    'sensors.view': 'Қарау',
    'sensors.calibrate': 'Калибрлеу',
    'sensors.reboot': 'Қайта жүктеу',
    'sensors.config': 'Баптау',
    'sensors.diagnostics': 'Диагностика',
    'sensors.uptime': 'Жұмыс уақыты',
    'sensors.last_detection': 'Соңғы анықтау',
    'sensors.sensors_active': 'Датчиктер белсенді',
    // Logs
    'logs.title': 'Миссия журналы',
    'logs.search': 'Іздеу',
    'logs.search_placeholder': 'ID, дрон түрі, станция',
    'logs.threat_level': 'Қауіп деңгейі',
    'logs.station': 'Станция',
    'logs.method': 'Әдіс',
    'logs.status': 'Күй',
    'logs.reset': 'Қалпына келтіру',
    'logs.export_csv': 'CSV экспорт',
    'logs.export_json': 'JSON экспорт',
    'logs.detection_id': 'Анықтау ID',
    'logs.timestamp': 'Уақыт',
    'logs.actions': 'Әрекеттер',
    'logs.type': 'Түрі',
    'logs.confidence': 'Сенімділік',
    'logs.no_detections': 'Анықтаулар табылмады',
    'logs.view_on_map': 'Картада көру',
    'logs.create_incident': 'Инцидент құру',
    'logs.view_details': 'Толығырақ',
    // Detection
    'detection.details': 'Анықтау мәліметтері',
    'detection.classification': 'Классификация',
    'detection.location': 'Орналасқан жері',
    'detection.altitude': 'Биіктік',
    'detection.speed': 'Жылдамдық',
    'detection.heading': 'Бағыт',
    'detection.methods': 'Анықтау әдістері',
    'detection.visual': 'Визуалды',
    'detection.acoustic': 'Акустикалық',
    'detection.rf': 'RF сигнал',
    'detection.active': 'Белсенді',
    'detection.neutralized': 'Бейтараптандырылған',
    'detection.false_positive': 'Жалған оң',
    // Common
    'common.all': 'Барлығы',
    'common.yes': 'Иә',
    'common.no': 'Жоқ',
    'common.cancel': 'Болдырмау',
    'common.confirm': 'Растау',
    'common.close': 'Жабу',
    'common.loading': 'Жүктелуде...',
    'common.error': 'Қате',
    'common.success': 'Сәтті',
    'common.active': 'Белсенді',
    'common.inactive': 'Белсенді емес',
    'common.save': 'Сақтау',
    'common.delete': 'Жою',
    'common.edit': 'Өңдеу',
    'common.view': 'Қарау',
    'common.back': 'Артқа',
    'common.next': 'Келесі',
    'common.previous': 'Алдыңғы',
    'common.search': 'Іздеу',
    'common.filter': 'Сүзгі',
    'common.export': 'Экспорт',
    'common.import': 'Импорт',
    'common.refresh': 'Жаңарту',
    'common.settings': 'Параметрлер',
    'common.actions': 'Әрекеттер',
    'common.details': 'Мәліметтер',
    'common.submit': 'Жіберу',
    'common.update': 'Жаңарту',
    // Threats
    'threat.low': 'Төмен',
    'threat.moderate': 'Орташа',
    'threat.high': 'Жоғары',
    'threat.critical': 'Сыни',
    // Drones
    'drone.quadcopter': 'Квадрокоптер',
    'drone.hexacopter': 'Гексакоптер',
    'drone.fixed_wing': 'Ұшақ типті',
    'drone.unknown': 'Белгісіз',
    // Time
    'time.seconds': 'сек',
    'time.minutes': 'мин',
    'time.hours': 'сағ',
    'time.days': 'күн',
    'time.ago': 'бұрын',
    'time.just_now': 'Жаңа ғана',
  },
};

export function normalizeLanguage(lang: 'en' | 'ru' | 'kk' | string | null | undefined): Language {
  if (lang === 'ru') return 'ru';
  if (lang === 'kk') return 'kk';
  return 'en';
}

export function t(lang: Language, key: TranslationKey): string {
  const table = messages[lang] ?? messages.en;
  return table[key] ?? messages.en[key] ?? key;
}
