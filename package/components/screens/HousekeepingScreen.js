import React from 'react';
import { View, Text } from 'react-native';
import Screen from '../layout/Screen';

export default function HousekeepingScreen({ route }) {
    const { paddingTop = 0 } = route?.params || {};

    return (
        <Screen style={{ backgroundColor: '#F6F7FB' }}>
            <View style={{ flex: 1, paddingTop, justifyContent: 'center', alignItems: 'center' }}>
                <Text style={{ fontSize: 18, fontWeight: 'bold', color: '#16A085' }}>
                    Housekeeping
                </Text>
                <Text style={{ marginTop: 10, color: '#666' }}>
                    Screen coming soon
                </Text>
            </View>
        </Screen>
    );
}
