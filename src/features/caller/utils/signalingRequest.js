export const signalingRequest = (socket, event, payload, timeoutMs = 4000) => {
    return new Promise((resolve, reject) => {
        let attempts = 0;
        let completed = false;
        let timeout;

        const cleanup = () => {
            clearTimeout(timeout);
        };

        const send = () => {
            if (completed) return;

            if (!socket.connected) {
                completed = true;
                cleanup();
                reject(new Error('Signaling socket is disconnected.'));
                return;
            }

            attempts++;

            timeout = setTimeout(() => {
                if (attempts < 2 && socket.connected) {
                    send();
                } else {
                    completed = true;
                    reject(new Error('Signaling request timed out.'));
                }
            }, timeoutMs);

            socket.emit(event, payload, (response) => {
                if (completed) return;

                completed = true;
                cleanup();

                if (!response) {
                    reject(new Error('No acknowledgement received.'));
                    return;
                }

                if (!response.ok) {
                    const error = new Error(
                        response.error?.message || 'Signaling request failed.'
                    );

                    error.code = response.error?.code;
                    error.requestId = response.error?.requestId;

                    reject(error);
                    return;
                }

                resolve(response.data);
            });
        };

        send();
    });
};
