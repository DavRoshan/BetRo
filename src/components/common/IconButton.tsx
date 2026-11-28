import React from 'react';
import { ViewStyle, StyleProp } from 'react-native';
import IconGlassButton from './IconGlassButton';

interface IconButtonProps {
  icon: React.ReactNode;
  onPress: () => void;
  size?: number;
  backgroundColor?: string;
  style?: StyleProp<ViewStyle>;
}

/**
 * Legacy IconButton alias mapped directly to IconGlassButton for consistency.
 */
export const IconButton: React.FC<IconButtonProps> = ({
  icon,
  onPress,
  size,
  style,
}) => {
  return <IconGlassButton icon={icon} onPress={onPress} size={size} style={style} />;
};

export default IconButton;
