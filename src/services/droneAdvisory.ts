// src/services/droneAdvisory.ts

import type { Detection } from '../types/detection';
import { normalizeLanguage, type Language } from '../i18n';

export interface DroneAdvice {
  headline: string;
  primaryActions: string[];
  notes?: string;
}

function baseAdviceEn(d: Detection): DroneAdvice {
  const common: DroneAdvice = {
    headline: 'Evaluate threat and prepare countermeasures',
    primaryActions: [
      'Confirm target with visual or RF sensors',
      'Notify duty officer on radio net',
      'Start continuous tracking until status is updated',
    ],
  };

  if (d.threat_level === 'critical') {
    return {
      headline: 'CRITICAL UAV THREAT — initiate immediate response',
      primaryActions: [
        'Raise local air defense readiness level to RED',
        'Engage jamming / interception assets according to ROE',
        'Warn all friendly aircraft in affected sector',
      ],
      notes:
        'Use maximum available sensor fusion. Do not lose track until resolved or classified as friendly.',
    };
  }

  if (d.threat_level === 'high') {
    return {
      headline: 'HIGH-PRIORITY UAV CONTACT',
      primaryActions: [
        'Assign operator to maintain constant tracking',
        'Check previous missions for the same model or ID',
        'Prepare jamming assets but wait for confirmation from commander',
      ],
    };
  }

  switch (d.classification.type) {
    case 'quadcopter':
      return {
        headline: 'Small multirotor UAV detected (quadcopter)',
        primaryActions: [
          'Check if contact is inside protected perimeter',
          'Task nearest station for higher resolution visual feed',
          'If hovering near sensitive objects, escalate to high threat',
        ],
      };
    case 'fixed-wing':
      return {
        headline: 'Fixed-wing UAV — likely longer endurance and range',
        primaryActions: [
          'Estimate flight path and possible launch/recovery area',
          'Monitor altitude and speed for attack profile changes',
          'Coordinate with regional airspace control if needed',
        ],
      };
    default:
      return common;
  }
}

function baseAdviceRu(d: Detection): DroneAdvice {
  const common: DroneAdvice = {
    headline: 'Оцените угрозу и подготовьте меры противодействия',
    primaryActions: [
      'Подтвердите цель по визуальным или RF‑сенсорам',
      'Доложите дежурному офицеру по связи',
      'Ведите непрерывное сопровождение до смены статуса цели',
    ],
  };

  if (d.threat_level === 'critical') {
    return {
      headline: 'КРИТИЧЕСКАЯ БПЛА‑УГРОЗА — немедленный ответ',
      primaryActions: [
        'Переведите силы ПВО в повышенную готовность (уровень RED)',
        'Задействуйте средства РЭБ / перехвата согласно боевому расчету',
        'Предупредите все дружественные борта в данном секторе',
      ],
      notes:
        'Максимально используйте все доступные сенсоры. Не теряйте сопровождение до полного разрешения ситуации.',
    };
  }

  if (d.threat_level === 'high') {
    return {
      headline: 'БПЛА с ВЫСОКИМ приоритетом',
      primaryActions: [
        'Назначьте оператора для непрерывного наблюдения',
        'Проверьте, появлялась ли данная модель/ID в прошлых эпизодах',
        'Подготовьте средства РЭБ, ожидать команду на применение',
      ],
    };
  }

  switch (d.classification.type) {
    case 'quadcopter':
      return {
        headline: 'Обнаружен малый многороторный БПЛА (квадрокоптер)',
        primaryActions: [
          'Проверьте, находится ли цель внутри охраняемой зоны',
          'Запросите детализированное видео с ближайшей станции',
          'При зависании возле важных объектов повышайте уровень угрозы',
        ],
      };
    case 'fixed-wing':
      return {
        headline: 'Фиксированное крыло — увеличенная дальность и продолжительность полета',
        primaryActions: [
          'Оцените маршрут и возможный район старта/посадки',
          'Отслеживайте изменения высоты и скорости на предмет атаки',
          'При необходимости согласуйте действия с органами управления воздушным движением',
        ],
      };
    default:
      return common;
  }
}

export function getDroneAdvice(detection: Detection, langInput: 'en' | 'ru' | 'kk' | string): DroneAdvice {
  const lang: Language = normalizeLanguage(langInput);
  return lang === 'ru' ? baseAdviceRu(detection) : baseAdviceEn(detection);
}
