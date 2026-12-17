import { useCallback, useEffect, useRef, useState } from 'react';
import { getPendingConsents, acceptConsent } from '../services/consentApi';

const POLL_INTERVAL = 3000;

const getConsentLabel = (type) => {
    switch (type) {
        case 'disposeConsent':
            return 'Disposal consent';

        case 'handoverConsent':
            return 'Handover consent';

        case 'clearConsent':
            return 'Baggage clear confirmation';

        default:
            return 'Passenger consent';
    }
};

const getLatestConsent = (consents, bagTag, acceptedIds) => {
    const matching = consents.filter((item) =>
        item?.consentId &&
        String(item.bagTag) === String(bagTag) &&
        !acceptedIds.has(String(item.consentId))
    );

    matching.sort((a, b) => {
        const dateDifference =
            (Date.parse(b.createdAt || '') || 0) -
            (Date.parse(a.createdAt || '') || 0);

        if (dateDifference) return dateDifference;

        const aId = String(a.consentId);
        const bId = String(b.consentId);

        if (/^\d+$/.test(aId) && /^\d+$/.test(bId)) {
            if (aId.length !== bId.length) {
                return bId.length - aId.length;
            }
        }

        return bId.localeCompare(aId);
    });

    return matching[0] || null;
};

const getErrorMessage = (error, fallback) => {
    return (
        error?.response?.data?.error?.message ||
        error?.response?.data?.message ||
        error?.message ||
        fallback
    );
};

const useCallerConsents = ({ callId, bagTag, callState }) => {
    const [pendingConsent, setPendingConsent] = useState(null);
    const [isAccepting, setIsAccepting] = useState(false);
    const [consentError, setConsentError] = useState('');
    const [consentNotice, setConsentNotice] = useState('');

    const acceptedIdsRef = useRef(new Set());
    const activeCallIdRef = useRef(callId);

    activeCallIdRef.current = callId;

    // Poll only while the call is CONNECTED.
    useEffect(() => {
        let effectActive = true;
        let requesting = false;

        setPendingConsent(null);
        setConsentError('');
        setConsentNotice('');
        acceptedIdsRef.current = new Set();

        const normalizedBagTag = String(bagTag ?? '').trim();

        if (!callId || !normalizedBagTag || normalizedBagTag === '—' || callState !== 'CONNECTED') {
            return () => { effectActive = false };
        }

        const refreshConsents = async () => {
            if (requesting) return;

            requesting = true;

            try {
                const consents = await getPendingConsents(callId);

                if (!effectActive) return;

                const latest = getLatestConsent(
                    consents,
                    normalizedBagTag,
                    acceptedIdsRef.current
                );

                setPendingConsent(latest);
                setConsentError('');

                if (latest) {
                    setConsentNotice('');
                }
            } catch (error) {
                if (!effectActive) return;

                setConsentError(
                    getErrorMessage(
                        error,
                        'Unable to retrieve passenger consent.'
                    )
                );
            } finally {
                requesting = false;
            }
        };

        // Fetch immediately rather than waiting for the first interval.
        refreshConsents();

        const interval = setInterval(
            refreshConsents,
            POLL_INTERVAL
        );

        return () => {
            effectActive = false;
            clearInterval(interval);
        };
    }, [callId, bagTag, callState]);

    // Accept the currently displayed consent.
    const handleAcceptConsent = useCallback(async () => {
        if (!pendingConsent || isAccepting || !callId) {
            return false;
        }

        const selectedConsent = pendingConsent;
        const requestCallId = callId;

        setIsAccepting(true);
        setConsentError('');

        try {
            await acceptConsent(selectedConsent.consentId);

            // Ignore a response belonging to a previous call.
            if (
                String(activeCallIdRef.current) !== String(requestCallId)
            ) {
                return false;
            }

            acceptedIdsRef.current.add(String(selectedConsent.consentId));

            setPendingConsent((current) =>
                current?.consentId === selectedConsent.consentId ? null : current
            );

            setConsentNotice(`${getConsentLabel(selectedConsent.type)} accepted for bag ${selectedConsent.bagTag}.`);

            return true;
        } catch (error) {
            if (
                String(activeCallIdRef.current) !== String(requestCallId)
            ) {
                return false;
            }

            setConsentError(getErrorMessage(error, 'Unable to accept passenger consent. Please try again.'));

            return false;
        } finally {
            if (
                String(activeCallIdRef.current) === String(requestCallId)
            ) {
                setIsAccepting(false);
            }
        }
    }, [pendingConsent, isAccepting, callId]);

    return { pendingConsent, isAccepting, consentError, consentNotice, handleAcceptConsent };
};

export default useCallerConsents;