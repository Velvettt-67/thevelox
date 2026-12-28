import type { DiscStyle } from '@/types/music';

interface DiscArtProps {
  type?: DiscStyle;
  className?: string;
  labelArt?: string;
  id?: string;
  labelId?: string;
}

export function DiscArt({
  type = 'cd',
  className = '',
  labelArt,
  id,
  labelId,
}: DiscArtProps) {
  const discClass = `disc ${type === 'vinyl' ? 'disc-vinyl' : 'disc-cd'}${className ? ` ${className}` : ''}`;

  return (
    <div id={id} className={discClass} aria-hidden="true">
      <i className="cd-hub" />
      <i
        id={labelId}
        className="lb"
        style={
          type === 'vinyl' && labelArt
            ? { backgroundImage: `url("${labelArt}")` }
            : undefined
        }
      />
    </div>
  );
}
