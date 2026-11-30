import type { ReactNode } from 'react';

export default function ReplyHeadline({ children, as: Heading = 'h2' }: {
  children: ReactNode;
  as?: 'h1' | 'h2';
}) {
  return (
    <Heading className="ha-reply__subject">
      <span className="ha-reply__re">Re:</span>{children}
    </Heading>
  );
}
