// src/services/notificationService.test.ts
// Unit tests for notification service

import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
    isNotificationSupported,
    isNotificationPermitted,
    requestNotificationPermission,
} from './notificationService';

describe('Notification Service', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    describe('isNotificationSupported', () => {
        it('should return true when Notification API is available', () => {
            expect(isNotificationSupported()).toBe(true);
        });
    });

    describe('isNotificationPermitted', () => {
        it('should return true when permission is granted', () => {
            // Our mock has permission = 'granted' by default
            expect(isNotificationPermitted()).toBe(true);
        });
    });

    describe('requestNotificationPermission', () => {
        it('should return true when permission is already granted', async () => {
            const result = await requestNotificationPermission();
            expect(result).toBe(true);
        });

        it('should request permission when not granted yet', async () => {
            // Temporarily change permission state
            const originalPermission = Notification.permission;
            Object.defineProperty(Notification, 'permission', {
                value: 'default',
                configurable: true,
            });

            await requestNotificationPermission();

            expect(Notification.requestPermission).toHaveBeenCalled();

            // Restore
            Object.defineProperty(Notification, 'permission', {
                value: originalPermission,
                configurable: true,
            });
        });
    });
});
