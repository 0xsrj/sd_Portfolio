import Image from 'next/image';

export type SocialPlatform = 'google' | 'github' | 'linkedin' | 'facebook';

type SocialIconProps = {
  platform: SocialPlatform;
  size?: number;
};

/** Brand marks used by the hero's social profile links. */
export function SocialIcon({ platform, size = 24 }: SocialIconProps) {
  const name = platform === 'github' ? 'GitHub' : platform === 'linkedin' ? 'LinkedIn' : platform === 'google' ? 'Google' : 'Facebook';

  return (
    <Image
      src={`/assets/icons/${platform}.svg`}
      alt={`${name} logo`}
      width={size}
      height={size}
      className="shrink-0"
    />
  );
}
