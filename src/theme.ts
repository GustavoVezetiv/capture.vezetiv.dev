import { useMemo } from 'react';
import { useColorScheme } from 'react-native';

// Mesmo visual do Hub: neutros no fundo e cor só quando ela diz algo.
const light = {
  page: '#FFFFFF',
  block: '#F3F3F1',
  blockStrong: '#E2E2DD',
  line: '#DCDCD7',
  fieldLine: '#BDBDB6',
  ink: '#141414',
  soft: '#5A5A56',
  violetText: '#5636E8',
  violet: '#5636E8',
  violetDeep: '#4022C9',
  dangerBlock: '#FFE0CF',
  dangerInk: '#A93806',
};

export type Colors = typeof light;

const dark: Colors = {
  page: '#0A0A0A',
  block: '#171717',
  blockStrong: '#2A2A29',
  line: '#30302F',
  fieldLine: '#4A4A48',
  ink: '#F4F4F0',
  soft: '#ABABA5',
  violetText: '#B9AAFF',
  violet: '#6546F0',
  violetDeep: '#4A2FC9',
  dangerBlock: '#3A261A',
  dangerInk: '#FF9E6E',
};

export function useColors(): Colors {
  return useColorScheme() === 'dark' ? dark : light;
}

export function useStyles<T>(create: (colors: Colors) => T): T {
  const colors = useColors();
  return useMemo(() => create(colors), [colors, create]);
}
