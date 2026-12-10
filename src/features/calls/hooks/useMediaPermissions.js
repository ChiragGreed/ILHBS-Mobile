import { useCallback, useEffect, useState } from 'react';
import { checkMediaPermissions, requestMediaPermissions } from '../services/mediaPermissionService';

export const useMediaPermissions = () => {
    const [permissions, setPermissions] = useState({ cameraGranted: false, microphoneGranted: false, allGranted: false, });

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const checkPermissions = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);

            const result = await checkMediaPermissions();
            setPermissions(result);
        } catch (err) {
            setError(err.message || 'Unable to check media permissions.');
        } finally {
            setLoading(false);
        }
    }, []);

    const requestPermissions = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);

            const result = await requestMediaPermissions();
            setPermissions(result);

            return result;
        } catch (err) {
            setError(err.message || 'Unable to request media permissions.');
            return false;
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        checkPermissions();
    }, [checkPermissions]);

    return { permissions, loading, error, checkPermissions, requestPermissions };
};