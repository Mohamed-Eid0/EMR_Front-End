/* Icon wrapper — single import surface for lucide-react.
   All icons live behind this so we control sizing and stroke uniformly. */
import * as Lucide from 'lucide-react';

const DEFAULT_PROPS = {
  strokeWidth: 1.75,
  absoluteStrokeWidth: false,
};

const SIZE_MAP = {
  xs: 14,
  sm: 16,
  md: 18,
  lg: 20,
  xl: 24,
  '2xl': 32,
};

export default function Icon({ name, size = 'md', className = '', ...rest }) {
  const Cmp = Lucide[name] || Lucide.HelpCircle;
  const px = typeof size === 'number' ? size : SIZE_MAP[size] || 18;
  return (
    <Cmp
      width={px}
      height={px}
      className={['icon', className].filter(Boolean).join(' ')}
      {...DEFAULT_PROPS}
      {...rest}
    />
  );
}
