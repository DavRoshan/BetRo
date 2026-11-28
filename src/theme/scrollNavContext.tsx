import React, { createContext, useContext, useRef } from 'react';
import { Animated, NativeScrollEvent, NativeSyntheticEvent } from 'react-native';

interface ScrollNavContextValue {
  tabBarTranslateY: Animated.Value;
  handleScroll: (e: NativeSyntheticEvent<NativeScrollEvent>) => void;
  showTabBar: () => void;
}

const ScrollNavContext = createContext<ScrollNavContextValue | null>(null);

export const ScrollNavProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const tabBarTranslateY = useRef(new Animated.Value(0)).current;
  const lastY = useRef(0);
  const isHidden = useRef(false);

  const showTabBar = () => {
    if (!isHidden.current) {return;}
    isHidden.current = false;
    Animated.spring(tabBarTranslateY, {
      toValue: 0,
      useNativeDriver: true,
      tension: 220,
      friction: 18,
    }).start();
  };

  const hideTabBar = () => {
    if (isHidden.current) {return;}
    isHidden.current = true;
    Animated.spring(tabBarTranslateY, {
      toValue: 110,
      useNativeDriver: true,
      tension: 220,
      friction: 18,
    }).start();
  };

  const handleScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const y = e.nativeEvent.contentOffset.y;
    const dy = y - lastY.current;
    if (y <= 16) {
      showTabBar();
    } else if (dy > 12) {
      hideTabBar();
    } else if (dy < -10) {
      showTabBar();
    }
    lastY.current = y;
  };

  return (
    <ScrollNavContext.Provider value={{ tabBarTranslateY, handleScroll, showTabBar }}>
      {children}
    </ScrollNavContext.Provider>
  );
};

export const useScrollNav = () => useContext(ScrollNavContext);
