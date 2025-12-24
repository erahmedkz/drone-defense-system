// src/components/pages/SystemCalibrationPage.tsx
// Premium Settings page with modern design

import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import {
  Settings, Eye, Bell, Shield, Zap, Save, RotateCcw,
  Volume2, Radio, Mail, Clock, Palette, Key
} from 'lucide-react';
import type { RootState } from '../../store';
import {
  updateDetectionSettings,
  updateAlertSettings,
  updateUserSettings,
  updateSystemSettings,
  updateApiSettings,
  SETTINGS_STORAGE_KEY,
} from '../../store/settingsSlice';
import toast from 'react-hot-toast';
import { useI18n } from '../../hooks/useI18n';

const TABS = [
  { id: 'Detection', icon: Eye, label: 'Detection' },
  { id: 'Alerts', icon: Bell, label: 'Alerts' },
  { id: 'Users', icon: Shield, label: 'Security' },
  { id: 'System', icon: Settings, label: 'System' },
  { id: 'API', icon: Zap, label: 'API' },
] as const;
type TabId = (typeof TABS)[number]['id'];

export function SystemCalibrationPage() {
  const [activeTab, setActiveTab] = useState<TabId>('Detection');
  const settings = useSelector((state: RootState) => state.settings);
  const dispatch = useDispatch();
  const { t } = useI18n();

  // Persist settings to localStorage on every change
  useEffect(() => {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  }, [settings]);

  const handleSave = () => {
    // Settings are already persisted via useEffect, but we show confirmation
    // and save again to ensure latest state is captured
    try {
      window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
      toast.success('Settings saved successfully! Changes will persist across sessions.');
    } catch (error) {
      toast.error('Failed to save settings');
    }
  };

  const handleReset = () => {
    // Reset by reloading the page or dispatch reset action
    if (window.confirm('Are you sure you want to reset all settings to defaults? This cannot be undone.')) {
      window.localStorage.removeItem(SETTINGS_STORAGE_KEY);
      toast.success('Settings reset to defaults. Please refresh the page.');
      // Force reload to get default values
      setTimeout(() => window.location.reload(), 1000);
    }
  };

  return (
    <div className="min-h-full bg-bg-primary px-4 py-6 text-text-primary md:px-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6"
      >
        <h1
          className="font-orbitron text-2xl font-bold tracking-wider md:text-3xl"
          style={{
            background: 'linear-gradient(to right, #22d3ee, #4ade80)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
          }}
        >
          {t('settings.title')}
        </h1>
        <p className="mt-1 text-sm text-text-secondary">
          {t('settings.subtitle')}
        </p>
      </motion.div>

      <div className="flex flex-col gap-6 lg:flex-row">
        {/* Sidebar Navigation */}
        <motion.nav
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex flex-row gap-2 overflow-x-auto lg:w-64 lg:flex-shrink-0 lg:flex-col lg:overflow-visible"
        >
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-3 whitespace-nowrap rounded-xl px-4 py-3 text-left text-sm font-medium transition-all ${isActive
                  ? 'bg-gradient-to-r from-cyan/20 to-green/20 border border-cyan/30 text-text-accent shadow-[0_0_15px_rgba(0,255,65,0.2)]'
                  : 'bg-bg-secondary border border-transparent text-text-secondary hover:bg-bg-tertiary hover:text-text-primary'
                  }`}
              >
                <Icon className={`h-5 w-5 ${isActive ? 'text-cyan' : ''}`} />
                <span className="hidden lg:inline">{tab.label}</span>
              </button>
            );
          })}
        </motion.nav>

        {/* Main Content */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex-1 rounded-2xl border border-border-default bg-bg-secondary p-6"
        >
          {activeTab === 'Detection' && (
            <DetectionTab
              values={settings.detection}
              onChange={(patch) => dispatch(updateDetectionSettings(patch))}
            />
          )}
          {activeTab === 'Alerts' && (
            <AlertsTab
              values={settings.alerts}
              onChange={(patch) => dispatch(updateAlertSettings(patch))}
            />
          )}
          {activeTab === 'Users' && (
            <UsersTab
              values={settings.users}
              onChange={(patch) => dispatch(updateUserSettings(patch))}
            />
          )}
          {activeTab === 'System' && (
            <SystemTab
              values={settings.system}
              onChange={(patch) => dispatch(updateSystemSettings(patch))}
            />
          )}
          {activeTab === 'API' && (
            <ApiTab values={settings.api} onChange={(patch) => dispatch(updateApiSettings(patch))} />
          )}

          {/* Action Buttons */}
          <div className="mt-8 flex flex-col gap-3 border-t border-border-default pt-6 sm:flex-row sm:justify-end">
            <button
              onClick={handleReset}
              className="flex items-center justify-center gap-2 rounded-xl border border-border-default px-6 py-3 text-sm text-text-secondary hover:border-border-active hover:text-text-primary transition-colors"
            >
              <RotateCcw className="h-4 w-4" />
              Reset to Defaults
            </button>
            <button
              onClick={handleSave}
              className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan to-green px-6 py-3 text-sm font-bold text-bg-primary hover:shadow-[0_0_20px_rgba(0,255,65,0.4)] transition-shadow"
            >
              <Save className="h-4 w-4" />
              Save Changes
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

// Section Component
function Section({ title, icon: Icon, children }: { title: string; icon: React.ElementType; children: React.ReactNode }) {
  return (
    <div className="mb-6">
      <div className="mb-4 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-cyan/20 to-green/20">
          <Icon className="h-5 w-5 text-cyan" />
        </div>
        <h2 className="font-orbitron text-sm font-bold uppercase tracking-wider text-text-primary">
          {title}
        </h2>
      </div>
      <div className="space-y-4 rounded-xl bg-bg-tertiary/50 p-4">
        {children}
      </div>
    </div>
  );
}

// Row Component
function Row({ label, description, children }: { label: string; description?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
      <div className="sm:flex-1">
        <div className="text-sm font-medium text-text-primary">{label}</div>
        {description && <div className="text-xs text-text-secondary">{description}</div>}
      </div>
      <div className="flex items-center sm:w-auto">{children}</div>
    </div>
  );
}

// Toggle Component
function Toggle({ checked, onChange }: { checked: boolean; onChange: (value: boolean) => void }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className={`relative h-7 w-14 rounded-full transition-colors ${checked ? 'bg-gradient-to-r from-cyan to-green' : 'bg-bg-primary border border-border-default'
        }`}
    >
      <span
        className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow-md transition-transform ${checked ? 'left-8' : 'left-1'
          }`}
      />
    </button>
  );
}

