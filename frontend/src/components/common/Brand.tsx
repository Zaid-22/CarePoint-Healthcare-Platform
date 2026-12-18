import { Link } from 'react-router-dom';

export function Brand({ home = '/' }: { home?: string }) {
  return (
    <Link className="cp-brand" aria-label="CarePoint home" to={home} reloadDocument={home.startsWith("#")}>
      <img src="/favicon.svg" alt="" width="40" height="40" />
      CarePoint
    </Link>
  );
}
