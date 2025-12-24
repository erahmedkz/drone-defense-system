// src/hooks/useDemoAction.ts

import toast from 'react-hot-toast';
import { useLanguage } from './useI18n';

export function useDemoAction() {
  const lang = useLanguage();

  const message =
    lang === 'ru'
      ? 'Функция доступна в демо-режиме как макет. Основные операции уже работают.'
      : lang === 'kk'
      ? 'Бұл батырма демо-режимде тек макет ретінде жұмыс істейді. Негізгі функциялар іске қосылған.'
      : 'This control is a demo placeholder. Core operations are already active.';

  return () => {
    toast(message, {
      position: 'bottom-left',
      style: {
        fontSize: '12px',
      },
    });
  };
}