// Slider Component
function Slider({ value, min, max, onChange, unit = '' }: { value: number; min: number; max: number; onChange: (v: number) => void; unit?: string }) {
  return (
    <div className="flex items-center gap-3">
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="h-2 w-32 cursor-pointer appearance-none rounded-full bg-bg-primary accent-cyan"
      />
      <span className="min-w-[4rem] rounded-lg bg-bg-primary px-3 py-1 text-center text-sm font-mono text-text-accent">
        {value}{unit}
      </span>
    </div>
  );
}

// Select Component
function Select({ value, options, onChange }: { value: string | number; options: { value: string | number; label: string }[]; onChange: (v: any) => void }) {
  return (
    <select
      className="rounded-xl border border-border-default bg-bg-primary px-4 py-2 text-sm text-text-primary focus:border-cyan focus:outline-none focus:ring-1 focus:ring-cyan"
      value={value}
      onChange={(e) => onChange(e.target.value)}
    >
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
  );
}

// Detection Tab
interface DetectionValues {
  visualEnabled: boolean;
  visualConfidenceThreshold: number;
  frameRate: 15 | 30 | 60;
  acousticEnabled: boolean;
  acousticSensitivity: number;
  rfEnabled: boolean;
}

function DetectionTab({ values, onChange }: { values: DetectionValues; onChange: (patch: Partial<DetectionValues>) => void }) {
  return (
    <div>
      <Section title="Visual Detection" icon={Eye}>
        <Row label="Enable Visual Detection" description="Use camera feeds to detect drones">
          <Toggle checked={values.visualEnabled} onChange={(v) => onChange({ visualEnabled: v })} />
        </Row>
        <Row label="Confidence Threshold" description="Minimum detection confidence">
          <Slider value={values.visualConfidenceThreshold} min={50} max={95} onChange={(v) => onChange({ visualConfidenceThreshold: v })} unit="%" />
        </Row>
        <Row label="Frame Rate" description="Camera processing speed">
          <Select
            value={values.frameRate}
            options={[
              { value: 15, label: '15 FPS' },
              { value: 30, label: '30 FPS' },
              { value: 60, label: '60 FPS' },
            ]}
            onChange={(v) => onChange({ frameRate: Number(v) as 15 | 30 | 60 })}
          />
        </Row>
      </Section>

      <Section title="Acoustic Detection" icon={Volume2}>
        <Row label="Enable Acoustic Detection" description="Use microphones to detect drone sounds">
          <Toggle checked={values.acousticEnabled} onChange={(v) => onChange({ acousticEnabled: v })} />
        </Row>
        <Row label="Sensitivity" description="Microphone sensitivity in dB">
          <Slider value={values.acousticSensitivity} min={-80} max={0} onChange={(v) => onChange({ acousticSensitivity: v })} unit=" dB" />
        </Row>
      </Section>

      <Section title="RF Detection" icon={Radio}>
        <Row label="Enable RF Detection" description="Scan for drone radio frequencies">
          <Toggle checked={values.rfEnabled} onChange={(v) => onChange({ rfEnabled: v })} />
        </Row>
      </Section>
    </div>
  );
}

