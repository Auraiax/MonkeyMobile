import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated, Dimensions } from 'react-native';
import ConfettiCannon from 'react-native-confetti-cannon';
import { useApp } from '../context/AppContext';

const { width, height } = Dimensions.get('window');

export function Celebration() {
    const { showCelebration } = useApp();
    const confettiRef = useRef<ConfettiCannon>(null);

    useEffect(() => {
        if (showCelebration && confettiRef.current) {
            confettiRef.current.start();
        }
    }, [showCelebration]);

    if (!showCelebration) return null;

    return (
        <View style={styles.container} pointerEvents="none">
            <ConfettiCannon
                ref={confettiRef}
                count={100}
                origin={{ x: width / 2, y: -10 }}
                autoStart={false}
                fadeOut
                fallSpeed={3000}
                explosionSpeed={350}
                colors={['#f59e0b', '#22c55e', '#3b82f6', '#ec4899', '#8b5cf6']}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        ...StyleSheet.absoluteFillObject,
        zIndex: 9999,
    },
});
