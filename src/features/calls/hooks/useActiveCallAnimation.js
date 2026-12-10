import { useEffect, useRef } from 'react';
import { Animated, Easing } from 'react-native';

const useActiveCallAnimation = (isRinging) => {
    const ringPulse = useRef(new Animated.Value(0)).current;
    const dot1Anim = useRef(new Animated.Value(0)).current;
    const dot2Anim = useRef(new Animated.Value(0)).current;
    const dot3Anim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        if (!isRinging) {
            ringPulse.setValue(0);
            dot1Anim.setValue(0);
            dot2Anim.setValue(0);
            dot3Anim.setValue(0);
            return undefined;
        }

        const pulseLoop = Animated.loop(
            Animated.timing(ringPulse, {
                toValue: 1,
                duration: 2200,
                easing: Easing.bezier(0.24, 0, 0.38, 1),
                useNativeDriver: true,
            })
        );

        const makeDotLoop = (animValue, delay) =>
            Animated.loop(
                Animated.sequence([
                    Animated.delay(delay),
                    Animated.timing(animValue, {
                        toValue: 1,
                        duration: 550,
                        easing: Easing.inOut(Easing.ease),
                        useNativeDriver: true,
                    }),
                    Animated.timing(animValue, {
                        toValue: 0,
                        duration: 550,
                        easing: Easing.inOut(Easing.ease),
                        useNativeDriver: true,
                    }),
                    Animated.delay(300),
                ])
            );

        const dot1Loop = makeDotLoop(dot1Anim, 0);
        const dot2Loop = makeDotLoop(dot2Anim, 200);
        const dot3Loop = makeDotLoop(dot3Anim, 400);

        pulseLoop.start();
        dot1Loop.start();
        dot2Loop.start();
        dot3Loop.start();

        return () => {
            pulseLoop.stop();
            dot1Loop.stop();
            dot2Loop.stop();
            dot3Loop.stop();
        };
    }, [isRinging, ringPulse, dot1Anim, dot2Anim, dot3Anim]);

    const pulseScale = ringPulse.interpolate({
        inputRange: [0, 0.7, 1],
        outputRange: [0.95, 1.32, 1.32],
    });
    const pulseOpacity = ringPulse.interpolate({
        inputRange: [0, 0.7, 1],
        outputRange: [0.5, 0, 0],
    });

    const getDotStyle = (animValue) => ({
        opacity: animValue.interpolate({
            inputRange: [0, 1],
            outputRange: [0.35, 1],
        }),
        transform: [
            {
                scale: animValue.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.9, 1.15],
                }),
            },
        ],
    });

    return { ringPulse, dot1Anim, dot2Anim, dot3Anim, pulseScale, pulseOpacity, getDotStyle };
};

export default useActiveCallAnimation;