// Alerts Tab
interface AlertValues {
  emailEnabled: boolean;
  emailRecipients: string[];
  webPushEnabled: boolean;
  audioEnabled: boolean;
}

function AlertsTab({ values, onChange }: { values: AlertValues; onChange: (patch: Partial<AlertValues>) => void }) {
  const [emailInput, setEmailInput] = useState('');

  const addEmail = () => {
    const trimmed = emailInput.trim();
    if (!trimmed) return;
    onChange({ emailRecipients: [...values.emailRecipients, trimmed] });
    setEmailInput('');
    toast.success('Email added');
  };

  const removeEmail = (email: string) => {
    onChange({ emailRecipients: values.emailRecipients.filter(e => e !== email) });
  };

  return (
    <div>
      <Section title="Email Notifications" icon={Mail}>
        <Row label="Enable Email Alerts" description="Send alerts via email">
          <Toggle checked={values.emailEnabled} onChange={(v) => onChange({ emailEnabled: v })} />
        </Row>
        <div className="space-y-2">
          <div className="text-sm font-medium text-text-primary">Recipients</div>
          <div className="flex flex-wrap gap-2">
            {values.emailRecipients.map((email) => (
              <span
                key={email}
                className="flex items-center gap-2 rounded-full bg-bg-primary px-3 py-1 text-xs text-text-secondary"
              >
                {email}
                <button onClick={() => removeEmail(email)} className="text-red hover:text-red-400">×</button>
              </span>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              type="email"
              placeholder="Add email..."
              className="flex-1 rounded-xl border border-border-default bg-bg-primary px-4 py-2 text-sm text-text-primary"
              value={emailInput}
              onChange={(e) => setEmailInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addEmail()}
            />
            <button
              onClick={addEmail}
              className="rounded-xl bg-cyan/20 px-4 py-2 text-sm text-cyan hover:bg-cyan/30"
            >
              Add
            </button>
          </div>
        </div>
      </Section>

      <Section title="Other Notifications" icon={Bell}>
        <Row label="Web Push Notifications" description="Browser push notifications">
          <Toggle checked={values.webPushEnabled} onChange={(v) => onChange({ webPushEnabled: v })} />
        </Row>
        <Row label="Audio Alerts" description="Play sounds for alerts">
          <Toggle checked={values.audioEnabled} onChange={(v) => onChange({ audioEnabled: v })} />
        </Row>
      </Section>
    </div>
  );
}

// Users Tab
interface UserValues {
  sessionTimeoutHours: number;
  require2FA: boolean;
}

function UsersTab({ values, onChange }: { values: UserValues; onChange: (patch: Partial<UserValues>) => void }) {
  return (
    <div>
      <Section title="Session Settings" icon={Clock}>
        <Row label="Session Timeout" description="Automatic logout after inactivity">
          <Select
            value={values.sessionTimeoutHours}
            options={[
              { value: 1, label: '1 hour' },
              { value: 2, label: '2 hours' },
              { value: 4, label: '4 hours' },
              { value: 8, label: '8 hours' },
              { value: 24, label: '24 hours' },
            ]}
            onChange={(v) => onChange({ sessionTimeoutHours: Number(v) })}
          />
        </Row>
      </Section>

      <Section title="Security" icon={Shield}>
        <Row label="Require 2FA" description="Two-factor authentication for all users">
          <Toggle checked={values.require2FA} onChange={(v) => onChange({ require2FA: v })} />
        </Row>
      </Section>
    </div>
  );
}

// System Tab
interface SystemValues {
  systemName: string;
  location: string;
  timezone: string;
  language: 'en' | 'ru' | 'kk';
  theme: 'dark' | 'light';
}

function SystemTab({ values, onChange }: { values: SystemValues; onChange: (patch: Partial<SystemValues>) => void }) {
  return (
    <div>
      <Section title="General" icon={Settings}>
        <Row label="System Name" description="Display name for this installation">
          <input
            type="text"
            className="w-64 rounded-xl border border-border-default bg-bg-primary px-4 py-2 text-sm text-text-primary"
            value={values.systemName}
            onChange={(e) => onChange({ systemName: e.target.value })}
          />
        </Row>
        <Row label="Location" description="Physical location of the system">
          <input
            type="text"
            className="w-64 rounded-xl border border-border-default bg-bg-primary px-4 py-2 text-sm text-text-primary"
            value={values.location}
            onChange={(e) => onChange({ location: e.target.value })}
          />
        </Row>
        <Row label="Timezone" description="System timezone">
          <input
            type="text"
            className="w-40 rounded-xl border border-border-default bg-bg-primary px-4 py-2 text-sm text-text-primary"
            value={values.timezone}
            onChange={(e) => onChange({ timezone: e.target.value })}
          />
        </Row>
      </Section>

      <Section title="Appearance" icon={Palette}>
        <Row label="Language" description="Interface language">
          <Select
            value={values.language}
            options={[
              { value: 'en', label: 'English' },
              { value: 'ru', label: 'Русский' },
              { value: 'kk', label: 'Қазақша' },
            ]}
            onChange={(v) => onChange({ language: v as SystemValues['language'] })}
          />
        </Row>
        <Row label="Theme" description="Color scheme">
          <Select
            value={values.theme}
            options={[
              { value: 'dark', label: 'Dark Mode' },
              { value: 'light', label: 'Light Mode' },
            ]}
            onChange={(v) => onChange({ theme: v as SystemValues['theme'] })}
          />
        </Row>
      </Section>
    </div>
  );
}

// API Tab
interface ApiValues {
  apiEnabled: boolean;
  rateLimitPerMinute: number;
}

function ApiTab({ values, onChange }: { values: ApiValues; onChange: (patch: Partial<ApiValues>) => void }) {
  return (
    <div>
      <Section title="API Access" icon={Key}>
        <Row label="Enable API" description="Allow external API access">
          <Toggle checked={values.apiEnabled} onChange={(v) => onChange({ apiEnabled: v })} />
        </Row>
        <Row label="Rate Limit" description="Maximum requests per minute">
          <Slider value={values.rateLimitPerMinute} min={10} max={1000} onChange={(v) => onChange({ rateLimitPerMinute: v })} />
        </Row>
      </Section>

      {values.apiEnabled && (
        <div className="mt-4 rounded-xl border border-cyan/30 bg-gradient-to-br from-cyan/10 to-transparent p-4">
          <div className="mb-2 text-sm font-bold text-cyan">API Endpoint</div>
          <code className="block rounded-lg bg-bg-primary px-4 py-3 text-xs text-text-secondary">
            {window.location.origin}/api/v1
          </code>
          <p className="mt-2 text-xs text-text-secondary">
            Use your JWT token in the Authorization header for authenticated requests.
          </p>
        </div>
      )}
    </div>
  );
}
